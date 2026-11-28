import { useCallback, useEffect, useEffectEvent, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { I_7926f34, I_dbd8e5e } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { errorMessage } from "@/lib/api/client"
import { numbersApi, type NumberOrder } from "@/lib/api/numbers"
import { formatMoney } from "@/lib/api/wallet"
import { usePagedList } from "@/lib/usePagedList"
import { useUserState } from "@/lib/useUserState"
import { shortDate } from "@/mock/helpers"
import { BuyNumber } from "@/pages/app/sms/BuyNumber"
import { SmsTutorialLink } from "@/pages/app/sms/SmsTutorialLink"
import { isOpenOrder, kindOf, NumberOrderCard, statusOf } from "@/pages/app/sms/NumberOrderCard"

/** A completed order stays on "Active" this long (or until "Done"), so its code is easy to find. */
const RECENT_MS = 30 * 60 * 1000

/** Matches the backend's numbers.poll_seconds default; it re-checks the supplier at most that often. */
const POLL_MS = 10_000
/** Rentals run for days: checking them every half minute is plenty. */
const RENTAL_POLL_MS = 30_000

type Tab = "active" | "history"

/** One-time numbers and long-term rentals: the user's orders, and the form to buy one. */
export function SmsServicePage() {
  const navigate = useNavigate()
  const { refreshWallet } = useApp()
  const [view, setView] = useState<"list" | "form">("list")
  const [tab, setTab] = useState<Tab>("active")
  const [active, setActive] = useState<NumberOrder[] | null>(null)
  const [activeError, setActiveError] = useState<string>()
  const [dismissed, setDismissed] = useUserState<string[]>("sms.dismissed", [])
  const [version, setVersion] = useState(0)
  const [detail, setDetail] = useState<NumberOrder | null>(null)

  const fetchHistory = useCallback((page: number) => numbersApi.orders(null, { page, perPage: 20 }), [])
  const history = usePagedList(fetchHistory, version)

  // Active = every rental still running (however old), open one-time numbers, and
  // recent completed ones not yet marked done; each with its details.
  const loadActive = useEffectEvent(async () => {
    const [oneTime, rentals] = await Promise.all([
      numbersApi.orders("verification", { perPage: 30 }),
      numbersApi.orders("rental", { perPage: 100, status: "pending,active,needs_review" }),
    ])
    const since = Date.now() - RECENT_MS
    const recent = oneTime.data.filter(
      (o) =>
        !dismissed.includes(o.uuid) &&
        (isOpenOrder(o) || (o.status === "completed" && new Date(o.created_at).getTime() > since))
    )
    const wanted = [...recent, ...rentals.data].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    return Promise.all(wanted.map((o) => numbersApi.order(o.uuid)))
  })

  useEffect(() => {
    let live = true
    loadActive().then(
      (orders) => {
        if (!live) return
        setActive(orders)
        setActiveError(undefined)
      },
      (err) => live && setActiveError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [version])

  /** `fromPoll`: compare with what's on screen and announce a status change. */
  const applyUpdate = (fresh: NumberOrder, fromPoll = false) => {
    const before = fromPoll ? active?.find((o) => o.uuid === fresh.uuid) : undefined
    setActive((list) => list?.map((o) => (o.uuid === fresh.uuid ? fresh : o)) ?? list)
    setDetail((d) => (d?.uuid === fresh.uuid ? fresh : d))
    const isRental = kindOf(fresh) === "rental"
    const name = fresh.details?.service ?? "your number"
    if (before && isRental && (fresh.details?.messages.length ?? 0) > (before.details?.messages.length ?? 0)) {
      toast.success(`New SMS for ${name}`)
    }
    if (before && before.status !== fresh.status) {
      if (fresh.status === "completed") {
        if (isRental) toast.info(`Your ${name} rental has ended.`)
        else toast.success(`Code received for ${name}`)
      }
      if (fresh.status === "refunded" || fresh.status === "cancelled") {
        toast.info(isRental ? "The rental was ended by the supplier, so it was refunded." : "No code arrived, so the number was refunded.")
      }
      void refreshWallet()
      history.setItems((list) => list?.map((o) => (o.uuid === fresh.uuid ? fresh : o)) ?? list)
    }
  }
  const onPolled = useEffectEvent((fresh: NumberOrder) => applyUpdate(fresh, true))

  // Poll open orders while they wait for their SMS (rentals less often).
  const openOrders = (active ?? []).filter(isOpenOrder)
  const openKey = openOrders.filter((o) => kindOf(o) !== "rental").map((o) => o.uuid).join(",")
  const rentalKey = openOrders.filter((o) => kindOf(o) === "rental").map((o) => o.uuid).join(",")
  useEffect(() => {
    if (!openKey) return
    const timer = setInterval(() => {
      for (const uuid of openKey.split(",")) {
        numbersApi.order(uuid).then(onPolled, () => {})
      }
    }, POLL_MS)
    return () => clearInterval(timer)
  }, [openKey])
  useEffect(() => {
    if (!rentalKey) return
    const timer = setInterval(() => {
      for (const uuid of rentalKey.split(",")) {
        numbersApi.order(uuid).then(onPolled, () => {})
      }
    }, RENTAL_POLL_MS)
    return () => clearInterval(timer)
  }, [rentalKey])

  const changed = (fresh: NumberOrder) => {
    applyUpdate(fresh)
    void refreshWallet()
    history.setItems((list) => list?.map((o) => (o.uuid === fresh.uuid ? fresh : o)) ?? list)
  }

  const done = (order: NumberOrder) => {
    setDismissed((d) => [...d.filter((x) => x !== order.uuid), order.uuid].slice(-200))
    setActive((list) => list?.filter((o) => o.uuid !== order.uuid) ?? list)
  }

  const openDetail = async (order: NumberOrder) => {
    try {
      setDetail(await numbersApi.order(order.uuid))
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  if (view === "form") {
    return (
      <BuyNumber
        onBack={() => setView("list")}
        onBought={(order) => {
          setActive((list) => [order, ...(list ?? []).filter((o) => o.uuid !== order.uuid)])
          setVersion((v) => v + 1)
          setTab("active")
          setView("list")
        }}
      />
    )
  }

  // A renewal shows inside its rental's card; a rental under review is still on Active.
  const pastOrders = (history.items ?? []).filter((o) => {
    const kind = kindOf(o)
    return !isOpenOrder(o) && kind !== "renewal" && !(kind === "rental" && o.status === "needs_review")
  })
  const empty = (
    <div className="flex w-full flex-col items-center rounded-[32px] bg-background px-4 py-6">
      <div className="flex w-full flex-col items-center gap-5 py-16">
        <img src="/assets/empty/empty-sms.png" alt="Empty SMS" className="h-24 w-32" />
        <div className="flex flex-col items-center gap-1.5 text-center">
          <p className="text-[15px] font-medium text-foreground">{tab === "active" ? "No active numbers" : "No SMS history yet"}</p>
          <p className="text-xs text-muted-foreground">All SMS will show here</p>
        </div>
        <button
          type="button"
          onClick={() => setView("form")}
          className="flex h-11 w-full max-w-[354px] items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white md:h-[50px]"
        >
          Get number
        </button>
      </div>
    </div>
  )
  const loading = (
    <div className="flex w-full justify-center py-16 text-primary">
      <Spinner className="size-8" />
    </div>
  )
  const failed = (message: string) => (
    <div className="flex w-full flex-col items-center gap-3 py-16 text-center text-sm text-muted-foreground">
      <p>{message}</p>
      <button type="button" className="appOutlineBtn" onClick={() => setVersion((v) => v + 1)}>
        Try again
      </button>
    </div>
  )

  let content: React.ReactNode
  if (tab === "active") {
    content = activeError
      ? failed(activeError)
      : !active
        ? loading
        : active.length === 0
          ? empty
          : active.map((o) => <NumberOrderCard key={o.uuid} order={o} onChange={changed} onDone={done} />)
  } else {
    content = history.error ? (
      failed(history.error)
    ) : !history.items ? (
      loading
    ) : pastOrders.length === 0 && !history.hasMore ? (
      empty
    ) : (
      <>
        {pastOrders.map((o) => (
          <button
            key={o.uuid}
            type="button"
            onClick={() => void openDetail(o)}
            className="flex w-full flex-col gap-2 rounded-[22px] border border-card-border bg-gray20/50 p-4 text-left transition-colors hover:bg-gray20"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <h3 className="truncate text-base font-medium text-foreground">{o.description ?? "Number"}</h3>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusOf(o).className}`}>
                {statusOf(o).label}
              </span>
            </div>
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {o.server} · {formatMoney(o.total_price)}
              </span>
              <span>{shortDate(o.created_at)}</span>
            </div>
          </button>
        ))}
        {history.hasMore && (
          <button
            type="button"
            disabled={history.loadingMore}
            onClick={() => void history.loadMore()}
            className="mx-auto flex items-center gap-1 text-xs font-medium text-primary disabled:opacity-50"
          >
            {history.loadingMore ? "Loading…" : "Load more"}
            <I_dbd8e5e className="size-4" />
          </button>
        )}
      </>
    )
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label="Back button"
            onClick={() => navigate(-1)}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden md:size-10 lg:size-12"
          >
            <I_7926f34 className="size-4 lg:size-5" />
          </button>
          <p className="truncate font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
            Temporary Numbers
          </p>
        </div>
        <button
          type="button"
          onClick={() => setView("form")}
          className="flex h-9 shrink-0 items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-xs text-white lg:px-12 lg:text-sm"
        >
          Get number
        </button>
      </div>
      <div className="flex w-full flex-col gap-5">
        <SmsTutorialLink />
        <div className="flex w-full flex-col items-start gap-3.5 rounded-[32px] bg-background md:px-4 md:py-6">
          <div className="flex w-full items-start gap-2.5 rounded-full bg-gray20 p-1">
            {(
              [
                ["active", "Active"],
                ["history", "History"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`flex flex-1 items-center justify-center rounded-full py-2.5 text-center text-[15px] font-medium transition-colors ${
                  tab === k ? "bg-background text-foreground" : "text-muted-foreground"
                }`}
              >
                {label}
                {k === "active" && active && active.length > 0 && (
                  <span className="ml-1.5 rounded-full bg-primary px-1.5 text-[11px] text-white">{active.length}</span>
                )}
              </button>
            ))}
          </div>
          <div className="flex w-full flex-col gap-3.5">{content}</div>
        </div>
      </div>

      <Modal open={detail !== null} onClose={() => setDetail(null)} width={460}>
        {detail && (
          <div className="p-4">
            <NumberOrderCard order={detail} onChange={changed} />
          </div>
        )}
      </Modal>
    </div>
  )
}
