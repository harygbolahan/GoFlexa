import { api } from "@/lib/api/client"
import type { Order } from "@/lib/api/orders"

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

/** Order views only for now: the accounts shop page is still a mock. */
export const accountsApi = {
  show: (uuid: string) => api<AccountOrder>(`/accounts/orders/${uuid}`),

  /** Reports a faulty account while the warranty lasts; staff replace or refund it. */
  report: (uuid: string, credentialId: number, reason: string) =>
    api<ReplacementClaim>(`/accounts/orders/${uuid}/credentials/${credentialId}/report`, {
      method: "POST",
      body: { reason },
    }),
}
