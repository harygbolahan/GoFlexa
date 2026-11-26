import { api, apiPage } from "@/lib/api/client"
import type { Order } from "@/lib/api/orders"
import type { ApiMoney } from "@/lib/api/wallet"

export type CredentialStatus = "delivered" | "reported" | "replaced" | "refunded"

export type ClaimStatus = "open" | "supplier_pending" | "replaced" | "refunded" | "rejected"

/** The latest report on an account and our team's answer. */
export interface CredentialClaim {
  status: ClaimStatus
  /** Our team's message, once the report is settled. */
  message: string | null
  reported_at: string
  resolved_at: string | null
}

/** One delivered account. `raw` and `fields` only while it's usable (delivered or reported). */
export interface AccountCredential {
  id: number
  position: number
  status: CredentialStatus
  /** The credential that replaced this one, if any. */
  replaced_by: number | null
  /** Delivered, and the order is still under warranty. */
  can_report: boolean
  /** Null when it was never reported. */
  claim?: CredentialClaim | null
  raw?: string
  fields?: { label: string; value: string }[]
}

/** An accounts (logs) order. `details` only on the single-order view. */
export interface AccountOrder extends Order {
  details?: {
    listing: string | null
    /** The supplier's description of the accounts, with line breaks; null when there is none. */
    description?: string | null
    quantity: number
    delivered: number
    warranty_until: string | null
    under_warranty: boolean
    credentials: AccountCredential[]
  }
}

export interface ReplacementClaim {
  id: number
  status: string
  created_at: string
}

/** GET /accounts/categories — a category with how many listings can be bought in it now. */
export interface AccountCategory {
  id: number
  name: string
  slug: string
  icon: string | null
  display_order: number
  listings: number
  /** The admin put it in the popular list; the list is already in that order. */
  popular?: boolean
}

/** A detail the buyer supplies when ordering (e.g. a username to attach the account to). */
export interface ListingField {
  key: string
  label: string
  type: string
  required: boolean
}

/** GET /accounts/listings — one product, with the buyer's USD price per account. */
export interface AccountListing {
  id: number
  server: string
  title: string
  description: string | null
  category_id: number | null
  /** Per account. */
  price: ApiMoney
  /** null = unknown / not limited. */
  stock: number | null
  min_qty: number
  /** Already capped by stock and the admin's per-order limit. */
  max_qty: number
  is_instant: boolean
  required_fields: ListingField[]
  warranty_hours: number | null
}

export type ListingSort = "mixed" | "price_asc" | "price_desc" | "stock" | "newest"

export interface ListingQuery {
  category?: number | null
  q?: string
  sort?: ListingSort
  page?: number
}

export const accountsApi = {
  categories: () => api<AccountCategory[]>("/accounts/categories"),

  listings: ({ category, q, sort, page }: ListingQuery = {}) =>
    apiPage<AccountListing>("/accounts/listings", {
      query: { category: category ?? undefined, q: q || undefined, sort, page, per_page: 24 },
    }),

  /** The listing with the supplier's live price and stock (cached briefly server-side). */
  listing: (id: number) => api<AccountListing>(`/accounts/listings/${id}`),

  /** `maxTotal` is a ceiling on the whole order, not a price: the server still charges its own. */
  buy: (
    listingId: number,
    quantity: number,
    fields: Record<string, string>,
    maxTotal: string | null,
    idempotencyKey: string
  ) =>
    api<AccountOrder>("/accounts/orders", {
      method: "POST",
      body: {
        listing_id: listingId,
        quantity,
        ...(Object.keys(fields).length ? { fields } : {}),
        ...(maxTotal ? { max_price: maxTotal } : {}),
      },
      headers: { "Idempotency-Key": idempotencyKey },
    }),

  show: (uuid: string) => api<AccountOrder>(`/accounts/orders/${uuid}`),

  /** Reports a faulty account while the warranty lasts; staff replace or refund it. */
  report: (uuid: string, credentialId: number, reason: string) =>
    api<ReplacementClaim>(`/accounts/orders/${uuid}/credentials/${credentialId}/report`, {
      method: "POST",
      body: { reason },
    }),
}

/** "24 hours" → "1 day", "72 hours" → "3 days", 0 → "No warranty". */
export function formatWarranty(hours: number | null | undefined): string {
  if (!hours) return "No warranty"
  if (hours % 24 === 0) {
    const days = hours / 24
    return `${days} day${days === 1 ? "" : "s"}`
  }
  return `${hours} hour${hours === 1 ? "" : "s"}`
}

/** An amount like "1.25" as whole cents (prices are rounded to cents server-side). */
export const toCents = (amount: string) => Math.round(Number(amount) * 100)

/** 250 → "2.50" */
export const centsToAmount = (cents: number) => (cents / 100).toFixed(2)
