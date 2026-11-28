import { useEffect, useEffectEvent, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "react-toastify"
import { I_506a6de } from "@/components/icons/gen"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import type { AccountOrder } from "@/lib/api/accounts"
import type { BoostOrder } from "@/lib/api/boosting"
import { errorMessage } from "@/lib/api/client"
import type { DataOrder } from "@/lib/api/data"
import type { EsimOrder } from "@/lib/api/esim"
import type { NumberOrder } from "@/lib/api/numbers"
import { ORDER_STATUS_LABEL, ordersApi, shortOrderId, VERTICAL_LABEL, type Order } from "@/lib/api/orders"
import type { SupportIntent } from "@/lib/api/support"
import { BoostOrderDetail, STATUS_CLASS } from "@/pages/app/boost/BoostOrderDetail"
import { AccountOrderDetail } from "@/pages/app/orders/AccountOrderDetail"
import { EsimOrderDetail } from "@/pages/app/orders/EsimOrderDetail"
import { fetchFull, isUnsettled } from "@/pages/app/orders/fetchOrder"
import { DataOrderView } from "@/pages/app/sim/DataOrders"
import { NumberOrderCard } from "@/pages/app/sms/NumberOrderCard"

/** An order still in progress is re-read this often while its page is open. */
const POLL_MS = 10_000

const formatDate = (iso: string) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })

function OrderFooter({ order }: { order: Order }) {
  const navigate = useNavigate()
  const id = shortOrderId(order.uuid)
  const what = order.description ?? VERTICAL_LABEL[order.vertical] ?? order.vertical
  const report = () =>
    navigate("/account/support", {
      state: {
        newTicket: {
          category: "order",
          subject: `Order #${id} – ${what}`.slice(0, 150),
          order: order.uuid,
          orderLabel: `#${id} · ${what}`,
        },
      } satisfies SupportIntent,
    })
  return (
    <div className="flex flex-col gap-3">
      {order.timeline && order.timeline.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold text-foreground">Timeline</p>
          <ol className="flex flex-col gap-1.5 border-l border-border-light pl-3">
            {order.timeline.map((t, i) => (
              <li key={i} className="flex items-center justify-between gap-3 text-xs">
                <span className="text-foreground">{ORDER_STATUS_LABEL[t.status]}</span>
                <span className="text-muted-foreground">{formatDate(t.at)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          Order #{id} · {order.server}
          <button
            type="button"
            className="font-medium text-primary"
            onClick={() => {
              void navigator.clipboard?.writeText(id)
              toast.success("Order number copied")
            }}
          >
            Copy
          </button>
        </span>
        <button type="button" className="shrink-0 font-medium text-destructive" onClick={report}>
          Report issue
        </button>
      </div>
    </div>
  )
}

/** /my-purchase/<uuid> — one order on a page of its own. */
export function OrderPage() {
  const { uuid = "" } = useParams()
  return <OrderScreen key={uuid} uuid={uuid} />
}

function OrderScreen({ uuid }: { uuid: string }) {
  const navigate = useNavigate()
  const { refreshWallet } = useApp()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState<string>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    ordersApi
      .show(uuid)
      .then(fetchFull)
      .then(
        (full) => live && setOrder(full),
        (err) => live && setError(errorMessage(err))
      )
    return () => {
      live = false
    }
  }, [uuid, attempt])

  const update = (fresh: Order) => {
    if (fresh.uuid !== uuid) return
    if (order && order.status !== fresh.status) void refreshWallet()
    setOrder(fresh)
  }
  const onPolled = useEffectEvent(update)

  // Refreshed until it settles (data orders poll themselves).
  const pollKey = order && isUnsettled(order) && order.vertical !== "data" ? order.vertical : null
  useEffect(() => {
    if (!pollKey) return
    const timer = setInterval(() => fetchFull({ vertical: pollKey, uuid }).then(onPolled, () => {}), POLL_MS)
    return () => clearInterval(timer)
  }, [pollKey, uuid])

  // Back to wherever they came from; to the list when this page was opened directly.
  const back = () => ((window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate("/my-purchase"))

  let content: React.ReactNode
  if (!order) {
    content = error ? (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
        <p>{error}</p>
        <div className="flex gap-2">
          <button
            type="button"
            className="appOutlineBtn"
            onClick={() => {
              setError(undefined)
              setAttempt((a) => a + 1)
            }}
          >
            Try again
          </button>
          <button type="button" className="appOutlineBtn" onClick={() => navigate("/my-purchase")}>
            All orders
          </button>
        </div>
      </div>
    ) : (
      <div className="flex min-h-[40vh] items-center justify-center text-primary">
        <Spinner className="size-8" />
      </div>
    )
  } else if (order.vertical === "logs") {
    content = (
      <AccountOrderDetail order={order as AccountOrder} onChange={update}>
        <OrderFooter order={order} />
      </AccountOrderDetail>
    )
  } else {
    let detail: React.ReactNode = null
    switch (order.vertical) {
      case "numbers":
        detail = <NumberOrderCard order={order as NumberOrder} onChange={update} />
        break
      case "boosting":
        detail = <BoostOrderDetail order={order as BoostOrder} onChange={update} />
        break
      case "data":
        detail = <DataOrderView order={order as DataOrder} onChange={update} />
        break
      case "esim":
        detail = <EsimOrderDetail order={order as EsimOrder} />
        break
    }
    content = (
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        {/* The number card draws its own border. */}
        {order.vertical === "numbers" ? (
          detail
        ) : (
          detail && <div className="rounded-2xl border border-card-border bg-background">{detail}</div>
        )}
        <div className="rounded-2xl border border-card-border bg-background p-4">
          <OrderFooter order={order} />
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="layout xl:max-w-5xl">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="-ml-2 flex shrink-0 items-center justify-center p-2 text-foreground transition-opacity hover:opacity-80 dark:text-white"
            aria-label="Go back"
            onClick={back}
          >
            <I_506a6de className="size-5 sm:size-6 md:h-7 md:w-7" />
          </button>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h1 className="font-satoshi text-sm leading-normal font-bold text-foreground md:text-2xl dark:text-white">
              {order ? `Order #${shortOrderId(order.uuid)}` : "Order"}
            </h1>
            {order && (
              <p className="truncate font-satoshi text-xs text-muted-foreground md:text-sm">
                {order.description ?? VERTICAL_LABEL[order.vertical]}
              </p>
            )}
          </div>
          {order?.vertical === "logs" && (
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${STATUS_CLASS[order.status]}`}>
              {ORDER_STATUS_LABEL[order.status]}
            </span>
          )}
        </div>
        <div className="mt-4">{content}</div>
      </div>
    </div>
  )
}
