import { useCallback, useEffect, useEffectEvent, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { I_39bf426, I_4235ee4, I_7926f34, I_dbd8e5e, I_f219f2d } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { boostingApi, type BoostOrder } from "@/lib/api/boosting"
import { errorMessage } from "@/lib/api/client"
import { ordersApi, ORDER_STATUS_LABEL } from "@/lib/api/orders"
import { formatMoney } from "@/lib/api/wallet"
import { usePagedList } from "@/lib/usePagedList"
import { shortDate } from "@/mock/helpers"
import { BoostOrderDetail, Progress, STATUS_CLASS } from "@/pages/app/boost/BoostOrderDetail"
import { BoostWizard } from "@/pages/app/boost/BoostWizard"

/** In-progress orders are re-read this often while the page is open. */
const POLL_MS = 30_000

const isOpen = (o: BoostOrder) => o.status === "pending" || o.status === "active"

export function BoostPage() {
  const navigate = useNavigate()
  const { refreshWallet } = useApp()
  const [wizard, setWizard] = useState(false)
  const [version, setVersion] = useState(0)
  /** Full orders (with progress) for the open ones in the list, by uuid. */
  const [details, setDetails] = useState<Record<string, BoostOrder>>({})
  const [selected, setSelected] = useState<BoostOrder | null>(null)

  const fetchOrders = useCallback(
    (page: number) => ordersApi.list<BoostOrder>({ vertical: "boosting", page, perPage: 20 }),
    []
  )
  const list = usePagedList(fetchOrders, version)

  const update = (fresh: BoostOrder) => {
    const before = details[fresh.uuid] ?? list.items?.find((o) => o.uuid === fresh.uuid)
    setDetails((m) => ({ ...m, [fresh.uuid]: fresh }))
    list.setItems((items) => items?.map((o) => (o.uuid === fresh.uuid ? fresh : o)) ?? items)
    setSelected((s) => (s?.uuid === fresh.uuid ? fresh : s))
    if (before && before.status !== fresh.status) {
      if (fresh.status === "completed") toast.success(`Boost delivered: ${fresh.details?.service ?? fresh.description ?? ""}`)
      void refreshWallet()
    }
  }
  const onPolled = useEffectEvent(update)

  // Progress for open orders, refreshed while the page is open.
  const openKey = (list.items ?? []).filter(isOpen).map((o) => o.uuid).join(",")
  useEffect(() => {
    if (!openKey) return
    const fetchAll = () => {
      for (const uuid of openKey.split(",")) boostingApi.show(uuid).then(onPolled, () => {})
    }
    fetchAll()
    const timer = setInterval(fetchAll, POLL_MS)
    return () => clearInterval(timer)
  }, [openKey])

  const openOrder = async (o: BoostOrder) => {
    try {
      const full = await boostingApi.show(o.uuid)
      setSelected(full)
      setDetails((m) => ({ ...m, [full.uuid]: full }))
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  if (wizard) {
    return (
      <BoostWizard
        onClose={() => setWizard(false)}
        onPlaced={(order) => {
          setDetails((m) => ({ ...m, [order.uuid]: order }))
          setVersion((v) => v + 1)
          setWizard(false)
        }}
      />
    )
  }

  let content: React.ReactNode
  if (list.error) {
    content = (
      <div className="flex w-full flex-col items-center gap-3 py-16 text-center text-sm text-muted-foreground">
        <p>{list.error}</p>
        <button type="button" className="appOutlineBtn" onClick={() => setVersion((v) => v + 1)}>
          Try again
        </button>
      </div>
    )
  } else if (!list.items) {
    content = (
      <div className="flex justify-center py-16 text-primary">
        <Spinner className="size-8" />
      </div>
    )
  } else if (list.items.length === 0) {
    content = (
      <div className="flex w-full flex-col items-center gap-5 py-16">
        <div className="flex size-16 items-center justify-center rounded-full bg-gray20">
          <I_39bf426 className="size-6 text-muted-foreground" />
        </div>
        <div className="flex flex-col items-center gap-1.5 text-center">
          <p className="text-[15px] font-medium text-foreground">No boosted services</p>
          <p className="text-xs text-muted-foreground">All boosted service will show here</p>
        </div>
        <button
          type="button"
          onClick={() => setWizard(true)}
          className="flex h-[50px] w-full max-w-[354px] items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white"
        >
          Boost Service
        </button>
      </div>
    )
  } else {
    content = (
      <div className="flex w-full flex-col gap-3 px-2 md:px-0">
        {list.items.map((item) => {
          const o = details[item.uuid] ?? item
          return (
            <button
              key={o.uuid}
              type="button"
              onClick={() => void openOrder(o)}
              className="flex flex-col gap-1.5 rounded-[22px] border border-card-border bg-gray20/50 p-4 text-left transition-colors hover:bg-gray20"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <h3 className="truncate text-base font-medium text-foreground">
                  {o.details?.service ?? o.description ?? "Boost order"}
                </h3>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CLASS[o.status]}`}>
                  {ORDER_STATUS_LABEL[o.status]}
                </span>
              </div>
              {o.details?.link && <p className="w-full truncate text-xs text-muted-foreground">{o.details.link}</p>}
              <div className="w-full">
                <Progress order={o} />
              </div>
              <div className="flex w-full justify-between text-xs text-muted-foreground">
                <span>
                  {o.details?.quantity ? `${o.details.quantity.toLocaleString()} · ` : ""}
                  {formatMoney(o.total_price)}
                  {o.refunded ? ` · ${formatMoney(o.refunded)} refunded` : ""}
                </span>
                <span>{shortDate(o.created_at)}</span>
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
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Back button"
            onClick={() => navigate(-1)}
            className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden md:size-10 lg:size-12"
          >
            <I_7926f34 className="size-4 lg:size-5" />
          </button>
          <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">Boost Service</p>
        </div>
        <button
          type="button"
          onClick={() => setWizard(true)}
          className="flex h-9 shrink-0 items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-xs text-white lg:h-[50px] lg:px-12 lg:text-sm"
        >
          Boost Service
        </button>
      </div>
      <div className="flex w-full flex-col gap-5">
        <a
          href="https://youtu.be/gRisMI-7V_E?si=dBe0KeBAJweHsGep"
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
        >
          <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
          <span className="flex-1 text-xs font-medium text-foreground">Watch how to boost your social media services</span>
          <I_f219f2d className="size-5 shrink-0 text-primary" />
        </a>
        <div className="flex w-full flex-col items-center rounded-[32px] py-6 md:bg-background md:px-4">{content}</div>
      </div>

      <Modal open={selected !== null} onClose={() => setSelected(null)} width={480}>
        {selected && <BoostOrderDetail order={selected} onChange={update} />}
      </Modal>
    </div>
  )
}
