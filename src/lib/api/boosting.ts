import { api, apiPage } from "@/lib/api/client"
import type { Order } from "@/lib/api/orders"
import type { ApiMoney } from "@/lib/api/wallet"

/** GET /boosting/servers — enabled panels under their admin-set label. */
export interface BoostServer {
  id: number
  label: string
}

/** GET /boosting/categories */
export interface BoostCategory {
  name: string
  services: number
}

export type FieldInput = "text" | "number" | "lines" | "date" | "select"

/** One field of a service's order form (from the service type). */
export interface BoostField {
  name: string
  input: FieldInput
  required: boolean
  /** The choices of a "select" field; the value is sent. */
  options?: { value: number; label: string }[]
  /** The field only applies (and is only required) while that field has that value. */
  when?: { field: string; equals: number }
}

/** GET /boosting/services */
export interface BoostService {
  id: number
  server: string
  server_id: number
  name: string
  category: string
  type: string | null
  type_label: string | null
  pricing: "per_1000" | "flat" | "per_post" | null
  /** Per 1,000 (`price_per: "1000"`) or per order (`"order"`). */
  price: ApiMoney
  price_per: "1000" | "order"
  min: number
  max: number
  fields: BoostField[]
  /** Which field is billed: "quantity", "comments", "usernames", or null (flat / subscriptions). */
  quantity_field: string | null
  refill: boolean
  cancel: boolean
}

export interface BoostQuote {
  price: ApiMoney
  expires_at: string
}

/** A boosting order. `details` only on the single-order view. */
export interface BoostOrder extends Order {
  details?: {
    service: string | null
    category: string | null
    type: string | null
    link: string | null
    quantity: number | null
    fields: Record<string, unknown>
    /** The count when delivery started, as the panel reported it. */
    start_count: number | null
    /** How many are still to be delivered. */
    remains: number | null
    panel_status: string | null
    refill: { supported: boolean; available: boolean; last_requested_at: string | null }
    cancel: { supported: boolean; available: boolean; requested_at: string | null }
  }
}

/** Order form values: lists are sent as arrays (one item per line). */
export type BoostFields = Record<string, string | number | string[]>

export const boostingApi = {
  servers: () => api<BoostServer[]>("/boosting/servers"),

  categories: (server: number | null) =>
    api<BoostCategory[]>("/boosting/categories", { query: { server: server ?? undefined } }),

  services: (opts: { server: number | null; category?: string; page?: number }) =>
    apiPage<BoostService>("/boosting/services", {
      query: { server: opts.server ?? undefined, category: opts.category, page: opts.page ?? 1, per_page: 500 },
    }),

  /** The exact charge. `quantity` is the billed quantity; packages ignore it. */
  price: (service: number, quantity: number | null) =>
    api<BoostQuote>(`/boosting/services/${service}/price`, { query: { quantity: quantity ?? undefined } }),

  order: (serviceId: number, fields: BoostFields, maxPrice: string | null, idempotencyKey: string) =>
    api<BoostOrder>("/boosting/orders", {
      method: "POST",
      body: { service_id: serviceId, ...fields, ...(maxPrice ? { max_price: maxPrice } : {}) },
      headers: { "Idempotency-Key": idempotencyKey },
    }),

  show: (uuid: string) => api<BoostOrder>(`/boosting/orders/${uuid}`),

  refill: (uuid: string) => api<BoostOrder>(`/boosting/orders/${uuid}/refill`, { method: "POST" }),

  /** Accepted by the panel; the refund follows once it confirms. */
  cancel: (uuid: string) => api<BoostOrder>(`/boosting/orders/${uuid}/cancel`, { method: "POST" }),
}
