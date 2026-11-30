import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { useApp } from "@/context/AppContext"
import { useAuth } from "@/context/AuthContext"
import { setWriteObserver } from "@/lib/api/client"
import { loadPublicConfig } from "@/lib/api/config"
import type { Order } from "@/lib/api/orders"
import { walletApi } from "@/lib/api/wallet"
import { mayTrack, startTracking, trackDeposit, trackOrder, trackPageView, trackSignUp } from "@/lib/tracking"

/** POST paths that place an order (every one answers with the order). */
const ORDER_PATH = /^\/(numbers|boosting|data|esim|accounts)\/(airtime\/)?orders$/
/** Deposits credited longer ago than this aren't reported (ad platforms only attribute recent ones). */
const RECENT_MS = 3 * 24 * 60 * 60_000
const FUNDED_KEY = "goflexa.tracked.funded."

function onWrite(method: string, path: string, data: unknown) {
  if (method !== "POST" || !data || typeof data !== "object") return

  if (path === "/auth/register") {
    const uuid = (data as { user?: { uuid?: string } }).user?.uuid
    if (uuid) trackSignUp(uuid)
    return
  }

  if (ORDER_PATH.test(path)) {
    const order = data as Partial<Order>
    if (!order.uuid || !order.total_price) return
    if (order.status === "failed" || order.status === "cancelled" || order.status === "refunded") return
    trackOrder({
      id: order.uuid,
      value: Number(order.total_price.amount),
      currency: order.total_price.currency,
      vertical: String(order.vertical ?? path.split("/")[1]),
    })
  }
}

/**
 * Loads the admin's ad pixels and reports to them: page views on every route
 * change, sign-ups and orders as they happen, and deposits once they're
 * credited (whether the user waited on the wallet page or paid by bank
 * transfer later). Renders nothing.
 */
export function Tracking() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const { wallet } = useApp()

  useEffect(() => {
    setWriteObserver(onWrite)
    loadPublicConfig().then(startTracking, () => startTracking(null))
    return () => setWriteObserver(null)
  }, [])

  useEffect(() => {
    // Let the new page set its title first.
    const timer = setTimeout(trackPageView, 300)
    return () => clearTimeout(timer)
  }, [pathname])

  // A change in the all-time funded total means a deposit was credited.
  const userId = user?.uuid
  const funded = wallet?.total_funded?.amount
  useEffect(() => {
    if (!userId || funded === undefined) return
    const key = FUNDED_KEY + userId
    let seen: string | null = null
    try {
      seen = localStorage.getItem(key)
    } catch {
      /* no storage: check every time */
    }
    if (seen === funded) return

    let live = true
    loadPublicConfig()
      .then((config) => {
        startTracking(config)
        if (!live || !mayTrack()) return
        return walletApi.deposits(1, 10).then(({ data }) => {
          const now = Date.now()
          for (const d of data) {
            const credited = d.credited
            const at = Date.parse(d.updated_at ?? d.created_at)
            if ((d.status === "paid" || d.status === "underpaid") && credited && now - at < RECENT_MS) {
              trackDeposit({ id: d.uuid, value: Number(credited.amount), currency: credited.currency })
            }
          }
          try {
            localStorage.setItem(key, funded)
          } catch {
            /* ignore */
          }
        })
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [userId, funded])

  return null
}
