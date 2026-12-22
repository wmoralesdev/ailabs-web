import events from "./luma-events.json"

/**
 * Public events hosted on https://luma.com/user/irenehl and
 * https://luma.com/user/wmoralesdev. The list is `luma-events.json`, kept up
 * to date by `pnpm events:sync` (daily in `.github/workflows`). The same
 * event on both profiles is listed once. Fields Luma did not publish are
 * omitted.
 */

export type LumaEventPlace = {
  venueEs?: string
  venueEn?: string
  cityEs?: string
  cityEn?: string
  countryEs?: string
  countryEn?: string
}

export type LumaEvent = {
  id: string
  name: string
  startAt: string
  endAt?: string
  timezone: string
  href: string
  hosts: ReadonlyArray<string>
  place?: LumaEventPlace
  summary?: string
}

export const lumaEvents: ReadonlyArray<LumaEvent> = events
