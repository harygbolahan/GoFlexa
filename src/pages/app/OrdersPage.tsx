import { useCallback, useEffect, useEffectEvent, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import { I_506a6de, I_62b828b, I_dbd8e5e } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { BoostIcon, EsimIcon, MarketplaceIcon, SimIcon, SmsIcon } from "@/components/app/navIcons"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { accountsApi, type AccountOrder } from "@/lib/api/accounts"
import { boostingApi, type BoostOrder } from "@/lib/api/boosting"
import { errorMessage } from "@/lib/api/client"
import { usePublicConfig } from "@/lib/api/config"
import { dataApi, type DataOrder } from "@/lib/api/data"
import { esimApi, type EsimOrder } from "@/lib/api/esim"
import type { NumberOrder } from "@/lib/api/numbers"
import { numbersApi } from "@/lib/api/numbers"
import {
  ORDER_STATUS_LABEL,
  ordersApi,
  shortOrderId,
  VERTICAL_LABEL,
  type Order,
  type OrderStatus,
  type Vertical,
} from "@/lib/api/orders"
import type { SupportIntent } from "@/lib/api/support"
import { formatMoney } from "@/lib/api/wallet"
import { usePagedList } from "@/lib/usePagedList"
import { BoostOrderDetail, STATUS_CLASS } from "@/pages/app/boost/BoostOrderDetail"
import { AccountOrderDetail } from "@/pages/app/orders/AccountOrderDetail"
import { EsimOrderDetail } from "@/pages/app/orders/EsimOrderDetail"
import { DataOrderView } from "@/pages/app/sim/DataOrders"
import { NumberOrderCard, statusOf } from "@/pages/app/sms/NumberOrderCard"

const TABS: { id: string; label: string; statuses?: OrderStatus[] }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "In progress", statuses: ["pending", "active", "needs_review"] },
  { id: "completed", label: "Completed", statuses: ["completed"] },
  { id: "closed", label: "Failed & refunded", statuses: ["failed", "refunded", "cancelled"] },
]

const VERTICALS: { id: Vertical; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "logs", Icon: MarketplaceIcon },
  { id: "numbers", Icon: SmsIcon },
  { id: "boosting", Icon: BoostIcon },
  { id: "data", Icon: SimIcon },
  { id: "esim", Icon: EsimIcon },
]
const ICON = Object.fromEntries(VERTICALS.map((v) => [v.id, v.Icon])) as Record<Vertical, React.ComponentType<{ className?: string }>>

/** Orders still in progress are re-read this often while on screen. */
const LIST_POLL_MS = 15_000
const DETAIL_POLL_MS = 10_000
const SEARCH_DELAY_MS = 400

const isUnsettled = (o: Order) => o.status === "pending" || o.status === "active" || o.status === "needs_review"

/** The full order from its own vertical's endpoint (numbers are re-checked with the supplier there). */
function fetchFull(o: Order): Promise<Order> {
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
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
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

export function OrdersPage() {
  const navigate = useNavigate()
  const { refreshWallet } = useApp()
  const config = usePublicConfig()
  const [tab, setTab] = useState(TABS[0].id)
  const [vertical, setVertical] = useState<Vertical | null>(null)
  const [query, setQuery] = useState("")
  const [search, setSearch] = useState("")
  const [version, setVersion] = useState(0)
  const [selected, setSelected] = useState<Order | null>(null)
  const [opening, setOpening] = useState<string | null>(null)
  const [params, setParams] = useSearchParams()
  const linked = params.get("order")

  // /my-purchase?order=<uuid> (e.g. from a support ticket) opens that order.
  useEffect(() => {
    if (!linked) return
    let live = true
    ordersApi
      .show(linked)
      .then(fetchFull)
      .then(
        (full) => live && setSelected(full),
        (err) => live && toast.error(errorMessage(err))
      )
      .finally(() => live && setParams((p) => (p.delete("order"), p), { replace: true }))
    return () => {
      live = false
    }
  }, [linked, setParams])

  // Search once typing pauses.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  const enabled = VERTICALS.filter((v) => config?.features?.[v.id] !== false)
  const fetchOrders = useCallback(
    (page: number) =>
      ordersApi.list({
        vertical: vertical ?? undefined,
        status: TABS.find((t) => t.id === tab)?.statuses,
        q: search,
        page,
        perPage: 20,
      }),
    [vertical, tab, search]
  )
  const list = usePagedList(fetchOrders, version)

  const update = (fresh: Order) => {
    const before = list.items?.find((o) => o.uuid === fresh.uuid)
    list.setItems((items) => items?.map((o) => (o.uuid === fresh.uuid ? { ...o, ...fresh } : o)) ?? items)
    setSelected((s) => (s?.uuid === fresh.uuid ? fresh : s))
    if (before && before.status !== fresh.status) void refreshWallet()
  }
  const onPolled = useEffectEvent(update)

  // Orders still in progress on screen, refreshed while the page is open.
  const openKey = (list.items ?? [])
    .filter(isUnsettled)
    .map((o) => `${o.vertical}:${o.uuid}`)
    .join(",")
  useEffect(() => {
    if (!openKey) return
    const refresh = () => {
      for (const key of openKey.split(",")) {
        const [v, uuid] = key.split(":")
        fetchFull({ vertical: v, uuid } as Order).then(onPolled, () => {})
      }
    }
    const timer = setInterval(refresh, LIST_POLL_MS)
    return () => clearInterval(timer)
  }, [openKey])

  // The open order, refreshed until it settles (data orders poll themselves).
  const selectedKey = selected && isUnsettled(selected) && selected.vertical !== "data" ? `${selected.vertical}:${selected.uuid}` : null
  useEffect(() => {
    if (!selectedKey) return
    const [v, uuid] = selectedKey.split(":")
    const timer = setInterval(() => fetchFull({ vertical: v, uuid } as Order).then(onPolled, () => {}), DETAIL_POLL_MS)
    return () => clearInterval(timer)
  }, [selectedKey])

  const openOrder = async (o: Order) => {
    setOpening(o.uuid)
    try {
      setSelected(await fetchFull(o))
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setOpening(null)
    }
  }

  const close = () => setSelected(null)

  let detail: React.ReactNode = null
  if (selected) {
    const footer = <OrderFooter order={selected} />
    switch (selected.vertical) {
      case "numbers":
        detail = (
          <div className="flex flex-col gap-4 p-4">
            <NumberOrderCard order={selected as NumberOrder} onChange={update} />
            {footer}
            <button type="button" className="appBtn w-full" onClick={close}>
              Close
            </button>
          </div>
        )
        break
      case "boosting":
        detail = (
          <div className="flex flex-col">
            <BoostOrderDetail order={selected as BoostOrder} onChange={update} />
            <div className="flex flex-col gap-4 px-5 pb-5">
              {footer}
              <button type="button" className="appBtn w-full" onClick={close}>
                Close
              </button>
            </div>
          </div>
        )
        break
      case "data":
        detail = (
          <DataOrderView order={selected as DataOrder} onClose={close} onChange={update}>
            {footer}
          </DataOrderView>
        )
        break
      case "esim":
      case "logs":
        detail = (
          <div className="flex flex-col">
            {selected.vertical === "esim" ? (
              <EsimOrderDetail order={selected as EsimOrder} />
            ) : (
              <AccountOrderDetail order={selected as AccountOrder} onChange={update} />
            )}
            <div className="flex flex-col gap-4 px-5 pb-5">
              {footer}
              <button type="button" className="appBtn w-full" onClick={close}>
                Close
              </button>
            </div>
          </div>
        )
        break
    }
  }

  const filtered = tab !== "all" || vertical !== null || search !== ""

  let content: React.ReactNode
  if (list.error) {
    content = (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
        <p>{list.error}</p>
        <button type="button" className="appOutlineBtn" onClick={() => setVersion((v) => v + 1)}>
          Try again
        </button>
      </div>
    )
  } else if (!list.items) {
    content = (
      <div className="flex min-h-[40vh] items-center justify-center text-primary">
        <Spinner className="size-8" />
      </div>
    )
  } else if (list.items.length === 0) {
    content = (
      <div className="flex min-h-[48vh] w-full flex-col items-center justify-center rounded-2xl bg-background">
        <img alt="" width="120" height="120" className="size-[84px] md:size-28" src="/assets/account/orders.png" />
        <h3 className="subTitle pt-5">{filtered ? "No matching orders" : "No orders yet"}</h3>
        <p className="pt-1 text-center text-muted-foreground">
          {filtered ? "Try another filter or search." : "Everything you buy shows here."}
        </p>
      </div>
    )
  } else {
    content = (
      <>
        {list.items.map((o) => {
          const Icon = ICON[o.vertical] ?? MarketplaceIcon
          return (
            <button
              key={o.uuid}
              type="button"
              disabled={opening !== null}
              onClick={() => void openOrder(o)}
              className="flex w-full items-center justify-between gap-3 rounded-[22px] border border-card-border bg-gray20/50 p-2.5 text-left outline-none hover:bg-gray20 focus-visible:ring-2 focus-visible:ring-primary md:p-4"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-destructive-surface text-primary md:size-14">
                  {opening === o.uuid ? <Spinner className="size-5" /> : <Icon className="size-5 md:size-6" />}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 className="truncate text-sm font-medium text-foreground md:text-base">
                    {o.description ?? VERTICAL_LABEL[o.vertical]}
                  </h3>
                  <span className="truncate text-xs text-foreground">
                    <span className="font-medium">{VERTICAL_LABEL[o.vertical] ?? o.vertical}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      · {o.server}
                      {o.quantity > 1 ? ` · Qty ${o.quantity}` : ""}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(o.created_at)} · #{shortOrderId(o.uuid)}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="text-[15px] font-medium whitespace-nowrap text-foreground md:text-[17px]">
                  {formatMoney(o.total_price)}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CLASS[o.status]}`}>
                  {o.vertical === "numbers" ? statusOf(o as NumberOrder).label : ORDER_STATUS_LABEL[o.status]}
                </span>
                {o.refunded && <span className="text-[11px] text-info">{formatMoney(o.refunded)} refunded</span>}
              </div>
            </button>
          )
        })}
        {list.hasMore && (
          <button
            type="button"
            disabled={list.loadingMore}
            onClick={() => void list.loadMore()}
            className="mx-auto flex items-center gap-1 text-xs font-medium text-primary disabled:opacity-50"
          >
            {list.loadingMore ? "Loading…" : "Load more"}
            <I_dbd8e5e className="size-4" />
          </button>
        )}
      </>
    )
  }

  return (
    <div>
      <div className="layout xl:max-w-5xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex w-full max-w-[676px] items-center gap-2">
            <button
              className="-ml-2 flex shrink-0 items-center justify-center p-2 text-foreground transition-opacity hover:opacity-80 md:hidden dark:text-white"
              aria-label="Go back"
              onClick={() => navigate(-1)}
            >
              <I_506a6de className="size-5 sm:size-6 md:h-7 md:w-7" />
            </button>
            <div className="flex flex-1 flex-col items-start justify-center gap-0.5">
              <h1 className="font-satoshi text-sm leading-normal font-bold text-foreground md:text-[28px] dark:text-white">
                My Orders
              </h1>
              <p className="font-satoshi text-xs leading-normal font-normal text-muted-foreground md:text-base md:leading-[1.5rem] dark:text-muted-foreground">
                Everything you've bought
              </p>
            </div>
          </div>
          <div className="flex w-full items-center gap-2 md:w-[295px]">
            <div className="flex flex-1 items-center gap-2 rounded-full border-border bg-gray20 px-3 py-3.5 shadow-[0px_4px_2px_rgba(0,0,0,0.05)] md:border md:shadow-none">
              <I_62b828b className="h-5 w-5 text-secondary-foreground" />
              <input
                type="search"
                aria-label="Search orders"
                placeholder="Search or order number"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-zinc"
              />
            </div>
          </div>
        </div>
        <div className="mt-2 w-full rounded-2xl bg-background py-2 md:mt-4 md:p-6">
          {enabled.length > 1 && (
            <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto md:px-6">
              {[null, ...enabled.map((v) => v.id)].map((v) => (
                <button
                  key={v ?? "all"}
                  type="button"
                  onClick={() => setVertical(v)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    vertical === v
                      ? "border-primary bg-destructive-surface text-primary"
                      : "border-border-light text-foreground hover:border-primary"
                  }`}
                >
                  {v === null ? "All services" : VERTICAL_LABEL[v]}
                </button>
              ))}
            </div>
          )}
          {/* Inset shadow = a full-width baseline the active tab's underline sits on (a border would be clipped by the scroll box). */}
          <div className="no-scrollbar flex justify-stretch gap-1 overflow-x-auto shadow-[inset_0_-1px_0_0_var(--color-border)] sm:gap-2 md:gap-8">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative w-full px-3 py-2.5 text-xs font-medium whitespace-nowrap transition sm:px-4 md:text-sm ${
                  tab === t.id ? "text-primary" : "text-muted-foreground hover:text-primary"
                }`}
                style={{ WebkitTapHighlightColor: "transparent" }}
              >
                {tab === t.id && <span className="absolute inset-0 z-10 border-b-2 border-b-primary"></span>}
                {t.label}
              </button>
            ))}
          </div>
          <div className="space-y-4 pt-4 md:px-6">{content}</div>
        </div>
      </div>

      <Modal open={selected !== null} onClose={close} width={480}>
        {detail}
      </Modal>
    </div>
  )
}
