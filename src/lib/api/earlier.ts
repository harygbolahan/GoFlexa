import { api, apiPage } from "@/lib/api/client"

/**
 * Earlier history: funding, number, boosting and data (and airtime) records
 * brought over with the customer's account from before. Read-only, amounts in
 * naira.
 */
export type EarlierKind = "funding" | "number" | "boosting" | "data"

export interface EarlierRecord {
  id: number
  kind: EarlierKind
  title: string
  amount: { amount: string; currency: string }
  status:
    | "completed"
    | "refunded"
    | "cancelled"
    | "expired"
    | "partial"
    | "processing"
    | "pending"
    | "failed"
    | string
  details: {
    from?: string
    phone_number?: string
    sms_code?: string
    service?: string
    country?: string
    type?: "rental" | "verification" | string
    category?: string
    link?: string
    quantity?: number
    start_count?: number
    remains?: number
    network?: string
    plan?: string
  }
  occurred_at: string | null
}

export const earlierApi = {
  summary: () => api<Record<EarlierKind, number>>("/earlier-history/summary"),
  list: (kind: EarlierKind, page = 1, perPage = 10) =>
    apiPage<EarlierRecord>("/earlier-history", {
      query: { kind, page, per_page: perPage },
    }),
}
