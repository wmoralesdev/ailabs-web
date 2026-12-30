import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
}

describe("performance guards", () => {
  it("resolves the locale without a server round trip on client navigation", () => {
    const root = readFileSync("src/routes/__root.tsx", "utf8")
    const locale = readFileSync("src/lib/locale-preference.ts", "utf8")
    expect(root).toContain(
      "beforeLoad: ({ location }) => resolveLocaleContext(location.pathname)"
    )
    expect(locale).toMatch(/const resolveLocale = createIsomorphicFn\(\)/)
    expect(locale).not.toMatch(/resolveLocaleContext = createServerFn/)
  })

  it("ships WebGL only for the home's cover, after the first paint", () => {
    const banner = readFileSync(
      "src/components/ui/canvas-reveal-banner.tsx",
      "utf8"
    )
    expect(banner).toContain("<HalftoneCanvas")
    const users = walk("src").filter(
      (path) =>
        /\.tsx?$/.test(path) &&
        /from "three["/]/.test(readFileSync(path, "utf8"))
    )
    expect(users).toEqual(["src/components/home/cover-liquid.ts"])
    // Loaded on demand: a static import would put Three.js in the page's bundle.
    const importers = walk("src").filter(
      (path) =>
        /\.tsx?$/.test(path) &&
        !path.includes(".test.") &&
        /from "[^"]*cover-liquid"/.test(readFileSync(path, "utf8"))
    )
    expect(importers).toEqual([])
  })

  it("persists nothing: no auth, database or payment client", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
      dependencies: Record<string, string>
      devDependencies: Record<string, string>
      scripts: Record<string, string>
    }
    const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })
    expect(
      names.filter((name) =>
        /clerk|neon|prisma|^pg$|^postgres$|wompi/.test(name)
      )
    ).toEqual([])
    expect(pkg.scripts.build).toBe("vite build")
    expect(pkg.scripts.postinstall).toBeUndefined()
    const root = readFileSync("src/routes/__root.tsx", "utf8")
    expect(root).not.toContain("Toaster")
    // The community recaps are retired and 301 to /events.
    for (const route of [
      "src/routes/_site/recap.tsx",
      "src/routes/en/recap.tsx",
      "src/routes/_site/wrapped.tsx",
      "src/routes/en/wrapped.tsx",
    ]) {
      expect(existsSync(route)).toBe(false)
    }
  })

  it("prints the ambassador marks and the offer cells without images", () => {
    // Ambassador marks are inline halftone dots: no image requests at all.
    const ambassadors = readFileSync(
      "src/components/home/home-ambassadors.tsx",
      "utf8"
    )
    expect(ambassadors).toContain("<HalftoneLogo")
    expect(ambassadors).not.toContain("<img")
    // The offers bento has no photos: its cells are live halftone prints.
    const offers = readFileSync("src/components/home/home-offers.tsx", "utf8")
    expect(offers).toContain("<PrintCell")
    expect(offers).not.toContain("<img")
    expect(offers).not.toContain("HalftoneLens")
  })

  it("lazy-loads event photos below the hero", () => {
    const photo = readFileSync(
      "src/components/halftone/halftone-lens.tsx",
      "utf8"
    )
    expect(photo).toContain('loading={priority ? "eager" : "lazy"}')
  })

  it("keeps the cover's art light, and out of the way of the first paint", () => {
    // A visit downloads one pair: wide or tall, AV1 or H.264.
    const size = (name: string) => statSync(`src/assets/cover/${name}`).size
    const pair = (kind: string) =>
      size(`entrance${kind}.mp4`) + size(`loop${kind}.mp4`)
    expect(pair("")).toBeLessThan(3.5 * 1024 * 1024)
    expect(pair(".av1")).toBeLessThan(2.6 * 1024 * 1024)
    expect(pair("-tall")).toBeLessThan(1.9 * 1024 * 1024)
    expect(pair("-tall.av1")).toBeLessThan(1024 * 1024)
    expect(size("still.webp")).toBeLessThan(100 * 1024)
    // No source in the markup: the script picks the file, so nothing plays
    // under reduced motion or with data saving on.
    const cover = readFileSync("src/components/home/home-cover.tsx", "utf8")
    const art = readFileSync("src/components/home/cover-art.tsx", "utf8")
    expect(art).not.toMatch(/<video[^>]*\ssrc=|autoPlay/)
    expect(cover).toContain("startCover.toString()")
    const page = readFileSync("src/components/home/page-cover.tsx", "utf8")
    expect(page).toContain("startCover.toString()")
    expect(page).not.toMatch(/cover-liquid/)
    const booking = readFileSync(
      "src/components/campaign/booking-cover.tsx",
      "utf8"
    )
    expect(booking).toContain("startCover.toString()")
    expect(booking).not.toMatch(/cover-liquid/)
  })

  it("keeps each carousel photo under 400 KB", () => {
    // Photos are resized to 1920px on the long edge before they are added.
    for (const path of walk("public/carousel")) {
      expect(statSync(path).size, path).toBeLessThan(400 * 1024)
    }
  })
})
