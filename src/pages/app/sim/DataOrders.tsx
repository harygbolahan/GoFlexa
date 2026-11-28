import { useCallback, useEffect, useEffectEvent, useState } from "react"
import { I_dbd8e5e } from "@/components/icons/gen"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { dataApi, formatNgPhone, formatSize, formatValidity, type DataOrder } from "@/lib/api/data"
import { ordersApi, ORDER_STATUS_LABEL } from "@/lib/api/orders"
import { formatMoney } from "@/lib/api/wallet"
import { usePagedList } from "@/lib/usePagedList"
import { shortDate } from "@/mock/helpers"
import { STATUS_CLASS } from "@/pages/app/boost/BoostOrderDetail"

/** Unfinished orders are re-read this often while they're on screen. */
const POLL_MS = 10_000

export const isUnsettled = (o: DataOrder) =>
  o.status === "pending" || o.status === "active" || o.status === "needs_review"

/** Re-reads an unfinished order until it settles; calls `onChange` with each fresh copy. */
function usePollOrder(order: DataOrder | null, onChange: (fresh: DataOrder) => void) {
  const changed = useEffectEvent(onChange)
  const uuid = order && isUnsettled(order) ? order.uuid : null
  useEffect(() => {
    if (!uuid) return
    const timer = setInterval(() => dataApi.show(uuid).then(changed, () => {}), POLL_MS)
    return () => clearInterval(timer)
  }, [uuid])
}

const HEADLINE: Record<DataOrder["status"], string> = {
  pending: "Sending your data…",
  active: "Sending your data…",
  needs_review: "Waiting for the network",
  completed: "Data sent",
  failed: "Purchase failed",
  refunded: "Refunded",
  cancelled: "Cancelled",
}

/** The headline, with "airtime" in place of "data" for top-ups. */
const headline = (o: DataOrder) =>
  o.details?.kind === "airtime" ? HEADLINE[o.status].replace("data", "airtime").replace("Data", "Airtime") : HEADLINE[o.status]

function explain(o: DataOrder): string {
  const plan =
    o.details?.kind === "airtime"
      ? `₦${(o.details.amount_ngn ?? 0).toLocaleString()} airtime`
      : (o.details?.plan ?? "The bundle")
  const phone = formatNgPhone(o.details?.phone)
  switch (o.status) {
    case "completed":
      return `${plan} was delivered to ${phone}.`
    case "pending":
    case "active":
      return `We're sending ${plan} to ${phone}. This usually takes a few seconds.`
    case "needs_review":
      return `The network hasn't confirmed this purchase yet. We're checking with them. If it doesn't go through, the money comes back to your wallet.`
    case "failed":
    case "refunded":
      return o.refunded
        ? `The network didn't deliver this purchase. ${formatMoney(o.refunded)} was returned to your wallet.`
        : "The network didn't deliver this purchase."
    case "cancelled":
      return "This purchase was cancelled."
  }
}

/**
 * One order's status, polled while it's unfinished. Used after a purchase, from the history and
 * on the order's page. `children` go just above the Close button.
 */
export function DataOrderView({
  order,
  onClose,
  onChange,
  children,
}: {
  order: DataOrder
  /** Shows a Close button; left out where the view is a page of its own. */
  onClose?: () => void
  /** Each fresh copy while polling. */
  onChange?: (order: DataOrder) => void
  children?: React.ReactNode
}) {
  const { refreshWallet } = useApp()
  const [current, setCurrent] = useState(order)
  // A different order opened while this one is mounted.
  if (current.uuid !== order.uuid) setCurrent(order)

  usePollOrder(current, (fresh) => {
    if (fresh.status !== current.status) void refreshWallet()
    setCurrent(fresh)
    onChange?.(fresh)
  })

  const d = current.details
  const rows: [string, string | null][] = [
    ["Network", d?.network ?? null],
    ["Phone", formatNgPhone(d?.phone) || null],
    ["Plan", d?.plan ?? null],
    ["Airtime", d?.kind === "airtime" && d.amount_ngn ? `₦${d.amount_ngn.toLocaleString()}` : null],
    ["Size", formatSize(d?.size_mb)],
    ["Validity", formatValidity(d?.validity_days)],
    ["Paid", formatMoney(current.total_price)],
    ["Refunded", current.refunded ? formatMoney(current.refunded) : null],
    ["Date", shortDate(current.created_at)],
  ]

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex flex-col items-center gap-2 pt-2 text-center">
        {isUnsettled(current) && <Spinner className="size-7 text-primary" />}
        <h3 className="text-xl font-bold text-foreground">{headline(current)}</h3>
        <p className="text-sm text-muted-foreground">{explain(current)}</p>
      </div>
      <div className="flex flex-col divide-y divide-border-light rounded-xl border border-border-light text-sm">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-muted-foreground">{label}</span>
              <span className="text-right font-medium text-foreground">{value}</span>
            </div>
          ))}
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <span className="text-muted-foreground">Status</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CLASS[current.status]}`}>
            {ORDER_STATUS_LABEL[current.status]}
          </span>
        </div>
      </div>
      {d && !d.prefix_matches && (
        <p className="text-xs text-muted-foreground">
          This number's prefix belongs to another network, so it was sent as a ported number.
        </p>
      )}
      {children}
      {onClose && (
        <button type="button" className="appBtn w-full" onClick={onClose}>
          Close
        </button>
      )}
    </div>
  )
}

/** The user's data purchases, newest first. Mounted only while the history is open. */
export function DataHistory({ onOpen, onClose }: { onOpen: (o: DataOrder) => void; onClose: () => void }) {
  const fetchOrders = useCallback(
    (page: number) => ordersApi.list<DataOrder>({ vertical: "data", page, perPage: 20 }),
    []
  )
  const [version, setVersion] = useState(0)
  const list = usePagedList(fetchOrders, version)

  let body: React.ReactNode
  if (list.error) {
    body = (
      <div className="flex flex-col items-center gap-3 py-8 text-center text-sm text-muted-foreground">
        <p>{list.error}</p>
        <button type="button" className="appOutlineBtn" onClick={() => setVersion((v) => v + 1)}>
          Try again
        </button>
      </div>
    )
  } else if (!list.items) {
    body = (
      <div className="flex justify-center py-8 text-primary">
        <Spinner className="size-7" />
      </div>
    )
  } else if (list.items.length === 0) {
    body = <p className="py-8 text-center text-sm text-muted-foreground">No data purchases yet</p>
  } else {
    body = (
      <div className="flex max-h-[55vh] flex-col gap-2 overflow-y-auto">
        {list.items.map((o) => (
          <button
            key={o.uuid}
            type="button"
            onClick={() => onOpen(o)}
            className="flex items-center justify-between gap-3 rounded-xl border border-border-light px-4 py-3 text-left text-sm hover:bg-background"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{o.description ?? "Data bundle"}</p>
              <p className="text-xs text-muted-foreground">{shortDate(o.created_at)}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="font-bold text-foreground">{formatMoney(o.total_price)}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CLASS[o.status]}`}>
                {ORDER_STATUS_LABEL[o.status]}
              </span>
            </div>
          </button>
        ))}
        {list.hasMore && (
          <button
            type="button"
            disabled={list.loadingMore}
            onClick={() => void list.loadMore()}
            className="mx-auto flex items-center gap-1 py-1 text-xs font-medium text-primary disabled:opacity-50"
          >
            {list.loadingMore ? "Loading…" : "Load more"}
            <I_dbd8e5e className="size-4" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 p-6">
      <h3 className="text-xl font-bold text-foreground">Data history</h3>
      {body}
      <button type="button" className="appBtn w-full" onClick={onClose}>
        Close
      </button>
    </div>
  )
}
