import { api, apiPage } from "@/lib/api/client"
import type { Order } from "@/lib/api/orders"
import type { ApiMoney } from "@/lib/api/wallet"

/** GET /data/networks — active Nigerian networks, in display order. */
export interface DataNetwork {
  id: number
  name: string
  code: string
  /** Four-digit prefixes (e.g. "0803") used to suggest the network as the number is typed. */
  prefixes: string[]
  is_active: boolean
  display_order: number
}

/** GET /data/plans — a plan that can be bought now, with the buyer's USD price. */
export interface DataPlan {
  id: number
  network_id: number
  network: string
  server: string
  name: string
  /** e.g. "SME", "GIFTING", "CORPORATE"; null when the supplier has no types. */
  plan_type: string | null
  size_mb: number | null
  validity_days: number | null
  price: ApiMoney
}

/** A data order. `details` only on the single-order view. */
export interface DataOrder extends Order {
  details?: {
    /** "airtime" for a top-up; then amount_ngn is set and the plan fields are empty. */
    kind?: "data" | "airtime"
    amount_ngn?: number | null
    network: string | null
    /** As sent to the network: 0XXXXXXXXXX. */
    phone: string | null
    plan: string | null
    plan_type: string | null
    size_mb: number | null
    validity_days: number | null
    /** false when the number's prefix belongs to another network (a ported number). */
    prefix_matches: boolean
  }
}

export const dataApi = {
  networks: () => api<DataNetwork[]>("/data/networks"),

  /** `pricingAvailable` is false while the admin hasn't set an NGN rate (the list is then empty). */
  plans: async (networkId: number) => {
    const { data, meta } = await apiPage<DataPlan>("/data/plans", { query: { network_id: networkId } })
    return { plans: data, pricingAvailable: meta.pricing_available !== false }
  },

  buy: (planId: number, phone: string, maxPrice: string | null, idempotencyKey: string) =>
    api<DataOrder>("/data/orders", {
      method: "POST",
      body: { plan_id: planId, phone, ...(maxPrice ? { max_price: maxPrice } : {}) },
      headers: { "Idempotency-Key": idempotencyKey },
    }),

  show: (uuid: string) => api<DataOrder>(`/data/orders/${uuid}`),
}

/** GET /data/airtime — whether airtime sells now, the naira limits and its networks. */
export interface AirtimeInfo {
  available: boolean
  reason: string | null
  min: number
  max: number
  networks: DataNetwork[]
}

export const airtimeApi = {
  info: () => api<AirtimeInfo>("/data/airtime"),

  price: (networkId: number, amount: number, signal?: AbortSignal) =>
    api<{ price: ApiMoney; expires_at: string }>("/data/airtime/price", {
      query: { network_id: networkId, amount },
      signal,
    }),

  buy: (networkId: number, phone: string, amount: number, maxPrice: string | null, idempotencyKey: string) =>
    api<DataOrder>("/data/airtime/orders", {
      method: "POST",
      body: { network_id: networkId, phone, amount, ...(maxPrice ? { max_price: maxPrice } : {}) },
      headers: { "Idempotency-Key": idempotencyKey },
    }),
}

/**
 * The number in the form the server stores (0XXXXXXXXXX), or null if it isn't
 * a Nigerian mobile number yet. Mirrors the backend's PhoneNormalizer, and also
 * accepts the leading 0 left off (803…), since +234 is shown in front of the input.
 */
export function normalizeNgPhone(input: string): string | null {
  let digits = input.replace(/\D/g, "")
  if (digits.startsWith("234")) digits = "0" + digits.slice(3)
  else if (/^[789]\d{9}$/.test(digits)) digits = "0" + digits
  return /^0[789]\d{9}$/.test(digits) ? digits : null
}

/** The network whose prefixes match what has been typed so far (needs 4 digits). */
export function detectNetwork(input: string, networks: DataNetwork[]): DataNetwork | null {
  let digits = input.replace(/\D/g, "")
  if (digits.startsWith("234")) digits = "0" + digits.slice(3)
  else if (/^[789]/.test(digits)) digits = "0" + digits
  if (digits.length < 4) return null
  const prefix = digits.slice(0, 4)
  return networks.find((n) => n.prefixes.includes(prefix)) ?? null
}

/** "500 MB", "1.5 GB", or null. */
export function formatSize(mb: number | null | undefined): string | null {
  if (!mb) return null
  if (mb < 1024) return `${mb} MB`
  const gb = mb / 1024
  return `${Number.isInteger(gb) ? gb : gb.toFixed(gb < 10 ? 2 : 1).replace(/\.?0+$/, "")} GB`
}

/** "1 day", "30 days", or null. */
export function formatValidity(days: number | null | undefined): string | null {
  if (!days) return null
  return `${days} day${days === 1 ? "" : "s"}`
}

/** "0803 123 4567" */
export function formatNgPhone(phone: string | null | undefined): string {
  if (!phone) return ""
  return /^0\d{10}$/.test(phone) ? `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}` : phone
}
