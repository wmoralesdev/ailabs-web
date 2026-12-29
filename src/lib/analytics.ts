/**
 * Google Analytics 4: which visits end in a booked diagnostic, and where they
 * came from. It loads after the page, only on the live site, and never with
 * anything the visitor typed. Page views and the clicks that leave for
 * WhatsApp come from the stream's enhanced measurement, on by default.
 */

/**
 * The web stream of www.ailabs.sv, the one inside the owner's container
 * GTM-TC3FQLRT. It loads directly, without the container, so nothing is counted
 * twice. Emptied, nothing loads and nothing is sent.
 */
export const GA_MEASUREMENT_ID = "G-KNG5PT16QK" as string

const LIVE_HOST = "www.ailabs.sv"

/**
 * Where analytics needs consent first: the European Economic Area, the United
 * Kingdom and Switzerland. The site shows no banner, so there it stays denied
 * and Google gets no cookies.
 */
const CONSENT_REGIONS =
  "AT BE BG CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK".split(
    " "
  )

const ADS_DENIED = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
}

type Tagged = Window & { dataLayer?: Array<unknown> }

let started = false

/** Google's tag reads `arguments` objects, not arrays, from the data layer. */
function gtag(..._command: ReadonlyArray<unknown>) {
  ;(window as Tagged).dataLayer?.push(arguments)
}

/** Starts measuring, once per visit. The site layout calls it on mount. */
export function startAnalytics(
  id: string = GA_MEASUREMENT_ID,
  host: string = window.location.hostname
) {
  if (started || !id || host !== LIVE_HOST) return
  started = true
  ;(window as Tagged).dataLayer ??= []
  gtag("consent", "default", { ...ADS_DENIED, analytics_storage: "granted" })
  gtag("consent", "default", {
    ...ADS_DENIED,
    analytics_storage: "denied",
    region: CONSENT_REGIONS,
  })
  gtag("js", new Date())
  gtag("config", id, { allow_google_signals: false })

  const load = () => {
    const script = document.createElement("script")
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
    document.head.append(script)
  }
  if (document.readyState === "complete") load()
  else window.addEventListener("load", load, { once: true })
}

/** A diagnostic was booked. `topic` is the option picked, never free text. */
export function trackBooking(topic: string) {
  if (started) gtag("event", "diagnostico_agendado", { tema: topic })
}
