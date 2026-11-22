import { api, apiPage } from "@/lib/api/client"
import type { ApiMoney } from "@/lib/api/wallet"

export type OrderStatus = "pending" | "active" | "completed" | "cancelled" | "refunded" | "failed" | "needs_review"

export type Vertical = "numbers" | "boosting" | "data" | "esim" | "logs"

/** An order as its owner sees it (backend OrderResource), any vertical. */
export interface Order {
  uuid: string
  vertical: Vertical
  /** The supplier's admin-set label, e.g. "Server 1". */
  server: string
  description: string | null
  status: OrderStatus
  quantity: number
  unit_price: ApiMoney
  total_price: ApiMoney
  refunded: ApiMoney | null
  expires_at: string | null
  refundable_until: string | null
  completed_at: string | null
  cancelled_at: string | null
  refunded_at: string | null
  created_at: string
  /** Only on single-order views. */
  timeline?: { status: OrderStatus; at: string }[]
}

export const VERTICAL_LABEL: Record<Vertical, string> = {
  numbers: "SMS number",
  boosting: "Boost",
  data: "Data",
  esim: "eSIM",
  logs: "Accounts",
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  active: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  refunded: "Refunded",
  failed: "Failed",
  needs_review: "Under review",
}

/** The order number people see and can search for: the last 8 characters of the uuid. */
export const shortOrderId = (uuid: string) => uuid.slice(-8).toUpperCase()

export const ordersApi = {
  /**
   * Newest first. Orders of verticals an admin turned off are left out.
   * `status` takes one status or several; `q` matches the description or an order number.
   */
  list: <T extends Order = Order>(
    opts: {
      vertical?: Vertical
      status?: OrderStatus | OrderStatus[]
      q?: string
      page?: number
      perPage?: number
    } = {}
  ) =>
    apiPage<T>("/orders", {
      query: {
        vertical: opts.vertical,
        status: Array.isArray(opts.status) ? opts.status.join(",") || undefined : opts.status,
        q: opts.q?.trim() || undefined,
        page: opts.page ?? 1,
        per_page: opts.perPage ?? 20,
      },
    }),

  /** Any vertical, with its details and timeline. */
  show: <T extends Order = Order>(uuid: string) => api<T>(`/orders/${uuid}`),
}
