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

/** One-time code (a few minutes) or a long-term rental (days). */
export type NumberType = "verification" | "rental"

/** GET /numbers/catalog — one service, with the signed-in buyer's price. */
export interface CatalogItem {
  service: string
  name: string
  type: NumberType
  country: string | null
  country_name: string | null
  /** Two-letter ISO code for the flag. */
  iso: string | null
  /** The admin put this service first. */
  popular: boolean
  operator: string | null
  /** null when the supplier only prices at purchase: ask /numbers/price. Always null for rentals. */
  price: ApiMoney | null
  /** Rentals only: each length on offer, with its price for the whole period. */
  rentals: { days: number; price: ApiMoney | null }[] | null
  in_stock: boolean
}

export interface NumberChoice {
  server: number
  service: string
  country?: string | null
  operator?: string | null
  /** Defaults to a one-time code. */
  type?: NumberType
  /** Rentals only. */
  rental_days?: number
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

/** The newest paid renewal of a rental. */
export interface RentalRenewal {
  uuid: string
  /** active = paid, waiting for the current term to end; completed = renewed; refunded = not renewed. */
  status: Order["status"]
  total: ApiMoney
}

/** A numbers order. `details` only on the single-order view. */
export interface NumberOrder extends Order {
  details?: {
    type: NumberType
    service: string | null
    country: string | null
    operator: string | null
    phone_number: string | null
    rental_days?: number | null
    messages: NumberMessage[]
    /** Before this, a cancel is refused (TOO_EARLY). Verification only. */
    cancellable_from: string | null
    /** This order renews that rental (it has no messages of its own). */
    renewal_of?: string
    /** Rentals: the newest renewal, if any. */
    renewal?: RentalRenewal | null
    /** Rentals: whether "Renew" can be offered now. */
    renewable?: boolean
    /** Rentals: what one more term costs this user now. */
    renewal_price?: ApiMoney | null
  }
}

/** Services fetched per request: small enough to answer fast on big catalogues. */
export const CATALOG_PAGE_SIZE = 100

export const numbersApi = {
  servers: () => api<NumberServer[]>("/numbers/servers"),

  /** One page of a server's services; `q` searches by name on the server. */
  catalog: (server: number, country: string | null, page = 1, q = "", type: NumberType = "verification") =>
    apiPage<CatalogItem>("/numbers/catalog", {
      query: { server, country: country ?? undefined, q: q.trim() || undefined, type, page, per_page: CATALOG_PAGE_SIZE },
    }),

  price: (choice: NumberChoice) =>
    api<NumberQuote>("/numbers/price", { query: { ...choice, type: choice.type ?? "verification" } }),

  /**
   * Takes the money and returns the number. `maxPrice` stops a purchase whose
   * price rose since the quote (409 PRICE_CHANGED); the idempotency key
   * makes a retried tap return the same order instead of buying twice.
   */
  buy: (choice: NumberChoice, maxPrice: string | null, idempotencyKey: string) =>
    api<NumberOrder>("/numbers/orders", {
      method: "POST",
      body: { ...choice, type: choice.type ?? "verification", ...(maxPrice ? { max_price: maxPrice } : {}) },
      headers: { "Idempotency-Key": idempotencyKey },
    }),

  /**
   * Pays now for one more term of an active rental; returns the renewal
   * order. The supplier extends the number when the current term ends, or
   * the renewal is refunded.
   */
  renew: (uuid: string, maxPrice: string | null, idempotencyKey: string) =>
    api<NumberOrder>(`/numbers/orders/${uuid}/renew`, {
      method: "POST",
      body: maxPrice ? { max_price: maxPrice } : {},
      headers: { "Idempotency-Key": idempotencyKey },
    }),

  /** An active order is re-checked with the supplier first (at most every numbers.poll_seconds). */
  order: (uuid: string) => api<NumberOrder>(`/numbers/orders/${uuid}`),

  cancel: (uuid: string) => api<NumberOrder>(`/numbers/orders/${uuid}/cancel`, { method: "POST" }),

  /** Tells the supplier the user is done with a number that got its code. */
  finish: (uuid: string) => api<NumberOrder>(`/numbers/orders/${uuid}/finish`, { method: "POST" }),

  /**
   * The user's number orders, newest first (no details). With a `type`, only
   * one-time numbers or only rentals (without renewals). `status` is a comma list.
   */
  orders: (type: NumberType | null, { page = 1, perPage = 20, status }: { page?: number; perPage?: number; status?: string } = {}) =>
    apiPage<NumberOrder>("/orders", {
      query: { vertical: "numbers", number_type: type ?? undefined, status, page, per_page: perPage },
    }),
}

/** Catalog entries can repeat a service per country/operator; this keys one entry. */
export const catalogKey = (i: CatalogItem) => [i.service, i.country ?? "", i.operator ?? ""].join("|")
