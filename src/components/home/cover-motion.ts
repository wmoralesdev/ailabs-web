type Cover = HTMLElement & { stopCover?: () => void }

/**
 * Runs the home's cover: the liquid art, its slight drift under the pointer
 * and the glass of the menu.
 *
 * The art is two videos. The entrance plays once, and from its second 3.2 it
 * shows the same as the start of the loop, so the loop starts there underneath
 * and the entrance fades out. The still under them appears by itself (CSS) when
 * no video starts: autoplay blocked, a slow network, no JavaScript.
 *
 * With a mouse, `cover-liquid.ts` draws the same work live over the videos.
 * It loads when the `room` event says the entrance has what it needs. While
 * `data-liquid` is on the art they are not needed, and they come back if
 * it goes.
 *
 * It has to stand on its own. The server prints its source inside the page, so
 * the art starts with the first paint and not after hydration; nothing in the
 * body can come from outside it. React calls it again on mount, which only
 * returns the running cover's cleanup, or starts it after a client navigation.
 */
export function startCover(cover: Cover): () => void {
  if (cover.stopCover) return cover.stopCover

  const JOIN = 3.2
  const PATIENCE = 3000
  const FADE = 900
  const HEADER = 72
  const calm = matchMedia("(prefers-reduced-motion: reduce)")
  const tall = matchMedia("(max-aspect-ratio: 3/4)")
  const art = cover.querySelector<HTMLElement>(".cover-art")!
  const loop = cover.querySelector<HTMLVideoElement>(".cover-loop")!
  const entrance = cover.querySelector<HTMLVideoElement>(".cover-entrance")!
  // Not every cover need carry the glass menu, so these may be missing.
  const glass = cover.querySelector<HTMLElement>(".cover-glass")
  const lens = cover.querySelector<SVGElement>(".cover-lens")
  const { connection, userAgentData } = navigator as Navigator & {
    connection?: { saveData?: boolean }
    userAgentData?: { brands: Array<{ brand: string }> }
  }
  const thrifty = Boolean(connection?.saveData)
  const end = new AbortController()
  const { signal } = end
  const observers: Array<{ disconnect: () => void }> = []
  let av1 = false
  let inView = true
  let late = 0

  const play = (video: HTMLVideoElement) => video.play().catch(() => {})
  const file = (video: HTMLVideoElement) =>
    video.dataset[`${tall.matches ? "tall" : "wide"}${av1 ? "Av1" : ""}`]!
  // Without `load` the browser goes on with the file it had.
  const drop = (video: HTMLVideoElement) => {
    video.removeAttribute("src")
    video.load()
  }
  const fetchLoop = () => {
    if (loop.hasAttribute("src") || "liquid" in art.dataset) return
    loop.preload = "auto"
    loop.src = file(loop)
    art.dispatchEvent(new Event("room"))
  }
  const startLoop = () => {
    fetchLoop()
    if (loop.hasAttribute("src")) play(loop)
  }

  // Only the loop, over the still.
  const settle = () => {
    clearTimeout(late)
    delete art.dataset.live
    delete entrance.dataset.on
    drop(entrance)
    if (!calm.matches && !thrifty) startLoop()
  }

  const follow = () => {
    if (signal.aborted || !entrance.hasAttribute("src")) return
    const { buffered, currentTime, ended } = entrance
    if (currentTime >= JOIN || ended) {
      startLoop()
      return
    }
    // The loop waits for the entrance to have all it needs until the join: on
    // a slow network, together, they stall each other.
    if (buffered.length && buffered.end(buffered.length - 1) >= JOIN) {
      fetchLoop()
    }
    requestAnimationFrame(follow)
  }

  // A hidden tab may stop the video that shows, and off screen we stop the loop.
  const resume = () => {
    if (document.hidden || !inView) return
    const shown = "on" in entrance.dataset ? entrance : loop
    if (shown.paused && !shown.ended && "on" in shown.dataset) play(shown)
  }

  const begin = async () => {
    if (calm.matches || thrifty) {
      art.dataset.still = ""
      return
    }
    // AV1 only where the hardware decodes it; H.264 costs the others less.
    try {
      const { supported, powerEfficient } =
        await navigator.mediaCapabilities.decodingInfo({
          type: "file",
          video: {
            contentType: 'video/mp4; codecs="av01.0.12M.10"',
            width: 2560,
            height: 1440,
            bitrate: 3e6,
            framerate: 60,
          },
        })
      av1 = supported && powerEfficient
    } catch {
      av1 = false
    }
    if (signal.aborted) return
    // The pages' covers open on the loop: the art pours in only on the home.
    if ("settled" in art.dataset) {
      settle()
      return
    }
    late = window.setTimeout(settle, PATIENCE)
    entrance.src = file(entrance)
    entrance.play().catch(settle)
  }

  // The live liquid came or went. It fades in, so the videos wait for that.
  const relay = () => {
    clearTimeout(late)
    if ("liquid" in art.dataset) {
      late = window.setTimeout(() => {
        for (const video of [entrance, loop]) {
          delete video.dataset.on
          drop(video)
        }
      }, FADE)
      return
    }
    art.dataset.still = ""
    settle()
  }

  // Turning the phone, or asking for less motion, leaves only the loop.
  const swap = () => {
    delete loop.dataset.on
    drop(loop)
    settle()
  }

  entrance.addEventListener(
    "playing",
    () => {
      if ("on" in entrance.dataset || !entrance.hasAttribute("src")) return
      clearTimeout(late)
      art.dataset.live = ""
      entrance.dataset.on = ""
      follow()
    },
    { signal }
  )
  entrance.addEventListener("error", settle, { signal })
  loop.addEventListener(
    "playing",
    () => {
      loop.dataset.on = ""
      delete entrance.dataset.on
      if (!inView) loop.pause()
    },
    { signal }
  )
  art.addEventListener("liquid", relay, { signal })
  tall.addEventListener("change", swap, { signal })
  calm.addEventListener("change", swap, { signal })
  document.addEventListener("visibilitychange", resume, { signal })
  begin()

  // The site's header waits for the cover to leave, and the loop rests.
  const seen = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting
      cover.dataset.cover = inView ? "in" : "past"
      if (inView) resume()
      else loop.pause()
    },
    { rootMargin: `-${HEADER}px 0px 0px` }
  )
  seen.observe(cover)
  observers.push(seen)

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let x = 0
    let y = 0
    let toX = 0
    let toY = 0
    let frame = 0
    const drift = () => {
      x += (toX - x) * 0.045
      y += (toY - y) * 0.045
      art.style.setProperty("--x", x.toFixed(4))
      art.style.setProperty("--y", y.toFixed(4))
      const moving = Math.abs(toX - x) + Math.abs(toY - y) > 0.002
      frame = moving && !signal.aborted ? requestAnimationFrame(drift) : 0
    }
    window.addEventListener(
      "pointermove",
      (event) => {
        if (calm.matches || !inView) return
        // The live liquid leans by itself.
        const lean = "liquid" in art.dataset ? 0 : 2
        toX = (event.clientX / innerWidth - 0.5) * lean
        toY = (event.clientY / innerHeight - 0.5) * lean
        frame ||= requestAnimationFrame(drift)
      },
      { passive: true, signal }
    )
  }

  // The menu bends what passes behind it. Only Chromium takes an SVG filter as
  // a backdrop; the others keep the frosted glass of the CSS.
  if (
    glass &&
    lens &&
    userAgentData?.brands.some(({ brand }) => brand === "Chromium")
  ) {
    let drawn = 0

    // Where the light goes at each point: two round ends and a straight piece
    // that stretches, so the glass can change length without drawing again.
    const bend = (w: number, h: number, middle: (i: number) => number) => {
      const map = document.createElement("canvas")
      map.width = w
      map.height = h
      const pen = map.getContext("2d")!
      const pixels = pen.createImageData(w, h)
      const r = h / 2
      for (let j = 0, k = 0; j < h; j++) {
        for (let i = 0; i < w; i++, k += 4) {
          const x = i + 0.5 - middle(i)
          const y = j + 0.5 - r
          const d = Math.hypot(x, y)
          // 0 in the middle, 1 at the rim.
          const rim = Math.min(Math.max(1 - (r - d) / (r * 0.92), 0), 1)
          const push = rim ** 2.6 / (d || 1)
          pixels.data[k] = 127.5 - x * push * 127.5
          pixels.data[k + 1] = 127.5 - y * push * 127.5
          pixels.data[k + 2] = 128
          pixels.data[k + 3] = 255
        }
      }
      pen.putImageData(pixels, 0, 0)
      return map.toDataURL()
    }

    const sized = new ResizeObserver(() => {
      const w = glass.offsetWidth
      const h = glass.offsetHeight
      const r = Math.round(h / 2)
      if (!w || !h) return
      if (h !== drawn) {
        drawn = h
        const piece = (name: string, src: string) =>
          `<feImage href="${src}" y="0" height="${h}" preserveAspectRatio="none" result="${name}"/>`
        const left = bend(r, h, () => h / 2)
        const middle = bend(2, h, (i) => i + 0.5)
        const right = bend(r, h, () => r - h / 2)
        lens.innerHTML = `<filter id="cover-lens" x="0" y="0" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">${piece("left", left)}${piece("middle", middle)}${piece("right", right)}<feMerge result="map"><feMergeNode in="middle"/><feMergeNode in="left"/><feMergeNode in="right"/></feMerge><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="back"/><feDisplacementMap in="back" in2="map" scale="${(h * 1.15).toFixed(1)}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix values=".46 0 0 0 0  0 .41 0 0 0  0 0 .78 0 0  0 0 0 1 0"/></filter>`
        glass.style.backdropFilter = "url(#cover-lens)"
        glass.dataset.lens = ""
      }
      const filter = lens.firstElementChild!
      const [left, middle, right] = filter.querySelectorAll("feImage")
      const put = (node: Element, x: number, width: number) => {
        node.setAttribute("x", `${x}`)
        node.setAttribute("width", `${width}`)
      }
      filter.setAttribute("width", `${w}`)
      filter.setAttribute("height", `${h}`)
      put(left, 0, r)
      put(middle, r - 1, Math.max(w - 2 * r + 2, 0))
      put(right, w - r, r)
    })
    sized.observe(glass)
    observers.push(sized)
  }

  cover.stopCover = () => {
    // React's strict mode calls this on a cover that is staying.
    if (cover.isConnected) return
    end.abort()
    clearTimeout(late)
    for (const observer of observers) observer.disconnect()
    drop(loop)
    drop(entrance)
    delete cover.stopCover
  }
  return cover.stopCover
}
