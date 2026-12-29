import { execSync } from "node:child_process"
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

  it("ships no WebGL: bands print with the 2D halftone field", () => {
    const banner = readFileSync(
      "src/components/ui/canvas-reveal-banner.tsx",
      "utf8"
    )
    expect(banner).toContain("<HalftoneCanvas")
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
      dependencies: Record<string, string>
    }
    expect(pkg.dependencies.three).toBeUndefined()
  })

  it("keeps auth and the database out of the public pages: no payment client", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
      dependencies: Record<string, string>
      devDependencies: Record<string, string>
      scripts: Record<string, string>
    }
    const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })
    // Clerk backs the signed-in /wrapped only. Neon backs /wrapped, which only
    // reads, and the form of /testimonio, the one thing the site stores. No
    // ORM, other driver or payment client may come back.
    expect(
      names.filter((name) => /prisma|^pg$|^postgres$|wompi/.test(name))
    ).toEqual([])
    expect(names.filter((name) => /neon/.test(name))).toEqual([
      "@neondatabase/serverless",
    ])
    expect(pkg.scripts.build).toBe("vite build")
    expect(pkg.scripts.postinstall).toBeUndefined()
    // ClerkProvider must stay out of the root document so public pages do
    // not ship clerk-js; it wraps only the wrapped routes.
    const root = readFileSync("src/routes/__root.tsx", "utf8")
    expect(root).not.toContain("ClerkProvider")
    expect(root).not.toContain("Toaster")
    const start = readFileSync("src/start.ts", "utf8")
    expect(start).toContain("clerkMiddleware()")
    // /wrapped reads Neon at request time; community emails never ship in
    // the repository or the bundle.
    expect(existsSync("src/server/data/recap.json")).toBe(false)
    const gitignore = readFileSync(".gitignore", "utf8")
    expect(gitignore).toContain(".recap/")
    const usersOf = (text: string) =>
      execSync(`git grep -l --untracked ${text} -- src ':!*.test.ts'`, {
        encoding: "utf8",
      })
        .trim()
        .split("\n")
    expect(usersOf("@neondatabase/serverless")).toEqual([
      "src/server/recap.ts",
      "src/server/testimonials.ts",
    ])
    // The keys of the photos' bucket are read in one place, on the server.
    expect(usersOf("aws4fetch")).toEqual(["src/server/photos.ts"])
    expect(usersOf("R2_SECRET_ACCESS_KEY")).toEqual(["src/server/photos.ts"])
    // /wrapped is behind a feature flag on both locales; /recap is gone.
    expect(existsSync("src/routes/_site/recap.tsx")).toBe(false)
    expect(existsSync("src/routes/en/recap.tsx")).toBe(false)
    for (const route of [
      "src/routes/_site/wrapped.tsx",
      "src/routes/en/wrapped.tsx",
    ]) {
      expect(readFileSync(route, "utf8")).toContain("isRecapEnabled()")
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

  it("keeps each carousel photo under 400 KB", () => {
    // Photos are resized to 1920px on the long edge before they are added.
    for (const path of walk("public/carousel")) {
      expect(statSync(path).size, path).toBeLessThan(400 * 1024)
    }
  })
})
