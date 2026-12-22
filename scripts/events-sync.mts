/**
 * Brings the public Luma events of both hosts into
 * `src/content/luma-events.json`, and dates `/events` in the sitemap when the
 * list changed.
 *
 *   pnpm events:sync
 *
 * Reads the endpoint behind Luma's public profile pages. It is undocumented,
 * so anything unexpected stops the run and leaves the files as they were.
 * Events that already ended are never touched; an upcoming one follows Luma,
 * and leaves the list when Luma no longer shows it.
 */
import { readFileSync, writeFileSync } from "node:fs"

import type { LumaEvent, LumaEventPlace } from "../src/content/luma-events"
import { mergeLumaEvents, touchSitemap } from "../src/lib/luma-sync"

const EVENTS_FILE = "src/content/luma-events.json"
const SITEMAP_FILE = "public/sitemap.xml"
const API = "https://api.lu.ma/user/profile/events-hosting"

/** Luma user ids of luma.com/user/irenehl and luma.com/user/wmoralesdev. */
const PROFILES = ["usr-7kjkwkiia26kksz", "usr-Ng1cN0AGIKPYYte"]

/** Hosted by one of us but organized by someone else. */
const NOT_OURS = new Set([
  "evt-7mK2CDgJ0oVFCz6", // NASA Space Apps Challenge San Salvador 2026
])

type Address = { address?: string; city?: string; country?: string }
type Entry = {
  event: {
    api_id: string
    name: string
    start_at: string
    end_at?: string | null
    timezone: string
    url: string
    visibility: string
    geo_address_visibility?: string
    geo_address_info?:
      (Address & { mode?: string; localized?: Record<string, Address> }) | null
  }
  hosts: Array<{ api_id: string; name: string }>
}
type Page = { entries: Array<Entry>; has_more: boolean; next_cursor?: string }

async function fetchProfile(user: string, period: "future" | "past") {
  const entries: Array<Entry> = []
  let cursor: string | undefined
  do {
    const url = new URL(API)
    url.searchParams.set("user_api_id", user)
    url.searchParams.set("period", period)
    url.searchParams.set("pagination_limit", "50")
    if (cursor) url.searchParams.set("pagination_cursor", cursor)
    const response = await fetch(url, { signal: AbortSignal.timeout(20_000) })
    if (!response.ok) throw new Error(`Luma answered ${response.status}`)
    const page = (await response.json()) as Page
    if (!Array.isArray(page.entries)) throw new Error("Unexpected Luma answer")
    entries.push(...page.entries)
    cursor = page.has_more ? page.next_cursor : undefined
  } while (cursor)
  return entries
}

function placeOf({ event }: Entry): LumaEventPlace | undefined {
  const info = event.geo_address_info
  // Hosts can hide the address until a guest is approved.
  if (
    !info ||
    event.geo_address_visibility !== "public" ||
    info.mode !== "shown"
  ) {
    return undefined
  }
  const es = info.localized?.["es-419"] ?? info
  const place: LumaEventPlace = {
    venueEs: es.address,
    venueEn: info.address === es.address ? undefined : info.address,
    cityEs: es.city,
    countryEs: es.country,
  }
  return place.venueEs || place.cityEs ? place : undefined
}

function toLumaEvent(entry: Entry): LumaEvent {
  const { event, hosts } = entry
  return {
    id: event.api_id,
    name: event.name.trim(),
    startAt: event.start_at,
    timezone: event.timezone,
    href: `https://luma.com/${event.url}`,
    // Only our own names: nothing renders the hosts and the repo is public.
    hosts: hosts
      .filter((host) => PROFILES.includes(host.api_id))
      .map((host) => host.name),
    endAt: event.end_at ?? undefined,
    place: placeOf(entry),
  }
}

const fetched = new Map<string, LumaEvent>()
for (const user of PROFILES) {
  const past = await fetchProfile(user, "past")
  // Both hosts have a long history; an empty one means the endpoint changed.
  if (past.length === 0) throw new Error(`No past events for ${user}`)
  for (const entry of [...(await fetchProfile(user, "future")), ...past]) {
    if (entry.event.visibility !== "public") continue
    if (NOT_OURS.has(entry.event.api_id)) continue
    fetched.set(entry.event.api_id, toLumaEvent(entry))
  }
}

const before = readFileSync(EVENTS_FILE, "utf8")
const known = JSON.parse(before) as Array<LumaEvent>
const now = new Date()
const merged = mergeLumaEvents(known, [...fetched.values()], now)
const after = `${JSON.stringify(merged, null, 2)}\n`

if (after === before) {
  console.log(`Up to date: ${known.length} events.`)
} else {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/El_Salvador",
  }).format(now)
  const sitemap = touchSitemap(
    readFileSync(SITEMAP_FILE, "utf8"),
    "/events",
    today
  )
  writeFileSync(EVENTS_FILE, after)
  writeFileSync(SITEMAP_FILE, sitemap)
  console.log(`${known.length} events before, ${merged.length} now.`)
}
