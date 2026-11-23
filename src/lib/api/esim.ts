import { api, apiPage } from "@/lib/api/client"
import type { Order } from "@/lib/api/orders"
import type { ApiMoney } from "@/lib/api/wallet"

/** An eSIM order. `details` only on the single-order view. */
export interface EsimOrder extends Order {
  details?: {
    package: string | null
    region: string | null
    countries: string[]
    data_mb: number | null
    validity_days: number | null
    /** true once the supplier has issued the profile; the codes below are null until then. */
    profile_ready: boolean
    profile_status: string
    iccid: string | null
    smdp_address: string | null
    activation_code: string | null
    /** The LPA string the QR code encodes. */
    qr_payload: string | null
  }
}

/** GET /esim/packages — a package that can be bought now, with the buyer's USD price. */
export interface EsimPackage {
  id: number
  server: string
  name: string
  region: string | null
  /** ISO 3166-1 alpha-2 codes the package works in. */
  countries: string[]
  data_mb: number | null
  unlimited: boolean
  validity_days: number | null
  price: ApiMoney
}

/** GET /esim/destinations — where there are packages, with how many. */
export interface EsimDestinations {
  countries: { code: string; packages: number }[]
  regions: { name: string; packages: number }[]
}

/** GET /esim/compatibility — devices that support eSIM, set by the admin. */
export type EsimCompatibility = { brand: string; models: string[] }[]

export type EsimDestination = { kind: "country"; code: string } | { kind: "region"; name: string }

export const esimApi = {
  destinations: () => api<EsimDestinations>("/esim/destinations"),

  /** Cheapest first. `pricingAvailable` is false while an FX rate the supplier needs is missing. */
  packages: async (destination: EsimDestination) => {
    const { data, meta } = await apiPage<EsimPackage>("/esim/packages", {
      query: {
        ...(destination.kind === "country" ? { country: destination.code } : { region: destination.name }),
        per_page: 200,
      },
    })
    return { packages: data, pricingAvailable: meta.pricing_available !== false }
  },

  buy: (packageId: number, maxPrice: string | null, idempotencyKey: string) =>
    api<EsimOrder>("/esim/orders", {
      method: "POST",
      body: { package_id: packageId, ...(maxPrice ? { max_price: maxPrice } : {}) },
      headers: { "Idempotency-Key": idempotencyKey },
    }),

  show: (uuid: string) => api<EsimOrder>(`/esim/orders/${uuid}`),

  compatibility: () => api<EsimCompatibility>("/esim/compatibility", { token: false }),
}

const regionNames = (() => {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" })
  } catch {
    return null
  }
})()

/** "NG" → "Nigeria" (falls back to the code). */
export function countryName(code: string): string {
  try {
    return regionNames?.of(code.toUpperCase()) ?? code
  } catch {
    return code
  }
}

/** "NG" → 🇳🇬 */
export function countryFlag(code: string): string {
  if (!/^[A-Za-z]{2}$/.test(code)) return "🌐"
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
}

/** An unfinished eSIM: still waiting for the order to settle or for the profile. */
export const isEsimPending = (o: EsimOrder) =>
  o.status === "pending" ||
  o.status === "active" ||
  o.status === "needs_review" ||
  (o.status === "completed" && o.details !== undefined && !o.details.profile_ready)
