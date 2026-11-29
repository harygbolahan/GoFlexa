/**
 * Visit counting for the admin "Users & visitors" report. The browser keeps a
 * random id of its own; nothing else identifies it. Counting is silent: it
 * never shows an error or holds anything up.
 */
import { api } from "@/lib/api/client"

const ID_KEY = "goflexa.visitor"

/** The ad networks' click ids; only the name is sent, never the value. */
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

// Read as the app loads, before any redirect drops the link's query.
let arrival: Arrival | null = (() => {
  const params = new URLSearchParams(window.location.search)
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
      body: { visitor_id: id, ...arrived },
    })
  } catch (err) {
    // Try again with the next one.
    arrival ??= arrived
    throw err
  }
}
