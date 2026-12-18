/**
 * Visit counting for the admin "Users & visitors" report. The browser keeps a
 * random id of its own; nothing else identifies it. Counting is silent: it
 * never shows an error or holds anything up.
 */
import { api } from "@/lib/api/client"

const ID_KEY = "goflexa.visitor"
const X_CLICK_KEY = "goflexa.twclid"
/** X attributes conversions to ad clicks up to 30 days old. */
const X_CLICK_DAYS = 30

/** The ad networks' click ids; the visit sends only the name. */
const CLICK_IDS = ["twclid", "gclid", "fbclid", "ttclid"]

interface Arrival {
  referrer_host?: string
  utm_source?: string
  click_id?: string
}

/** The host of the page that sent them here, if it was another site. */
function referrerHost(): string | undefined {
  try {
    if (!document.referrer) return undefined
    const from = new URL(document.referrer)
    return from.host === window.location.host
      ? undefined
      : from.hostname || undefined
  } catch {
    return undefined
  }
}

/*
 * An X ad's click id (twclid). Kept in this browser for 30 days and sent with
 * the sign-up and with visits, so the server can tell X which ad brought the
 * customer when it reports their sign-up, deposits and orders.
 */
function keepXClick(params: URLSearchParams) {
  const value = params.get("twclid")?.trim()
  if (!value || !/^[A-Za-z0-9._~-]{8,255}$/.test(value)) return
  try {
    localStorage.setItem(X_CLICK_KEY, JSON.stringify({ value, at: Date.now() }))
  } catch {
    /* storage blocked: nothing to keep it in */
  }
}

/** The latest X ad click, while it is recent enough to count. */
export function xClickId(): string | undefined {
  try {
    const kept = JSON.parse(localStorage.getItem(X_CLICK_KEY) ?? "null") as {
      value?: unknown
      at?: unknown
    } | null
    if (!kept || typeof kept.value !== "string" || typeof kept.at !== "number")
      return undefined
    if (Date.now() - kept.at > X_CLICK_DAYS * 24 * 60 * 60_000) {
      localStorage.removeItem(X_CLICK_KEY)
      return undefined
    }
    return kept.value
  } catch {
    return undefined
  }
}

// Read as the app loads, before any redirect drops the link's query.
let arrival: Arrival | null = (() => {
  const params = new URLSearchParams(window.location.search)
  keepXClick(params)
  return {
    referrer_host: referrerHost(),
    utm_source: params.get("utm_source")?.slice(0, 100) || undefined,
    click_id: CLICK_IDS.find((name) => params.has(name)),
  }
})()

/** A version 4 UUID, also where crypto.randomUUID is missing (older browsers, plain http). */
function randomId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-")
}

/**
 * This browser's id, made on first use. Undefined when storage is blocked: a
 * new id on every page load would count one person many times.
 */
export function visitorId(): string | undefined {
  try {
    const kept = localStorage.getItem(ID_KEY)
    if (kept) return kept
    const id = randomId()
    localStorage.setItem(ID_KEY, id)
    return id
  } catch {
    return undefined
  }
}

/**
 * Tells the API this browser is on the site; a stored session goes with it. How
 * they arrived is sent once, so a tab left open for days isn't counted as
 * arriving from there again.
 */
export async function recordVisit(): Promise<void> {
  const id = visitorId()
  if (!id) return

  const arrived = arrival
  arrival = null
  try {
    await api("/visits", {
      method: "POST",
      body: { visitor_id: id, ...arrived, twclid: xClickId() },
    })
  } catch (err) {
    // Try again with the next one.
    arrival ??= arrived
    throw err
  }
}
