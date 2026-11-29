import { api, apiPage } from "@/lib/api/client"

/** Money as the API sends it: a decimal string, never a float. */
export interface ApiMoney {
  amount: string
  currency: string
}

/** GET /wallet */
export interface Wallet {
  balance: ApiMoney
  currency: string
  /** null = no daily limit. */
  daily_limit: ApiMoney | null
  /** Every deposit credited so far. */
  total_funded: ApiMoney
  /** Purchases and upgrades so far, less refunds. */
  total_spent: ApiMoney
  spent_today: ApiMoney
  remaining_today: ApiMoney | null
  updated_at: string | null
}

export type LedgerEntryType =
  | "deposit"
  | "purchase"
  | "refund"
  | "upgrade"
  | "bonus"
  | "referral"
  | "adjustment"
  | "opening_balance"
  | "fee"

/** GET /wallet/transactions — one movement of money. `amount` is signed. */
export interface LedgerEntry {
  id: number
  reference: string
  type: LedgerEntryType
  amount: ApiMoney
  balance_after: ApiMoney
  description: string | null
  vertical: string | null
  original_amount: ApiMoney | null
  created_at: string
}

export type DepositStatus = "pending" | "paid" | "underpaid" | "failed" | "expired" | "needs_review"
export type Gateway = "cryptomus" | "bachs" | "pocketfi" | "paymentpoint"

/** GET /funding/deposits */
export interface Deposit {
  uuid: string
  gateway: Gateway
  status: DepositStatus
  requested: ApiMoney
  paid: ApiMoney | null
  credited: ApiMoney | null
  fee: ApiMoney | null
  /** Only while the deposit is still open. */
  checkout_url: string | null
  address: string | null
  network: string | null
  expires_at: string | null
  created_at: string
  updated_at: string | null
}

/** GET /funding/methods — only gateways an admin has turned on. */
export interface FundingMethod {
  gateway: Gateway
  label: string
  currencies: string[]
  min_usd: ApiMoney
  max_usd: ApiMoney
  fee: { type: "percent" | "flat"; value: string }
  /** Cryptomus: the coins the admin allows (empty = all). */
  coins?: { currency: string; network: string }[]
  /** Bachs: checkout corridors (empty = Bachs chooses). */
  payment_methods?: string[]
}

/** GET /funding/quote — what the user pays in `pay.currency` to get `receive` USD, fee included. */
export interface DepositQuote {
  /** What lands in the wallet. */
  receive: ApiMoney
  /** The deposit fee, already inside `total_usd` and `pay`. */
  fee: ApiMoney
  /** receive + fee, in USD. */
  total_usd: ApiMoney
  /** What the user is charged, in the chosen currency. */
  pay: ApiMoney
}

export interface CreateDepositInput {
  gateway: Gateway
  /** USD the wallet should get (up to 2 decimals). The price in `currency` is quoted with the fee on top. */
  usd_amount: string
  currency: string
  coin?: string
  network?: string
}

export const walletApi = {
  wallet: () => api<Wallet>("/wallet"),

  transactions: (page = 1, perPage = 10) =>
    apiPage<LedgerEntry>("/wallet/transactions", { query: { page, per_page: perPage } }),

  deposits: (page = 1, perPage = 10) =>
    apiPage<Deposit>("/funding/deposits", { query: { page, per_page: perPage } }),

  /** A pending deposit is re-checked with the provider (at most once a minute). */
  deposit: (uuid: string) => api<Deposit>(`/funding/deposits/${uuid}`),

  methods: () => api<FundingMethod[]>("/funding/methods"),

  quote: (gateway: Gateway, amount: string, currency: string, signal?: AbortSignal) =>
    api<DepositQuote>("/funding/quote", { query: { gateway, amount, currency }, signal }),

  createDeposit: (input: CreateDepositInput) =>
    api<Deposit>("/funding/deposits", { method: "POST", body: input }),
}

/** Parses an API amount for display/comparison only (never for sums sent back). */
export const toNumber = (m: ApiMoney | null | undefined) => (m ? Number(m.amount) : 0)

export const formatMoney = (m: ApiMoney | null | undefined) => {
  if (!m) return "—"
  const n = Number(m.amount)
  const sign = n < 0 ? "-" : ""
  // The API already rounds to the admin's display decimals; keep all it sends.
  const abs = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 })
  return m.currency === "USD" ? `${sign}$${abs}` : `${sign}${abs} ${m.currency}`
}
