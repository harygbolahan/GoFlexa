import type { PublicConfig } from "@/lib/api/config"

/**
 * Ad and analytics pixels, set by an admin (Settings → Tracking & pixels).
 *
 * Each platform's own base code is added once the public config loads, with
 * the ID passed in from here (never written into script text). The site then
 * reports page views on every route change, plus sign-ups, wallet deposits
 * (the money conversion) and orders. Events raised before the config loads
 * wait for it; with no pixels on they are dropped.
 */

type Settings = Record<string, string | boolean | null | undefined>

interface Pixels {
  meta?: string
  tiktok?: string
  ga4?: string
  ads?: { id: string; signup?: string; deposit?: string; order?: string }
  gtm?: string
  snapchat?: string
  x?: { id: string; signup?: string; deposit?: string; order?: string }
  pinterest?: string
}

/** The same formats the backend accepts (TrackingSettings). */
const FORMATS = {
  meta: /^\d{5,20}$/,
  tiktok: /^[A-Za-z0-9]{8,40}$/,
  ga4: /^G-[A-Za-z0-9]{4,20}$/,
  google_ads: /^AW-\d{5,15}$/,
  ads_label: /^[A-Za-z0-9_-]{4,64}$/,
  gtm: /^GTM-[A-Za-z0-9]{4,12}$/,
  snapchat: /^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$/,
  x: /^[A-Za-z0-9]{3,20}$/,
  x_event: /^tw-[A-Za-z0-9]+-[A-Za-z0-9]+$/,
  pinterest: /^\d{5,20}$/,
} as const

/*
 * The platforms' own base code, minus the init call (made below with the ID).
 * Kept as published so the loaders behave exactly as each platform expects.
 */
const META_BASE = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');`
const TIKTOK_BASE = `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=d.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=d.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)}}(window,document,'ttq');`
const GTAG_BASE = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`
const SNAP_BASE = `(function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function(){a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};a.queue=[];var s='script';var r=t.createElement(s);r.async=!0;r.src=n;var u=t.getElementsByTagName(s)[0];u.parentNode.insertBefore(r,u);})(window,document,'https://sc-static.net/scevent.min.js');`
const X_BASE = `!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');`
const PINTEREST_BASE = `!function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[],n.version="3.0";var t=document.createElement("script");t.async=!0,t.src=e;var r=document.getElementsByTagName("script")[0];r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");`

type Call = (...args: unknown[]) => void
const w = window as unknown as Record<string, unknown> & { dataLayer?: unknown[] }
const call = (name: string, ...args: unknown[]) => {
  try {
    ;(w[name] as Call | undefined)?.(...args)
  } catch {
    /* a broken pixel must never break the site */
  }
}

let pixels: Pixels | null = null
let started = false
let pageViews = 0
const waiting: (() => void)[] = []

function runInline(code: string) {
  const script = document.createElement("script")
  script.text = code
  document.head.appendChild(script)
}

function loadScript(src: string) {
  const script = document.createElement("script")
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

/** Adds admin-pasted HTML; scripts in it run (a contextual fragment keeps them live). */
function addCustomCode(html: string, where: HTMLElement) {
  try {
    const range = document.createRange()
    range.selectNode(where)
    where.appendChild(range.createContextualFragment(html))
  } catch {
    /* malformed code: leave the page alone */
  }
}

const valid = (value: unknown, format: RegExp): string | undefined =>
  typeof value === "string" && format.test(value.trim()) ? value.trim() : undefined

function readPixels(t: Settings): Pixels {
  const on = (platform: string) => t[`${platform}_enabled`] === true
  const id = (platform: keyof typeof FORMATS) => (on(platform) ? valid(t[`${platform}_id`], FORMATS[platform]) : undefined)
  const p: Pixels = {
    meta: id("meta"),
    tiktok: id("tiktok"),
    ga4: id("ga4"),
    gtm: id("gtm"),
    snapchat: id("snapchat"),
    pinterest: id("pinterest"),
  }
  const adsId = id("google_ads")
  if (adsId) {
    p.ads = {
      id: adsId,
      signup: valid(t.google_ads_signup_label, FORMATS.ads_label),
      deposit: valid(t.google_ads_deposit_label, FORMATS.ads_label),
      order: valid(t.google_ads_order_label, FORMATS.ads_label),
    }
  }
  const xId = id("x")
  if (xId) {
    p.x = {
      id: xId,
      signup: valid(t.x_signup_event_id, FORMATS.x_event),
      deposit: valid(t.x_deposit_event_id, FORMATS.x_event),
      order: valid(t.x_order_event_id, FORMATS.x_event),
    }
  }
  return p
}

/** Loads the pixels an admin turned on. Safe to call more than once; only the first counts. */
export function startTracking(config: PublicConfig | null) {
  if (started) return
  started = true
  const t = (config?.tracking ?? {}) as Settings
  const p = readPixels(t)

  if (p.meta) {
    runInline(META_BASE)
    call("fbq", "init", p.meta)
  }
  if (p.tiktok) {
    runInline(TIKTOK_BASE)
    ;(w.ttq as { load?: (id: string) => void } | undefined)?.load?.(p.tiktok)
  }
  if (p.ga4 || p.ads) {
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent((p.ga4 ?? p.ads?.id) as string)}`)
    runInline(GTAG_BASE)
    // Each config sends the first page view; GA4 counts later route changes
    // itself (enhanced measurement), Google Ads gets them from trackPageView.
    if (p.ga4) call("gtag", "config", p.ga4)
    if (p.ads) call("gtag", "config", p.ads.id)
  }
  if (p.gtm) {
    w.dataLayer = w.dataLayer ?? []
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" })
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(p.gtm)}`)
  }
  if (p.snapchat) {
    runInline(SNAP_BASE)
    call("snaptr", "init", p.snapchat, {})
  }
  if (p.x) {
    runInline(X_BASE)
    call("twq", "config", p.x.id)
  }
  if (p.pinterest) {
    runInline(PINTEREST_BASE)
    call("pintrk", "load", p.pinterest)
  }

  if (t.custom_enabled === true) {
    if (typeof t.custom_head_code === "string" && t.custom_head_code.trim()) addCustomCode(t.custom_head_code, document.head)
    if (typeof t.custom_body_code === "string" && t.custom_body_code.trim()) addCustomCode(t.custom_body_code, document.body)
  }

  pixels = Object.values(p).some(Boolean) ? p : null
  const queued = waiting.splice(0)
  if (pixels) for (const run of queued) run()
}

/** Runs now if the pixels are loaded, later if the config is still loading, never if none are on. */
function whenReady(run: (p: Pixels) => void) {
  if (pixels) run(pixels)
  else if (!started) waiting.push(() => pixels && run(pixels))
}

/** Whether any pixel is on, or the config hasn't loaded yet (so it might be). */
export const mayTrack = () => !started || pixels !== null

/* ---------------------------- Each event only once --------------------------- */

const SENT_KEY = "goflexa.tracked"
const sentNow = new Set<string>()

/** True the first time this browser reports `key`. */
function firstTime(key: string): boolean {
  if (sentNow.has(key)) return false
  sentNow.add(key)
  try {
    const sent = JSON.parse(localStorage.getItem(SENT_KEY) ?? "[]") as string[]
    if (sent.includes(key)) return false
    localStorage.setItem(SENT_KEY, JSON.stringify([...sent, key].slice(-300)))
  } catch {
    /* storage unavailable: the in-memory set still stops repeats this visit */
  }
  return true
}

/* ---------------------------------- Events ---------------------------------- */

export function trackPageView() {
  whenReady((p) => {
    const first = pageViews++ === 0
    const page = { page_path: location.pathname, page_location: location.href, page_title: document.title }
    if (p.meta) call("fbq", "track", "PageView")
    if (p.tiktok) (w.ttq as { page?: () => void } | undefined)?.page?.()
    if (p.ads && !first) call("gtag", "event", "page_view", { ...page, send_to: p.ads.id })
    if (p.gtm) w.dataLayer?.push({ event: "virtual_page_view", ...page })
    if (p.snapchat) call("snaptr", "track", "PAGE_VIEW")
    if (p.x && !first) call("twq", "track", "PageView")
    if (p.pinterest) {
      call("pintrk", "page")
      call("pintrk", "track", "pagevisit")
    }
  })
}

export function trackSignUp(userId: string) {
  whenReady((p) => {
    if (!firstTime(`signup:${userId}`)) return
    if (p.meta) call("fbq", "track", "CompleteRegistration", {}, { eventID: `signup-${userId}` })
    if (p.tiktok) (w.ttq as { track?: Call } | undefined)?.track?.("CompleteRegistration", {}, { event_id: `signup-${userId}` })
    if (p.ga4) call("gtag", "event", "sign_up", { method: "email", send_to: p.ga4 })
    if (p.ads?.signup) call("gtag", "event", "conversion", { send_to: `${p.ads.id}/${p.ads.signup}` })
    if (p.gtm) w.dataLayer?.push({ event: "sign_up", method: "email" })
    if (p.snapchat) call("snaptr", "track", "SIGN_UP")
    if (p.x?.signup) call("twq", "event", p.x.signup, { conversion_id: `signup-${userId}` })
    if (p.pinterest) call("pintrk", "track", "signup")
  })
}

export interface Conversion {
  id: string
  value: number
  currency: string
}

/** A credited wallet deposit: the money conversion, reported with its amount. */
export function trackDeposit({ id, value, currency }: Conversion) {
  if (!(value > 0)) return
  const item = { item_id: "wallet_deposit", item_name: "Wallet deposit", price: value, quantity: 1 }
  whenReady((p) => {
    if (!firstTime(`deposit:${id}`)) return
    if (p.meta) call("fbq", "track", "Purchase", { value, currency, content_type: "product", content_name: "Wallet deposit" }, { eventID: `deposit-${id}` })
    if (p.tiktok)
      (w.ttq as { track?: Call } | undefined)?.track?.(
        "CompletePayment",
        { value, currency, contents: [{ content_id: "wallet_deposit", content_type: "product", content_name: "Wallet deposit" }] },
        { event_id: `deposit-${id}` }
      )
    if (p.ga4) call("gtag", "event", "purchase", { send_to: p.ga4, transaction_id: id, value, currency, items: [item] })
    if (p.ads?.deposit) call("gtag", "event", "conversion", { send_to: `${p.ads.id}/${p.ads.deposit}`, value, currency, transaction_id: id })
    if (p.gtm) {
      w.dataLayer?.push({ ecommerce: null })
      w.dataLayer?.push({ event: "purchase", ecommerce: { transaction_id: id, value, currency, items: [item] } })
    }
    if (p.snapchat) call("snaptr", "track", "PURCHASE", { price: value, currency, transaction_id: id })
    if (p.x?.deposit) call("twq", "event", p.x.deposit, { value, currency, conversion_id: id })
    if (p.pinterest) call("pintrk", "track", "checkout", { value, currency, order_quantity: 1, order_id: id })
  })
}

/**
 * An order paid from the wallet. Reported as its own event, not a purchase,
 * so the money isn't counted twice (it already arrived as a deposit).
 */
export function trackOrder({ id, value, currency, vertical }: Conversion & { vertical: string }) {
  whenReady((p) => {
    if (!firstTime(`order:${id}`)) return
    if (p.meta) call("fbq", "trackCustom", "PlaceOrder", { value, currency, content_category: vertical }, { eventID: `order-${id}` })
    if (p.tiktok)
      (w.ttq as { track?: Call } | undefined)?.track?.(
        "PlaceAnOrder",
        { value, currency, contents: [{ content_id: vertical, content_type: "product", content_name: vertical }] },
        { event_id: `order-${id}` }
      )
    if (p.ga4) call("gtag", "event", "place_order", { send_to: p.ga4, order_id: id, value, currency, item_category: vertical })
    if (p.ads?.order) call("gtag", "event", "conversion", { send_to: `${p.ads.id}/${p.ads.order}`, value, currency, transaction_id: `order-${id}` })
    if (p.gtm) w.dataLayer?.push({ event: "place_order", order_id: id, value, currency, vertical })
    if (p.x?.order) call("twq", "event", p.x.order, { value, currency, conversion_id: `order-${id}` })
  })
}
