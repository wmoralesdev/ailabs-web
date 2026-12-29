import {
  Camera,
  GLSL3,
  HalfFloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NearestFilter,
  PlaneGeometry,
  RawShaderMaterial,
  Scene,
  Vector2,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three"
import type { MagnificationTextureFilter } from "three"

import liquidSource from "./cover-liquid.frag?raw"

/** How far the pointer drags the liquid. */
const DRAG = 1
/** The wave of a click. */
const SPLASH = 0.55
/** How much the liquid swells under the pointer. */
const SWELL = 0.035
/** How far the lights turn with the pointer, across and up. */
const LIGHTS = [0.5, 0.3]
/** How far the camera leans with it. */
const CAMERA = 0.07

/** Pixels drawn per frame. Under `min` the video looks better. */
const PIXELS = { min: 0.25e6, start: 0.4e6, max: 1.2e6 }
/** Pixels of the canvas: the rest is rebuilt from the frames before. */
const OUTPUT = 2.1e6
/** Completed frames per second under which the video is the better cover. */
const SMOOTH = 50
/** Milliseconds between two looks at how the graphics card is doing. */
const LOOK = 600
/** Slow looks in a row before the video comes back. */
const PATIENCE = 5

/**
 * Grid and step of the elastic sheet the pointer drags. They go together:
 * 8 * ROWS^2 * STEP * 0.0045 has to stay under 1.5 or the simulation explodes.
 */
const ROWS = 64
const STEP = 1 / 120

/** Seconds of the entrance video at which the loop starts, and of the loop. */
const ENTER = 3.2
const LOOP = 10
/** From here the flood is slow enough for one to fade into the other. */
const CALM = 2.6

type Four = [number, number, number, number]

/** The two framings, the same numbers the videos were rendered with. */
const SHARED = {
  uA: [5.441, 2.617, 4.476, 2.403] as Four,
  uB: [0.55, 0.541, 0, 1] as Four,
  uC: [2.32, 0.05, 30, 0.3] as Four,
  uD: [1, 24, 12, 0] as Four,
  uM: [1.8, 0.05, 0.16, 0.05] as Four,
  uF: [-1, -0.6, 2.5, 1.2] as Four,
}
const WIDE = {
  ...SHARED,
  uCam: [3.02, -3.254, 0.32, 1.35] as Four,
  uLook: [2.286, -2.831, -0.211, 0.29] as Four,
  uE: [2.9, 1.15, 1.2, 0.45] as Four,
  uG: [0.2, 2, 0.09, 0.22] as Four,
}
const WIDE_DROPS: Array<Four> = [
  [0.2, 0.03, 3.02, 0.19],
  [-0.04, -0.15, 3.35, 0.085],
  [-0.25, 0.17, 3, 0.115],
  [-0.42, -0.03, 3.2, 0.045],
]
const TALL = {
  ...SHARED,
  uCam: [3.02, -3.254, 0.32, 0.85] as Four,
  uLook: [
    2.3689550200071574, -2.921593432433041, -0.39783617062981164, 0.29,
  ] as Four,
  uE: [2.9, 0.75, 1.2, 0.45] as Four,
  uG: [0.12, 1.45, 0.03, 0.22] as Four,
}
const TALL_DROPS: Array<Four> = [
  [0.03, 0.15, 3.05, 0.185],
  [-0.115, 0.035, 3.4, 0.085],
  [-0.085, 0.3, 2.95, 0.105],
  [0, 0, 0, 0],
]
const EXPOSURE = 1.5

const vertexShader =
  "in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}"
const head =
  "precision highp float;precision highp sampler2D;out vec4 O;uniform vec2 uOut;\n"

/** The elastic sheet: xy how far each point has been dragged, zw its speed. */
const sheetSource = `${head}
uniform sampler2D uWas; uniform vec2 uSize,uFrom,uTo,uSpeed; uniform float uDt,uSplash,uHold;
void main(){
  vec2 px=1./uSize, uv=gl_FragCoord.xy*px, s=(uv-.5)*vec2(uSize.x/uSize.y,1.);
  vec4 c=texture(uWas,uv);
  vec4 around=texture(uWas,uv+vec2(px.x,0.))+texture(uWas,uv-vec2(px.x,0.))+texture(uWas,uv+vec2(0.,px.y))+texture(uWas,uv-vec2(0.,px.y))-4.*c;
  around*=uSize.y*uSize.y; // tension makes the wave travel; viscosity irons the fine wrinkles
  vec2 v=c.zw+uDt*(.22*around.xy+.0045*around.zw-9.*c.xy-2.4*c.zw);
  vec2 ab=uTo-uFrom, d=s-uFrom-ab*clamp(dot(s-uFrom,ab)/max(dot(ab,ab),1e-7),0.,1.);
  v+=uSpeed*uHold*exp(-dot(d,d)/.03)*uDt*6.*(1.-smoothstep(.03,.12,length(c.xy)));
  d=s-uTo; float r=length(d); v+=d/max(r,1e-3)*uSplash*(r/.09)*exp(-r*r/.012);
  vec2 x=c.xy+v*uDt; float l=length(x); x*=min(1.,.25/max(l,1e-5));
  O=vec4(x,v);
}`

/** Joins the frames before at the size of the canvas. */
const blendSource = `${head}
uniform sampler2D uNew,uOld; uniform vec2 uJit; uniform float uKeep;
void main(){ // each frame samples another place inside the pixel; here each sample lands where it belongs
  vec2 size=vec2(textureSize(uNew,0)), at=gl_FragCoord.xy/uOut*size-uJit; ivec2 q=ivec2(floor(at)), m=ivec2(size)-1;
  vec3 a=vec3(0.),b=a,c=a; float all=0.,best=0.;
  for(int j=-1;j<2;j++) for(int i=-1;i<2;i++){
    ivec2 p=q+ivec2(i,j); vec3 x=texelFetch(uNew,clamp(p,ivec2(0),m),0).rgb; vec2 d=vec2(p)+.5-at; float w=exp(-2.3*dot(d,d));
    a+=x; b+=x*x; c+=x*w; all+=w; best=max(best,w); }
  c/=all; a/=9.; b=sqrt(max(b/9.-a*a,0.))*1.25;
  O=vec4(mix(c,clamp(texelFetch(uOld,ivec2(gl_FragCoord.xy),0).rgb,a-b,a+b),uKeep*(1.-.22*best)),1.);
}`

/** The final colour, as in the videos. */
const showSource = `${head}
uniform sampler2D uS; uniform float uE,uSeed;
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uSeed*43.)*43758.5453);}
void main(){
  vec2 uv=gl_FragCoord.xy/uOut, p=1./vec2(textureSize(uS,0)); vec3 c=texture(uS,uv).rgb;
  vec3 n=texture(uS,uv+vec2(p.x,0.)).rgb+texture(uS,uv-vec2(p.x,0.)).rgb+texture(uS,uv+vec2(0.,p.y)).rgb+texture(uS,uv-vec2(0.,p.y)).rgb;
  c=clamp(c+(c-n*.25)*.35,0.,.985); c/=1.-max(c.r,max(c.g,c.b)); c*=uE;
  float mx=max(max(c.r,c.g),max(c.b,1e-5)); vec3 hp=c/mx*film(vec3(mx*.8)).r; c=mix(film(c*.8),hp,.42);
  c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
  O=vec4(c+(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+17.3)-1.)/255.,1.);
}`

function shader(fragmentShader: string, values: Record<string, unknown>) {
  return new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
    uniforms: Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, { value }])
    ),
  })
}

function target(filter: MagnificationTextureFilter) {
  return new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    minFilter: filter,
    magFilter: filter,
    depthBuffer: false,
  })
}

/** A well-spread place inside the pixel for each frame, from -0.5 to 0.5. */
function halton(index: number, base: number) {
  let part = 1
  let sum = 0
  for (let i = index; i; i = Math.floor(i / base)) {
    part /= base
    sum += part * (i % base)
  }
  return sum - 0.5
}

/**
 * Draws the cover's liquid live, so it answers the pointer, and puts it over
 * the video once it has proved it runs smoothly here. Both show the same work
 * at the same second, so the change does not show.
 *
 * `data-liquid` on the art says which of the two is on, and a `liquid` event
 * tells `startCover` when that changes. Without WebGL 2, or when the graphics
 * card cannot keep up, nothing happens and the video stays.
 */
async function startLiquid(art: HTMLElement, signal: AbortSignal) {
  // Throws without WebGL 2, or where it would run on the processor.
  const renderer = new WebGLRenderer({
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  })
  const gl = renderer.getContext() as WebGL2RenderingContext
  const canvas = renderer.domElement
  const end = new AbortController()
  const options = { passive: true, signal: end.signal }
  const loop = art.querySelector<HTMLVideoElement>(".cover-loop")
  const entrance = art.querySelector<HTMLVideoElement>(".cover-entrance")
  const tall = matchMedia("(max-aspect-ratio: 3/4)")
  const calm = matchMedia("(prefers-reduced-motion: reduce)")

  renderer.autoClear = false
  renderer.setClearColor(0x000000, 0)
  // The last pass already gives the final colour.
  renderer.outputColorSpace = LinearSRGBColorSpace

  const camera = new Camera()
  const scene = new Scene()
  const quad = new Mesh(new PlaneGeometry(2, 2))
  quad.frustumCulled = false
  scene.add(quad)

  const sheet = [target(LinearFilter), target(LinearFilter)]
  const past = [target(LinearFilter), target(LinearFilter)]
  const near = target(NearestFilter)
  const fresh = target(NearestFilter)

  const jitter = new Vector2()
  const out = new Vector2()
  const four = () => new Vector4()
  const liquid = shader(liquidSource, {
    ...Object.fromEntries(Object.keys(WIDE).map((key) => [key, four()])),
    uDrop: WIDE_DROPS.map(four),
    uRes: new Vector2(),
    uT: 0,
    uI: 0,
    uCell: 0,
    uNear: null,
    uPull: null,
    uJit: jitter,
    uPtr: four(),
    uTilt: four(),
  })
  const move = shader(sheetSource, {
    uWas: null,
    uSize: new Vector2(),
    uFrom: new Vector2(),
    uTo: new Vector2(),
    uSpeed: new Vector2(),
    uDt: 0,
    uSplash: 0,
    uHold: 0,
  })
  const blend = shader(blendSource, {
    uNew: null,
    uOld: null,
    uOut: out,
    uJit: jitter,
    uKeep: 0,
  })
  const show = shader(showSource, {
    uS: null,
    uOut: out,
    uE: EXPOSURE,
    uSeed: 0,
  })

  const observers: Array<{ disconnect: () => void }> = []
  let frame = 0
  let budget = PIXELS.start
  let width = 1
  let height = 1
  let clean = true
  let still = false

  const stop = () => {
    if (end.signal.aborted) return
    end.abort()
    cancelAnimationFrame(frame)
    for (const observer of observers) observer.disconnect()
    for (const one of [...sheet, ...past, near, fresh]) one.dispose()
    for (const one of [liquid, move, blend, show]) one.dispose()
    quad.geometry.dispose()
    canvas.remove()
    renderer.dispose()
    renderer.forceContextLoss()
    if ("liquid" in art.dataset) {
      delete art.dataset.liquid
      art.dispatchEvent(new Event("liquid"))
    }
  }
  signal.addEventListener("abort", stop, { signal: end.signal })
  canvas.addEventListener("webglcontextlost", stop, options)
  calm.addEventListener("change", stop, options)

  const draw = (
    material: RawShaderMaterial,
    where: WebGLRenderTarget | null
  ) => {
    quad.material = material
    renderer.setRenderTarget(where)
    renderer.render(scene, camera)
  }

  const setStage = () => {
    const stage = tall.matches ? TALL : WIDE
    const drops = tall.matches ? TALL_DROPS : WIDE_DROPS
    for (const [key, value] of Object.entries(stage)) {
      liquid.uniforms[key].value.set(...value)
    }
    drops.forEach((drop, i) => liquid.uniforms.uDrop.value[i].set(...drop))
  }

  // Only what is drawn: what is already rebuilt stays, so it does not show.
  const setDetail = () => {
    const all = canvas.width * canvas.height
    const scale = Math.min(Math.sqrt(budget / all), 1)
    width = Math.max(Math.round(canvas.width * scale), 1)
    height = Math.max(Math.round(canvas.height * scale), 1)
    near.setSize(Math.ceil(width / 8), Math.ceil(height / 8))
    fresh.setSize(width, height)
  }

  const setSize = () => {
    const w = art.clientWidth
    const h = art.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, Math.sqrt(OUTPUT / (w * h)))
    )
    renderer.setSize(w, h, false)
    out.set(canvas.width, canvas.height)
    for (const one of past) one.setSize(canvas.width, canvas.height)
    clean = true
    setDetail()
    const cells = Math.min(Math.round((ROWS * w) / h), 256)
    if (!still || sheet[0].width !== cells) {
      // Flat and still: an unset texture reads as a push.
      still = true
      for (const one of sheet) {
        one.setSize(cells, ROWS)
        renderer.setRenderTarget(one)
        renderer.clear()
      }
    }
    move.uniforms.uSize.value.set(cells, ROWS)
  }

  // The pointer, in heights of the panel from its centre.
  const hand = { x: 0, y: 0, lastX: 0, lastY: 0, slowX: 0, slowY: 0 }
  let here = 0
  let on = false
  let splash = 0
  let tiltX = 0
  let tiltY = 0
  const place = (event: PointerEvent) => {
    const box = art.getBoundingClientRect()
    hand.x = (event.clientX - box.left - box.width / 2) / box.height
    hand.y = -(event.clientY - box.top - box.height / 2) / box.height
    if (!on) {
      hand.lastX = hand.x
      hand.lastY = hand.y
      if (!here) {
        hand.slowX = hand.x
        hand.slowY = hand.y
      }
    }
    on = true
  }
  const leave = () => {
    on = false
  }
  addEventListener("pointermove", place, options)
  addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType !== "mouse") on = false
      place(event)
      splash = SPLASH
    },
    options
  )
  addEventListener(
    "pointerup",
    (event) => {
      if (event.pointerType !== "mouse") leave()
    },
    options
  )
  addEventListener("pointercancel", leave, options)
  document.documentElement.addEventListener("pointerleave", leave, options)

  const react = (dt: number) => {
    const toward = (rate: number) => 1 - Math.exp(-rate * dt)
    const steps = Math.max(Math.ceil(dt / STEP - 0.05), 1)
    const limit = 3.5
    const { uniforms } = move
    let x = ((hand.x - hand.lastX) / dt) * DRAG
    let y = ((hand.y - hand.lastY) / dt) * DRAG
    const speed = Math.hypot(x, y)
    if (speed > limit) {
      x *= limit / speed
      y *= limit / speed
    }
    uniforms.uFrom.value.set(hand.lastX, hand.lastY)
    uniforms.uTo.value.set(hand.x, hand.y)
    uniforms.uSpeed.value.set(x, y)
    uniforms.uHold.value = on ? 1 : 0
    uniforms.uDt.value = dt / steps
    for (let i = 0; i < steps; i++) {
      uniforms.uSplash.value = i ? 0 : splash
      uniforms.uWas.value = sheet[0].texture
      draw(move, sheet[1])
      sheet.reverse()
    }
    splash = 0
    hand.lastX = hand.x
    hand.lastY = hand.y
    here += ((on ? 1 : 0) - here) * toward(4)
    if (here < 1e-3 && !on) here = 0
    hand.slowX += (hand.x - hand.slowX) * toward(9)
    hand.slowY += (hand.y - hand.slowY) * toward(9)
    tiltX += ((on ? (hand.x / (width / height)) * 2 : 0) - tiltX) * toward(2.2)
    tiltY += ((on ? hand.y * 2 : 0) - tiltY) * toward(2.2)
    liquid.uniforms.uPtr.value.set(hand.slowX, hand.slowY, SWELL * here, 0.24)
    liquid.uniforms.uTilt.value.set(
      -tiltX * LIGHTS[0],
      tiltY * LIGHTS[1],
      tiltX * CAMERA,
      tiltY * CAMERA * 0.7
    )
  }

  let count = 0
  const paint = (clock: number) => {
    const { uniforms } = liquid
    count++
    uniforms.uT.value = ((clock - ENTER) / LOOP) % 1
    uniforms.uI.value = clock
    uniforms.uPull.value = sheet[0].texture
    // A coarse pass first, which saves the next one most of the way.
    uniforms.uNear.value = null
    uniforms.uCell.value = 1
    uniforms.uRes.value.set(width / 8, height / 8)
    draw(liquid, near)
    uniforms.uCell.value = 0
    uniforms.uRes.value.set(width, height)
    uniforms.uNear.value = near.texture
    jitter.set(halton((count % 16) + 1, 2), halton((count % 16) + 1, 3))
    draw(liquid, fresh)
    blend.uniforms.uNew.value = fresh.texture
    blend.uniforms.uOld.value = past[0].texture
    blend.uniforms.uKeep.value = clean ? 0 : 1
    clean = false
    draw(blend, past[1])
    past.reverse()
    show.uniforms.uS.value = past[0].texture
    show.uniforms.uSeed.value = (count % 64) / 64
    draw(show, null)
  }

  /*
   * How much is drawn follows the real time of the graphics card. The rate of
   * requestAnimationFrame does not tell: it stays at 60 while the card falls
   * behind. Where there is no timer (Safari, Firefox), whether the frame before
   * was already finished does.
   */
  const timer = gl.getExtension("EXT_disjoint_timer_query_webgl2") as {
    TIME_ELAPSED_EXT: number
    GPU_DISJOINT_EXT: number
  } | null
  const clocks: Array<WebGLQuery> = []
  const fences: Array<WebGLSync> = []
  let spent = 0
  let timed = 0
  let late = 0
  let asked = 0
  let done = 0
  let since = 0
  let quiet = 0
  let slow = 0
  let ceiling = PIXELS.max

  const collect = () => {
    while (
      fences.length &&
      gl.clientWaitSync(fences[0], 0, 0) !== gl.TIMEOUT_EXPIRED
    ) {
      gl.deleteSync(fences.shift()!)
      done++
    }
    while (
      timer &&
      clocks.length &&
      gl.getQueryParameter(clocks[0], gl.QUERY_RESULT_AVAILABLE)
    ) {
      const query = clocks.shift()!
      if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) {
        spent += gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
        timed++
      }
      gl.deleteQuery(query)
    }
  }

  const measured = (work: () => void) => {
    const query = timer && clocks.length < 4 ? gl.createQuery() : null
    if (timer && query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query)
    work()
    if (timer && query) {
      gl.endQuery(timer.TIME_ELAPSED_EXT)
      clocks.push(query)
    }
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    if (fence) fences.push(fence)
    gl.flush()
  }

  const forget = () => {
    since = spent = timed = late = asked = done = 0
  }

  /** What the video shows now, in the seconds of the live one. */
  const videoClock = () => {
    if (entrance && "on" in entrance.dataset) return entrance.currentTime
    return ENTER + (loop && "on" in loop.dataset ? loop.currentTime : 0)
  }

  let clock = videoClock()
  const reveal = () => {
    clock = videoClock()
    art.dataset.liquid = ""
    art.dispatchEvent(new Event("liquid"))
  }

  /** Every `LOOK`: draws more or less, and decides between this and the video. */
  const pace = (now: number) => {
    since ||= now
    const span = now - since
    if (span < LOOK) return
    const room = Math.min(span / asked, 16.7) / 2 // the other half is the page's
    const cost = timed ? spent / timed : 0
    const heavy = timed ? cost > room * 1.15 : late / asked > 0.2
    const light = timed ? cost < room * 0.7 : late / asked < 0.03
    const smooth = (done / span) * 1000 >= SMOOTH
    const was = budget
    quiet = light ? quiet + 1 : 0
    slow = smooth ? 0 : slow + 1
    if (heavy) {
      const less = timed ? Math.max((room * 0.9) / cost, 0.5) : 0.75
      budget = Math.max(budget * less, PIXELS.min)
      ceiling = Math.min(ceiling, was * 0.9)
    } else if (quiet > 1 && budget * 1.2 <= ceiling) {
      budget *= 1.2
      quiet = 0
    }
    if (budget !== was) setDetail()
    forget()
    since = now
    if (slow >= PATIENCE) stop()
    else if (smooth && !("liquid" in art.dataset) && videoClock() > CALM) {
      reveal()
    }
  }

  let before = 0
  let inView = true
  let resized = false
  const run = (now: number) => {
    frame = requestAnimationFrame(run)
    collect()
    pace(now)
    if (end.signal.aborted) return
    asked++
    if (fences.length) late++
    // The card is behind: skip a frame rather than queue it.
    if (fences.length > 1) return
    const dt = before ? Math.min((now - before) / 1000, 0.05) : 1 / 60
    before = now
    if (resized) {
      resized = false
      setSize()
    }
    clock = "liquid" in art.dataset ? clock + dt : videoClock()
    measured(() => {
      react(dt)
      paint(clock)
    })
  }
  const rest = () => {
    cancelAnimationFrame(frame)
    before = 0
    forget()
    if (inView && !document.hidden) frame = requestAnimationFrame(run)
  }

  try {
    if (
      !gl.getExtension("EXT_color_buffer_float") &&
      !gl.getExtension("EXT_color_buffer_half_float")
    ) {
      stop()
      return
    }
    setStage()
    setSize()
    // Compiles without freezing the page.
    for (const one of [liquid, move, blend, show]) {
      quad.material = one
      await renderer.compileAsync(scene, camera)
      if (end.signal.aborted) return
    }
  } catch (error) {
    stop()
    throw error
  }

  art.append(canvas)
  // Resizing empties the canvas, so it waits for the next frame drawn.
  const sized = new ResizeObserver(() => {
    resized = true
  })
  sized.observe(art)
  const seen = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    rest()
  })
  seen.observe(art)
  observers.push(sized, seen)
  tall.addEventListener(
    "change",
    () => {
      setStage()
      resized = true
    },
    options
  )
  document.addEventListener("visibilitychange", rest, options)
}

export { startLiquid }
