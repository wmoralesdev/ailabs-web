/**
 * The beat under the stories: jazzy house at 126 BPM, half house and half
 * jazz (four on the floor with claps and open hats, a funky bassline, piano
 * and Rhodes, and a tenor sax riffing across the whole loop), sixteen bars
 * generated with ElevenLabs Music and cut on the bar so it loops without a
 * seam; the two passages it joins cross in a rest of the sax, where they
 * sound most alike. The file holds the loop with half a second of its own
 * tail before it and of its head after it, so wherever a decoder starts the
 * audio (MP3 decoders differ by a few milliseconds) the window looped below
 * is still one whole, continuous turn. Web Audio loops it sample for
 * sample; an `<audio loop>` would leave a gap.
 *
 * Browsers only allow sound after a tap: `unlockBeat` runs inside one (the
 * intro's "Continuar"), and the player decides when it plays.
 */

const SRC = "/wrapped/beat.mp3"
/** The loop inside the file, in seconds. */
const LOOP_START = 0.5
const LOOP_END = 0.5 + 1462756 / 48000
/** Background level: the stories are read, not danced to. */
const VOLUME = 0.7
/** How fast it fades in and out, as a time constant in seconds. */
const FADE = 0.25

let bytes: Promise<ArrayBuffer> | null = null
let ctx: AudioContext | null = null
let gain: GainNode | null = null
let started: Promise<void> | null = null

/** Fetches the beat ahead, so it can start on the tap. */
export function preloadBeat() {
  bytes ??= fetch(SRC).then((r) => {
    if (!r.ok) throw new Error(`beat ${r.status}`)
    return r.arrayBuffer()
  })
  bytes.catch(() => {
    bytes = null
  })
}

/** Opens the audio; call it from a tap, the one moment browsers allow it. */
export function unlockBeat() {
  if (!ctx) {
    const Context = window.AudioContext as typeof AudioContext | undefined
    if (!Context) return
    ctx = new Context()
    gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(ctx.destination)
  }
  void ctx.resume()
  preloadBeat()
}

/** Whether a tap has opened the audio yet. */
export const beatUnlocked = () => ctx !== null

/** Decodes the loop and starts it, once; it only runs while the context does. */
function start(c: AudioContext, g: GainNode) {
  started ??= (bytes ?? Promise.reject(new Error("no beat")))
    .then((b) => c.decodeAudioData(b.slice(0)))
    .then((buffer) => {
      const source = c.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.loopStart = LOOP_START
      source.loopEnd = LOOP_END
      source.connect(g)
      source.start(0, LOOP_START)
    })
  started.catch(() => {
    started = null
  })
  return started
}

/** Fades the beat in (starting it the first time), if a tap has unlocked it. */
export function playBeat() {
  const c = ctx
  const g = gain
  if (!c || !g) return
  void c.resume()
  void start(c, g).then(() => {
    g.gain.cancelScheduledValues(c.currentTime)
    g.gain.setTargetAtTime(VOLUME, c.currentTime, FADE)
  })
}

/** Fades the beat out and stops the clock until it plays again. */
export function pauseBeat() {
  const c = ctx
  const g = gain
  if (!c || !g) return
  g.gain.cancelScheduledValues(c.currentTime)
  g.gain.setTargetAtTime(0, c.currentTime, FADE / 2)
  const at = c.currentTime
  window.setTimeout(() => {
    // Only if nothing asked it to play in the meantime.
    if (g.gain.value < 0.01 && c.currentTime >= at) void c.suspend()
  }, FADE * 4000)
}
