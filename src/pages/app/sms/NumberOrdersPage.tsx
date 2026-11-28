import { useCallback, useEffect, useEffectEvent, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { I_7926f34, I_dbd8e5e } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { errorMessage } from "@/lib/api/client"
import { rentalsEnabled, usePublicConfig } from "@/lib/api/config"
import { numbersApi, type NumberOrder, type NumberType } from "@/lib/api/numbers"
import { formatMoney } from "@/lib/api/wallet"
import { usePagedList } from "@/lib/usePagedList"
import { useUserState } from "@/lib/useUserState"
import { shortDate } from "@/mock/helpers"
import { BuyNumber } from "@/pages/app/sms/BuyNumber"
import { SmsTutorialLink } from "@/pages/app/sms/SmsTutorialLink"
import { isOpenOrder, NumberOrderCard, statusOf } from "@/pages/app/sms/NumberOrderCard"

/** A completed order stays on "Active" this long (or until "Done"), so its code is easy to find. */
const RECENT_MS = 30 * 60 * 1000

type Tab = "active" | "history"

/** What differs between one-time numbers and rentals. */
const KINDS = {
  verification: {
    title: "Temporary Numbers",
    action: "Get number",
    noActive: "No active numbers",
    noHistory: "No SMS history yet",
    emptyHint: "All SMS will show here",
    // Matches the backend's numbers.poll_seconds default; it re-checks the supplier at most that often.
    pollMs: 10_000,
  },
  rental: {
    title: "Number Rentals",
    action: "Rent a number",
    noActive: "No active rentals",
    noHistory: "No past rentals yet",
    emptyHint: "Codes sent to your rented number will show here",
    // Rentals run for days: checking them every half minute is plenty.
    pollMs: 30_000,
  },
} as const

/** The SMS page and the Number Rentals page: the user's orders of one kind, and the form to buy one. */
export function NumberOrdersPage({ type }: { type: NumberType }) {
  const kind = KINDS[type]
  const isRental = type === "rental"
  const navigate = useNavigate()
  const config = usePublicConfig()
  /** An admin can stop new rentals; the ones already bought stay here. */
  const onSale = !isRental || rentalsEnabled(config)
  const { refreshWallet } = useApp()
  const [view, setView] = useState<"list" | "form">("list")
  const [tab, setTab] = useState<Tab>("active")
  const [active, setActive] = useState<NumberOrder[] | null>(null)
  const [activeError, setActiveError] = useState<string>()
  const [dismissed, setDismissed] = useUserState<string[]>("sms.dismissed", [])
  const [version, setVersion] = useState(0)
  /** Bumped when a rental ends, so it appears under History. */
  const [endedCount, setEndedCount] = useState(0)
  const [detail, setDetail] = useState<NumberOrder | null>(null)

  const fetchHistory = useCallback(
    (page: number) =>
      numbersApi.orders(type, {
        page,
        perPage: 20,
        status: type === "rental" ? "completed,cancelled,refunded,failed" : undefined,
      }),
    [type]
  )
  const history = usePagedList(fetchHistory, version + endedCount)

  // Rentals: every one still running, however old. One-time numbers: open ones,
  // plus recent completed ones not yet marked done. Each with its details.
  const loadActive = useEffectEvent(async () => {
    const { data } = await numbersApi.orders(
      type,
      isRental ? { perPage: 100, status: "pending,active,needs_review" } : { perPage: 30 }
    )
    const since = Date.now() - RECENT_MS
    const wanted = isRental
      ? data
      : data.filter(
          (o) =>
            !dismissed.includes(o.uuid) &&
            (isOpenOrder(o) || (o.status === "completed" && new Date(o.created_at).getTime() > since))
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
      if (isRental) setEndedCount((n) => n + 1)
    }
  }
  const onPolled = useEffectEvent((fresh: NumberOrder) => applyUpdate(fresh, true))

  // Poll open orders while they wait for their SMS.
  const openKey = (active ?? [])
    .filter(isOpenOrder)
    .map((o) => o.uuid)
    .join(",")
  useEffect(() => {
    if (!openKey) return
    const timer = setInterval(() => {
      for (const uuid of openKey.split(",")) {
        numbersApi.order(uuid).then(onPolled, () => {})
      }
    }, kind.pollMs)
    return () => clearInterval(timer)
  }, [openKey, kind.pollMs])

  const changed = (fresh: NumberOrder) => {
    applyUpdate(fresh)
    void refreshWallet()
    history.setItems((list) => list?.map((o) => (o.uuid === fresh.uuid ? fresh : o)) ?? list)
    if (isRental && !isOpenOrder(fresh)) setEndedCount((n) => n + 1)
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
        type={type}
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

  const pastOrders = (history.items ?? []).filter((o) => !isOpenOrder(o))
  const empty = (
    <div className="flex w-full flex-col items-center rounded-[32px] bg-background px-4 py-6">
      <div className="flex w-full flex-col items-center gap-5 py-16">
        <img src="/assets/empty/empty-sms.png" alt="Empty SMS" className="h-24 w-32" />
        <div className="flex flex-col items-center gap-1.5 text-center">
          <p className="text-[15px] font-medium text-foreground">{tab === "active" ? kind.noActive : kind.noHistory}</p>
          <p className="text-xs text-muted-foreground">{kind.emptyHint}</p>
        </div>
        {onSale && (
          <button
            type="button"
            onClick={() => setView("form")}
            className="flex h-11 w-full max-w-[354px] items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white md:h-[50px]"
          >
            {kind.action}
          </button>
        )}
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
            {kind.title}
          </p>
        </div>
        {onSale && (
          <button
            type="button"
            onClick={() => setView("form")}
            className="flex h-9 shrink-0 items-center justify-center rounded-full bg-primary px-5 py-3 font-satoshi text-xs text-white lg:px-12 lg:text-sm"
          >
            {kind.action}
          </button>
        )}
      </div>
      <div className="flex w-full flex-col gap-5">
        {!isRental && <SmsTutorialLink />}
        {isRental && (
          <p className="rounded-lg bg-gray20 px-4 py-3 text-xs text-muted-foreground">
            {onSale
              ? "Keep one foreign number for days and receive every code from the service you pick."
              : "New rentals are unavailable right now. Numbers you've already rented still work."}
          </p>
        )}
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
