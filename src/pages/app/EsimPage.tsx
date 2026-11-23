import { useCallback, useEffect, useEffectEvent, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { I_18a6e45, I_39bf426, I_7926f34, I_daf980b, I_dbd8e5e, I_fafc7c4 } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { PickerModal, type PickerItem } from "@/components/app/PickerModal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { ApiError, errorMessage } from "@/lib/api/client"
import { formatSize, formatValidity } from "@/lib/api/data"
import {
  countryFlag,
  countryName,
  esimApi,
  isEsimPending,
  type EsimDestination,
  type EsimDestinations,
  type EsimOrder,
  type EsimPackage,
} from "@/lib/api/esim"
import { ordersApi, ORDER_STATUS_LABEL } from "@/lib/api/orders"
import { formatMoney, toNumber } from "@/lib/api/wallet"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"
import { usePagedList } from "@/lib/usePagedList"
import { shortDate } from "@/mock/helpers"
import { STATUS_CLASS } from "@/pages/app/boost/BoostOrderDetail"
import { EsimOrderDetail } from "@/pages/app/orders/EsimOrderDetail"

/** An eSIM that isn't ready yet is re-read this often while it's open. */
const POLL_MS = 10_000

type PackageList = { packages: EsimPackage[]; pricingAvailable: boolean } | { error: string }

const destinationKey = (d: EsimDestination) => (d.kind === "country" ? `c:${d.code}` : `r:${d.name}`)
const destinationLabel = (d: EsimDestination) =>
  d.kind === "country" ? `${countryFlag(d.code)} ${countryName(d.code)}` : `🌐 ${d.name}`

/** "Nigeria", "Nigeria, Ghana + 3 more" */
function coverage(countries: string[], max = 3): string {
  if (countries.length === 0) return "—"
  const names = countries.slice(0, max).map(countryName)
  return countries.length > max ? `${names.join(", ")} + ${countries.length - max} more` : names.join(", ")
}

const dataLabel = (p: EsimPackage) => (p.unlimited ? "Unlimited" : (formatSize(p.data_mb) ?? p.name))

export function EsimPage() {
  const navigate = useNavigate()
  const { wallet, refreshWallet } = useApp()
  const [view, setView] = useState<"list" | "buy">("list")
  const [listVersion, setListVersion] = useState(0)
  const [viewing, setViewing] = useState<EsimOrder | null>(null)

  const openOrder = async (uuid: string) => {
    try {
      setViewing(await esimApi.show(uuid))
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => (view === "buy" ? setView("list") : navigate(-1))}
            className={`flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:size-10 lg:size-12 ${
              view === "buy" ? "" : "md:hidden"
            }`}
          >
            <I_7926f34 className="size-4 lg:size-5" />
          </button>
          <h1 className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
            {view === "buy" ? "Buy an eSIM" : "Data only eSIM"}
          </h1>
        </div>
        {view === "list" && (
          <button
            type="button"
            onClick={() => setView("buy")}
            className="flex h-9 items-center justify-center rounded-full bg-primary px-4 font-satoshi text-sm text-white lg:h-[50px] lg:px-10"
          >
            Buy eSIM
          </button>
        )}
      </div>

      <Link
        className="flex w-full items-center gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
        to="/esim/compatibility"
      >
        <I_daf980b className="size-4 shrink-0 text-primary" />
        <span className="flex-1 text-xs font-medium text-foreground">
          Check that your phone supports eSIM before you buy
        </span>
        <I_fafc7c4 className="size-4 shrink-0 text-primary" />
      </Link>

      {view === "list" ? (
        <MyEsims version={listVersion} onOpen={(o) => void openOrder(o.uuid)} onBuy={() => setView("buy")} />
      ) : (
        <BuyEsim
          balance={toNumber(wallet?.balance)}
          balanceLabel={formatMoney(wallet?.balance ?? null)}
          onBought={(order) => {
            void refreshWallet()
            setListVersion((v) => v + 1)
            setView("list")
            setViewing(order)
          }}
        />
      )}

      <Modal open={viewing !== null} onClose={() => setViewing(null)} width={440}>
        {viewing && <EsimOrderView order={viewing} onChange={setViewing} onClose={() => setViewing(null)} />}
      </Modal>
    </div>
  )
}

/* -------------------------------- My eSIMs -------------------------------- */

function MyEsims({
  version,
  onOpen,
  onBuy,
}: {
  version: number
  onOpen: (o: EsimOrder) => void
  onBuy: () => void
}) {
  const fetchOrders = useCallback(
    (page: number) => ordersApi.list<EsimOrder>({ vertical: "esim", page, perPage: 20 }),
    []
  )
  const [retry, setRetry] = useState(0)
  const list = usePagedList(fetchOrders, version + retry)

  let body: React.ReactNode
  if (list.error) {
    body = (
      <div className="flex flex-col items-center gap-3 py-12 text-center text-sm text-muted-foreground">
        <p>{list.error}</p>
        <button type="button" className="appOutlineBtn" onClick={() => setRetry((r) => r + 1)}>
          Try again
        </button>
      </div>
    )
  } else if (!list.items) {
    body = (
      <div className="flex justify-center py-16 text-primary">
        <Spinner className="size-7" />
      </div>
    )
  } else if (list.items.length === 0) {
    body = (
      <div className="flex w-full flex-col items-center gap-5 py-16">
        <div className="flex size-16 items-center justify-center rounded-full bg-gray20">
          <I_39bf426 className="size-6 text-muted-foreground" />
        </div>
        <div className="flex flex-col items-center gap-1.5 text-center">
          <p className="text-[15px] font-medium text-foreground">No eSIMs yet</p>
          <p className="text-xs text-muted-foreground">eSIMs you buy will show here with their QR codes</p>
        </div>
        <button
          type="button"
          onClick={onBuy}
          className="flex h-[50px] w-full max-w-[354px] items-center justify-center rounded-full bg-primary px-6 font-satoshi text-sm text-white"
        >
          Buy eSIM
        </button>
      </div>
    )
  } else {
    body = (
      <div className="flex w-full flex-col gap-3">
        {list.items.map((o) => (
          <button
            key={o.uuid}
            type="button"
            onClick={() => onOpen(o)}
            className="flex items-center justify-between gap-3 rounded-[22px] border border-card-border bg-gray20/40 px-4 py-3.5 text-left transition-colors hover:border-primary/50"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{o.description ?? "eSIM"}</p>
              <p className="text-xs text-muted-foreground">
                {shortDate(o.created_at)} · {formatMoney(o.total_price)}
              </p>
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CLASS[o.status]}`}>
              {ORDER_STATUS_LABEL[o.status]}
            </span>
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
    <section className="flex w-full flex-col gap-3 rounded-[32px] bg-background px-4 py-5 md:px-6">
      <h2 className="text-sm font-semibold text-foreground sm:text-base">My eSIMs</h2>
      {body}
    </section>
  )
}

/** The order detail, re-read until the order settles and the QR code is ready. */
function EsimOrderView({
  order,
  onChange,
  onClose,
}: {
  order: EsimOrder
  onChange: (o: EsimOrder) => void
  onClose: () => void
}) {
  const changed = useEffectEvent(onChange)
  const uuid = isEsimPending(order) ? order.uuid : null
  useEffect(() => {
    if (!uuid) return
    const timer = setInterval(() => esimApi.show(uuid).then(changed, () => {}), POLL_MS)
    return () => clearInterval(timer)
  }, [uuid])

  return (
    <div className="flex flex-col">
      <EsimOrderDetail order={order} />
      <div className="flex gap-2 px-5 pb-5">
        <Link to={`/my-purchase?order=${order.uuid}`} className="appOutlineBtn flex flex-1 items-center justify-center">
          Order details
        </Link>
        <button type="button" className="appBtn flex-1" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}

/* ---------------------------------- Buy ----------------------------------- */

function BuyEsim({
  balance,
  balanceLabel,
  onBought,
}: {
  balance: number
  balanceLabel: string
  onBought: (order: EsimOrder) => void
}) {
  const [destinations, setDestinations] = useState<EsimDestinations | null>(null)
  const [destinationsError, setDestinationsError] = useState<string>()
  const [destinationsVersion, setDestinationsVersion] = useState(0)
  const [destination, setDestination] = useState<EsimDestination | null>(null)
  const [picker, setPicker] = useState(false)
  const [lists, setLists] = useState<Record<string, PackageList>>({})
  const [packageId, setPackageId] = useState<number | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [acknowledged, setAcknowledged] = useState(false)
  const [buying, setBuying] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())

  useEffect(() => {
    let live = true
    esimApi.destinations().then(
      (d) => {
        if (!live) return
        setDestinations(d)
        setDestinationsError(undefined)
      },
      (err) => live && setDestinationsError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [destinationsVersion])

  const key = destination ? destinationKey(destination) : null
  const cached = key ? lists[key] : undefined
  useEffect(() => {
    if (!destination || !key || cached) return
    let live = true
    esimApi.packages(destination).then(
      (res) => live && setLists((m) => ({ ...m, [key]: res })),
      (err) => live && setLists((m) => ({ ...m, [key]: { error: errorMessage(err) } }))
    )
    return () => {
      live = false
    }
  }, [destination, key, cached])

  const items = useMemo<PickerItem[]>(() => {
    if (!destinations) return []
    const plans = (n: number) => `${n} plan${n === 1 ? "" : "s"}`
    return [
      ...destinations.regions.map((r) => ({ id: `r:${r.name}`, label: `🌐 ${r.name} (region)`, hint: plans(r.packages) })),
      ...destinations.countries
        .map((c) => ({ id: `c:${c.code}`, label: `${countryFlag(c.code)} ${countryName(c.code)}`, hint: plans(c.packages) }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    ]
  }, [destinations])

  const reload = () => {
    if (!key) return
    setLists((m) => {
      const next = { ...m }
      delete next[key]
      return next
    })
  }

  const packageList = cached && "packages" in cached ? cached : null
  const pkg = packageList?.packages.find((p) => p.id === packageId) ?? null
  const short = !!pkg && toNumber(pkg.price) > balance

  const buy = async () => {
    if (!pkg) return
    setBuying(true)
    try {
      const order = await esimApi.buy(pkg.id, pkg.price.amount, idempotencyKey)
      setIdempotencyKey(crypto.randomUUID())
      setConfirming(false)
      toast.success("eSIM purchased")
      onBought(order)
    } catch (err) {
      if (err instanceof ApiError && err.code === "PRICE_CHANGED") {
        const total = err.field("total")
        if (total && key) {
          setLists((m) => {
            const entry = m[key]
            if (!entry || !("packages" in entry)) return m
            const updated = entry.packages.map((p) => (p.id === pkg.id ? { ...p, price: { ...p.price, amount: total } } : p))
            return { ...m, [key]: { ...entry, packages: updated } }
          })
        }
        setIdempotencyKey(crypto.randomUUID())
        toast.warning(err.message)
      } else if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        setConfirming(false)
        toast.error(
          <span>
            {err.message}{" "}
            <Link to={VERIFY_EMAIL_PATH} state={{ send: true, from: "/esim" }} className="underline">
              Verify now
            </Link>
          </span>
        )
      } else if (err instanceof ApiError && err.code === "PACKAGE_UNAVAILABLE") {
        setConfirming(false)
        setPackageId(null)
        reload()
        toast.error(err.message)
      } else {
        toast.error(errorMessage(err))
      }
    } finally {
      setBuying(false)
    }
  }

  let packagesBody: React.ReactNode
  if (!destination) {
    packagesBody = (
      <p className="rounded-lg border border-dashed border-border-light px-4 py-6 text-center text-xs text-muted-foreground">
        Pick where you're travelling to see the plans.
      </p>
    )
  } else if (!cached) {
    packagesBody = (
      <div className="flex justify-center py-6 text-primary">
        <Spinner className="size-6" />
      </div>
    )
  } else if ("error" in cached) {
    packagesBody = (
      <div className="flex flex-col items-center gap-3 py-6 text-center text-sm text-muted-foreground">
        <p>{cached.error}</p>
        <button type="button" className="appOutlineBtn" onClick={reload}>
          Try again
        </button>
      </div>
    )
  } else if (cached.packages.length === 0) {
    packagesBody = (
      <p className="rounded-lg border border-dashed border-border-light px-4 py-6 text-center text-xs text-muted-foreground">
        {cached.pricingAvailable
          ? "No plans are available for this destination right now. Please check back later."
          : "eSIM plans aren't available right now. Please check back later."}
      </p>
    )
  } else {
    packagesBody = (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cached.packages.map((p) => {
          const selected = p.id === packageId
          const validity = formatValidity(p.validity_days)
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPackageId(p.id)}
              className={`flex flex-col gap-1 rounded-xl border px-4 py-3 text-left transition-colors ${
                selected ? "border-primary bg-destructive-surface" : "border-border-light bg-background hover:border-primary"
              }`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className={`text-base font-bold ${selected ? "text-primary" : "text-foreground"}`}>{dataLabel(p)}</span>
                <span className="text-sm font-bold text-primary">{formatMoney(p.price)}</span>
              </span>
              {validity && <span className="text-xs text-muted-foreground">{validity} validity</span>}
              <span className="line-clamp-1 text-[11px] text-muted-foreground">
                {p.countries.length > 1 ? `${p.countries.length} countries · ` : ""}
                {p.name}
              </span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-5 rounded-3xl py-2 md:bg-background md:p-6">
      <div className="flex w-full flex-col gap-1.5">
        <p className="font-satoshi text-[15px] font-medium text-foreground">Destination</p>
        {destinationsError ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border-light px-4 py-3 text-sm text-muted-foreground">
            <span>{destinationsError}</span>
            <button type="button" className="appOutlineBtn" onClick={() => setDestinationsVersion((v) => v + 1)}>
              Try again
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!destinations}
            onClick={() => setPicker(true)}
            className="flex w-full items-center justify-between rounded-lg border border-border-light px-4 py-3.5 text-left disabled:opacity-60"
          >
            <span className={`font-satoshi text-[15px] ${destination ? "text-foreground" : "text-muted-foreground"}`}>
              {destination
                ? destinationLabel(destination)
                : !destinations
                  ? "Loading destinations…"
                  : items.length === 0
                    ? "No destinations available yet"
                    : "Choose a country or region"}
            </span>
            <I_18a6e45 className="size-4 shrink-0 text-muted-foreground" />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <p className="font-satoshi text-[15px] font-medium text-foreground">Data plan</p>
          <span className="text-xs text-muted-foreground">Balance: {balanceLabel}</span>
        </div>
        {packagesBody}
        {short && (
          <p className="text-xs text-destructive">
            Not enough balance.{" "}
            <Link to="/account/wallet" className="font-medium underline">
              Add funds
            </Link>
          </p>
        )}
      </div>

      <button
        type="button"
        disabled={!pkg || short}
        onClick={() => {
          setAcknowledged(false)
          setConfirming(true)
        }}
        className="flex h-[50px] w-full items-center justify-center rounded-full bg-primary px-6 font-satoshi text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {pkg ? `Buy for ${formatMoney(pkg.price)}` : "Proceed"}
      </button>

      <PickerModal
        open={picker}
        title="Destination"
        placeholder="Search country or region"
        items={items}
        onClose={() => setPicker(false)}
        onPick={(item) => {
          const [kind, value] = [item.id.slice(0, 1), item.id.slice(2)]
          setDestination(kind === "c" ? { kind: "country", code: value } : { kind: "region", name: value })
          setPackageId(null)
          setPicker(false)
        }}
      />

      <Modal open={confirming} onClose={() => !buying && setConfirming(false)} width={420}>
        {pkg && (
          <div className="flex flex-col gap-4 p-6">
            <h3 className="text-xl font-bold text-foreground">Confirm purchase</h3>
            <div className="flex flex-col divide-y divide-border-light rounded-xl border border-border-light text-sm">
              {(
                [
                  ["Plan", pkg.name],
                  ["Works in", coverage(pkg.countries)],
                  ["Data", dataLabel(pkg)],
                  ["Validity", formatValidity(pkg.validity_days)],
                  ["Price", formatMoney(pkg.price)],
                ] as [string, string | null][]
              )
                .filter(([, v]) => v)
                .map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="text-right font-medium text-foreground">{value}</span>
                  </div>
                ))}
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg bg-warning-surface p-3 text-xs text-warning">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-primary"
              />
              <span>
                My phone supports eSIM and isn't carrier-locked. An eSIM can't be refunded once its QR code is
                issued.
              </span>
            </label>
            <div className="flex gap-2">
              <button type="button" className="appOutlineBtn flex-1" disabled={buying} onClick={() => setConfirming(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="appBtn flex flex-1 items-center justify-center"
                disabled={buying || !acknowledged}
                onClick={() => void buy()}
              >
                {buying ? <Spinner /> : `Pay ${formatMoney(pkg.price)}`}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
