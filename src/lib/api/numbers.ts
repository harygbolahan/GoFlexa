import { api, apiPage } from "@/lib/api/client"
import type { Order } from "@/lib/api/orders"
import type { ApiMoney } from "@/lib/api/wallet"

/** GET /numbers/servers — one per enabled supplier, under its admin-set label. */
export interface NumberServer {
  id: number
  label: string
  /** Short text for the server card, set by the admin. */
  description: string | null
  /** Accent colour of the card (a name from SERVER_COLORS), or null for the brand colour. */
  color: string | null
  supports: { verification: boolean; rental: boolean }
  /** Empty for servers with no country choice (US-only suppliers). */
  /** Popular countries come first; `iso` is the two-letter code for the flag (null when unknown). */
  countries: { code: string; name: string; iso: string | null; popular: boolean }[]
}

/** GET /numbers/catalog — one service, with the signed-in buyer's price. */
export interface CatalogItem {
  service: string
  name: string
  type: "verification" | "rental"
  country: string | null
  country_name: string | null
  /** Two-letter ISO code for the flag. */
  iso: string | null
  /** The admin put this service first. */
  popular: boolean
  operator: string | null
  /** null when the supplier only prices at purchase: ask /numbers/price. */
  price: ApiMoney | null
  rentals: { days: number; price: ApiMoney | null }[] | null
  in_stock: boolean
}

export interface NumberChoice {
  server: number
  service: string
  country?: string | null
  operator?: string | null
}

/** GET /numbers/price */
export interface NumberQuote {
  price: ApiMoney
  expires_at: string
  in_stock: boolean
}

export type { OrderStatus } from "@/lib/api/orders"

export interface NumberMessage {
  code: string | null
  text: string | null
  received_at: string
}

/** A numbers order. `details` only on the single-order view. */
export interface NumberOrder extends Order {
  details?: {
    type: "verification" | "rental"
    service: string | null
    country: string | null
    operator: string | null
    phone_number: string | null
    messages: NumberMessage[]
    /** Before this, a cancel is refused (TOO_EARLY). */
    cancellable_from: string | null
  }
}

/** Services fetched per request: small enough to answer fast on big catalogues. */
export const CATALOG_PAGE_SIZE = 100

export const numbersApi = {
  servers: () => api<NumberServer[]>("/numbers/servers"),

  /** One page of a server's services; `q` searches by name on the server. */
  catalog: (server: number, country: string | null, page = 1, q = "") =>
    apiPage<CatalogItem>("/numbers/catalog", {
      query: { server, country: country ?? undefined, q: q.trim() || undefined, type: "verification", page, per_page: CATALOG_PAGE_SIZE },
    }),

  price: (choice: NumberChoice) =>
    api<NumberQuote>("/numbers/price", { query: { ...choice, type: "verification" } }),

  /**
   * Takes the money and returns the number. `maxPrice` stops a purchase whose
   * price rose since the quote (409 PRICE_CHANGED); the idempotency key
   * makes a retried tap return the same order instead of buying twice.
   */
  buy: (choice: NumberChoice, maxPrice: string | null, idempotencyKey: string) =>
    api<NumberOrder>("/numbers/orders", {
      method: "POST",
      body: { ...choice, type: "verification", ...(maxPrice ? { max_price: maxPrice } : {}) },
      headers: { "Idempotency-Key": idempotencyKey },
    }),

  /** An active order is re-checked with the supplier first (at most every numbers.poll_seconds). */
  order: (uuid: string) => api<NumberOrder>(`/numbers/orders/${uuid}`),

  cancel: (uuid: string) => api<NumberOrder>(`/numbers/orders/${uuid}/cancel`, { method: "POST" }),

  /** Tells the supplier the user is done with a number that got its code. */
  finish: (uuid: string) => api<NumberOrder>(`/numbers/orders/${uuid}/finish`, { method: "POST" }),

  /** The user's number orders, newest first (no details). */
  orders: (page = 1, perPage = 20) =>
    apiPage<NumberOrder>("/orders", { query: { vertical: "numbers", page, per_page: perPage } }),
}

/** Catalog entries can repeat a service per country/operator; this keys one entry. */
export const catalogKey = (i: CatalogItem) => [i.service, i.country ?? "", i.operator ?? ""].join("|")
