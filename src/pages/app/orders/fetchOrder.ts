import { accountsApi } from "@/lib/api/accounts"
import { boostingApi } from "@/lib/api/boosting"
import { dataApi } from "@/lib/api/data"
import { esimApi } from "@/lib/api/esim"
import { numbersApi } from "@/lib/api/numbers"
import { ordersApi, type Order } from "@/lib/api/orders"

export const isUnsettled = (o: Order) => o.status === "pending" || o.status === "active" || o.status === "needs_review"

/** The full order from its own vertical's endpoint (numbers are re-checked with the supplier there). */
export function fetchFull(o: Pick<Order, "uuid" | "vertical">): Promise<Order> {
  switch (o.vertical) {
    case "numbers":
      return numbersApi.order(o.uuid)
    case "boosting":
      return boostingApi.show(o.uuid)
    case "data":
      return dataApi.show(o.uuid)
    case "esim":
      return esimApi.show(o.uuid)
    case "logs":
      return accountsApi.show(o.uuid)
    default:
      return ordersApi.show(o.uuid)
  }
}
