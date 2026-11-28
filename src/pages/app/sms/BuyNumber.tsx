import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import { I_18a6e45, I_4235ee4, I_7926f34, I_f219f2d } from "@/components/icons/gen"
import { Flag } from "@/components/app/Flag"
import { PickerModal } from "@/components/app/PickerModal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { ApiError, errorMessage } from "@/lib/api/client"
import {
  catalogKey,
  numbersApi,
  type CatalogItem,
  type NumberOrder,
  type NumberQuote,
  type NumberServer,
  type NumberType,
} from "@/lib/api/numbers"
import { formatMoney, toNumber } from "@/lib/api/wallet"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"
import { PlatformIcon, tileForCategory } from "@/pages/app/boost/platforms"

/** The logo of a service, found by its name (a lettered tile when we have no logo for it). */
function ServiceLogo({ name, className = "size-7" }: { name: string; className?: string }) {
  return <PlatformIcon platform={tileForCategory(name, null)} className={className} />
}

/** Accent of a server card, by the colour name the admin picked (literal classes so Tailwind keeps them). */
const SERVER_COLORS: Record<string, string> = {
  orange: "bg-primary",
  blue: "bg-blue-500",
  green: "bg-emerald-500",
  purple: "bg-violet-500",
  pink: "bg-pink-500",
  red: "bg-red-500",
  slate: "bg-slate-600",
}

/** "from $2.10" for a rental service: its cheapest length. */
function rentalHint(i: CatalogItem): string | null {
  const prices = (i.rentals ?? []).flatMap((r) => (r.price ? [r.price] : []))
  if (i.type !== "rental" || prices.length === 0) return null
  const cheapest = prices.reduce((a, b) => (Number(b.amount) < Number(a.amount) ? b : a))
  return `from ${formatMoney(cheapest)}`
}

/** The services of the chosen server (and country), fetched a page at a time. */
interface ServiceList {
  /** The server / country / search this list answers; a different one means "still loading". */
  key: string
  items: CatalogItem[]
  page: number
  lastPage: number
  status: "ready" | "error"
  loadingMore: boolean
  error?: string
}

function ServerCard({ server, onPick }: { server: NumberServer; onPick: () => void }) {
  return (
    <button
      type="button"
      onClick={onPick}
      className="flex w-full items-center gap-4 rounded-2xl border border-border-light bg-card p-4 text-left transition-colors hover:border-primary"
    >
      <span
        className={`flex size-14 shrink-0 items-center justify-center rounded-2xl text-white ${SERVER_COLORS[server.color ?? ""] ?? SERVER_COLORS.orange}`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-8" aria-hidden>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5.25 14.25h13.5m-13.5 0a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3h13.5a3 3 0 0 1 3 3v3.75a3 3 0 0 1-3 3m-16.5 0a3 3 0 0 0-3 3V19.5a3 3 0 0 0 3 3h13.5a3 3 0 0 0 3-3v-2.25a3 3 0 0 0-3-3M7.5 9h.008v.008H7.5V9Zm0 7.5h.008v.008H7.5V16.5Z"
          />
        </svg>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-satoshi text-[17px] font-bold text-foreground">{server.label}</span>
        {server.description && (
          <span className="text-[13px] leading-snug text-muted-foreground">{server.description}</span>
        )}
      </span>
      <I_18a6e45 className="size-4 shrink-0 -rotate-90 text-muted-foreground" />
    </button>
  )
}

function SelectButton({
  label,
  value,
  placeholder,
  disabled,
  onClick,
  leading,
}: {
  label: string
  value: string | null
  placeholder: string
  disabled?: boolean
  onClick: () => void
  /** A flag or logo shown before the chosen value. */
  leading?: React.ReactNode
}) {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <p className="font-satoshi text-[15px] font-medium text-foreground">{label}</p>
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="flex w-full items-center gap-2.5 rounded-lg border border-border-light px-4 py-3.5 text-left disabled:cursor-not-allowed disabled:opacity-50"
      >
        {value && leading}
        <span className={`flex-1 font-satoshi text-[15px] ${value ? "text-foreground" : "text-muted-foreground"}`}>
          {value ?? placeholder}
        </span>
        <I_18a6e45 className="size-4 shrink-0 text-muted-foreground" />
      </button>
    </div>
  )
}

/** The two kinds of number, as the switch at the top shows them. */
const TYPES: { key: NumberType; label: string; hint: string }[] = [
  { key: "verification", label: "One-time code", hint: "A number for a few minutes, for one code." },
  { key: "rental", label: "Long-term rental", hint: "Keep the number for days and receive every SMS sent to it." },
]

export function BuyNumber({
  onBack,
  onBought,
  initialType = "verification",
}: {
  onBack: () => void
  onBought: (order: NumberOrder) => void
  initialType?: NumberType
}) {
  const { user, wallet, refreshWallet } = useApp()
  const [allServers, setServers] = useState<NumberServer[] | null>(null)
  const [loadError, setLoadError] = useState<string>()
  const [type, setType] = useState<NumberType>(initialType)
  const [days, setDays] = useState<number | null>(null)
  const [serverId, setServerId] = useState<number | null>(null)
  const [country, setCountry] = useState<string | null>(null)
  const [fetched, setFetched] = useState<ServiceList | null>(null)
  /** What the buyer typed in the service picker (searched on the server). */
  const [serviceQuery, setServiceQuery] = useState("")
  const [reloadTick, setReloadTick] = useState(0)
  const [item, setItem] = useState<CatalogItem | null>(null)
  /** The last quote and the choice it was for. */
  const [quoted, setQuoted] = useState<{ key: string; quote: NumberQuote | null } | null>(null)
  const [buying, setBuying] = useState(false)
  const [picker, setPicker] = useState<"country" | "service" | null>(null)
  /** One key per choice, so a repeated tap can't buy twice. */
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())

  /** Rentals are only offered by some servers. */
  const offersRentals = !!allServers?.some((s) => s.supports.rental)
  const servers = useMemo(
    () => allServers?.filter((s) => type !== "rental" || s.supports.rental) ?? null,
    [allServers, type]
  )
  const server = servers?.find((s) => s.id === serverId) ?? null
  const needsCountry = !!server && server.countries.length > 0

  useEffect(() => {
    let live = true
    numbersApi.servers().then(
      (list) => {
        if (!live) return
        setServers(list)
        // One server: nothing to choose, go straight to the form.
        const usable = list.filter((s) => initialType !== "rental" || s.supports.rental)
        if (usable.length === 1) setServerId(usable[0].id)
      },
      (err) => live && setLoadError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [initialType])

  // The first page of the chosen server's services (searched on the server, so a
  // big catalogue never has to be downloaded whole).
  const catalogCountry = needsCountry ? country : null
  const canLoadCatalog = serverId !== null && (!needsCountry || country !== null)
  const listKey = canLoadCatalog ? [type, serverId, catalogCountry ?? "", serviceQuery.trim(), reloadTick].join("|") : null
  useEffect(() => {
    if (!canLoadCatalog || serverId === null || listKey === null) return
    let live = true
    const timer = setTimeout(
      () => {
        numbersApi.catalog(serverId, catalogCountry, 1, serviceQuery, type).then(
          (page) => {
            if (!live) return
            setFetched({
              key: listKey,
              items: page.data,
              page: page.meta.current_page,
              lastPage: page.meta.last_page,
              status: "ready",
              loadingMore: false,
            })
          },
          (err) => {
            if (!live) return
            setFetched({ key: listKey, items: [], page: 0, lastPage: 0, status: "error", loadingMore: false, error: errorMessage(err) })
          }
        )
      },
      // Wait for a pause in typing; the very first load starts at once.
      serviceQuery.trim() ? 300 : 0
    )
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [serverId, catalogCountry, canLoadCatalog, serviceQuery, listKey, type])

  /** The loaded list, or null while the current choice / search is still being fetched. */
  const services = fetched && fetched.key === listKey ? fetched : null
  const servicesLoading = canLoadCatalog && services === null

  const loadMoreServices = () => {
    if (serverId === null || !services || services.loadingMore || services.page >= services.lastPage) return
    const next = services.page + 1
    const key = services.key
    setFetched((f) => (f && f.key === key ? { ...f, loadingMore: true } : f))
    numbersApi.catalog(serverId, catalogCountry, next, serviceQuery, type).then(
      (page) =>
        setFetched((f) =>
          f && f.key === key
            ? {
                ...f,
                items: f.items.concat(page.data),
                page: page.meta.current_page,
                lastPage: page.meta.last_page,
                loadingMore: false,
              }
            : f
        ),
      (err) => {
        setFetched((f) => (f && f.key === key ? { ...f, loadingMore: false } : f))
        toast.error(errorMessage(err))
      }
    )
  }

  const choose = (next: { server?: number; country?: string | null; item?: CatalogItem | null }) => {
    if (next.server !== undefined) {
      setServerId(next.server)
      setCountry(null)
    }
    if (next.server !== undefined || next.country !== undefined) {
      if (next.country !== undefined) setCountry(next.country)
      setServiceQuery("")
      setItem(null)
    }
    if (next.item !== undefined) {
      setItem(next.item)
      // A rental starts on its shortest length that has a price.
      setDays(next.item?.rentals?.find((r) => r.price)?.days ?? null)
    }
    setIdempotencyKey(crypto.randomUUID())
  }

  /** One-time code <-> rental: a server without rentals is dropped, and the service is chosen again. */
  const switchType = (next: NumberType) => {
    if (next === type) return
    setType(next)
    if (next === "rental" && server && !server.supports.rental) {
      setServerId(null)
      setCountry(null)
    }
    if (next === "rental" && (!server || !server.supports.rental)) {
      const rentalServers = (allServers ?? []).filter((s) => s.supports.rental)
      if (rentalServers.length === 1) setServerId(rentalServers[0].id)
    }
    setServiceQuery("")
    setItem(null)
    setDays(null)
    setIdempotencyKey(crypto.randomUUID())
  }

  const rentalOptions = (type === "rental" ? item?.rentals : null)?.filter((r) => r.price) ?? []
  const rentalOption = rentalOptions.find((r) => r.days === days) ?? null

  const choice = useMemo(
    () =>
      server && item && (type !== "rental" || days !== null)
        ? {
            server: server.id,
            service: item.service,
            country: item.country,
            operator: item.operator,
            type,
            ...(type === "rental" && days !== null ? { rental_days: days } : {}),
          }
        : null,
    [server, item, type, days]
  )

  // A live quote for the chosen service.
  const choiceKey = choice ? JSON.stringify(choice) : null
  useEffect(() => {
    if (!choice || !choiceKey) return
    let live = true
    numbersApi.price(choice).then(
      (q) => live && setQuoted({ key: choiceKey, quote: q }),
      (err) => {
        if (!live) return
        setQuoted({ key: choiceKey, quote: null })
        toast.error(errorMessage(err))
      }
    )
    return () => {
      live = false
    }
  }, [choice, choiceKey])
  const quote = quoted?.key === choiceKey ? quoted.quote : null
  const quoting = choiceKey !== null && quoted?.key !== choiceKey

  const price = quote?.price ?? (type === "rental" ? (rentalOption?.price ?? null) : (item?.price ?? null))
  const balance = toNumber(wallet?.balance)
  const short = price !== null && toNumber(price) > balance

  const buy = async () => {
    if (!choice) return
    setBuying(true)
    try {
      const order = await numbersApi.buy(choice, price?.amount ?? null, idempotencyKey)
      void refreshWallet()
      toast.success(
        type === "rental" ? `Number ready for ${days} days. Every SMS will show here.` : "Number ready. Waiting for the SMS…"
      )
      onBought(order)
    } catch (err) {
      if (err instanceof ApiError && err.code === "PRICE_CHANGED") {
        const total = err.field("total")
        if (total) {
          setQuoted((s) =>
            s?.quote ? { ...s, quote: { ...s.quote, price: { amount: total, currency: "USD" } } } : s
          )
        }
        setIdempotencyKey(crypto.randomUUID())
        toast.warning(err.message)
      } else if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        toast.error(
          <span>
            {err.message}{" "}
            <Link to={VERIFY_EMAIL_PATH} state={{ send: true, from: "/sms-service" }} className="underline">
              Verify now
            </Link>
          </span>
        )
      } else {
        toast.error(errorMessage(err))
      }
    } finally {
      setBuying(false)
    }
  }

  const countryItems = useMemo(
    () =>
      (server?.countries ?? []).map((c) => ({
        id: c.code,
        label: c.name || c.code,
        leading: <Flag iso={c.iso} />,
        section: c.popular ? "Popular" : "All countries",
      })),
    [server]
  )
  const serviceItems = useMemo(
    () =>
      (services?.items ?? []).map((i) => ({
        id: catalogKey(i),
        label: i.operator ? `${i.name} (${i.operator})` : i.name,
        leading: <ServiceLogo name={i.name} />,
        section: i.popular ? "Popular" : "All services",
        hint: !i.in_stock ? "Out of stock" : (rentalHint(i) ?? (i.price ? formatMoney(i.price) : "Price at checkout")),
      })),
    [services]
  )

  /** From a server's form, back to the server list; from the list (or a lone server), out. */
  const goBack = () => {
    if (server && servers && servers.length > 1) {
      setServerId(null)
      setCountry(null)
      setItem(null)
      setServiceQuery("")
    } else {
      onBack()
    }
  }

  const pickedCountry = server?.countries.find((c) => c.code === country)
  const countryName = pickedCountry?.name ?? country

  let body: React.ReactNode
  if (loadError) {
    body = <p className="py-10 text-center text-sm text-muted-foreground">{loadError}</p>
  } else if (!servers) {
    body = (
      <div className="flex justify-center py-10 text-primary">
        <Spinner className="size-8" />
      </div>
    )
  } else if (!servers.length) {
    body = (
      <p className="rounded-lg border border-border-light py-10 text-center text-sm text-muted-foreground">
        {type === "rental"
          ? "Long-term rentals are unavailable right now. Please check back later."
          : "Numbers are unavailable right now. Please check back later."}
      </p>
    )
  } else if (!server) {
    body = (
      <div className="flex w-full flex-col gap-3">
        <p className="font-satoshi text-[15px] font-medium text-foreground">Choose a server</p>
        {servers.map((s) => (
          <ServerCard key={s.id} server={s} onPick={() => choose({ server: s.id })} />
        ))}
      </div>
    )
  } else {
    body = (
      <>
        <div className="flex w-full flex-col gap-3.5">
          {needsCountry && (
            <SelectButton
              label="Country"
              value={countryName}
              leading={<Flag iso={pickedCountry?.iso} />}
              placeholder="Select a country"
              onClick={() => setPicker("country")}
            />
          )}
          <SelectButton
            label="Service"
            value={item ? (item.operator ? `${item.name} (${item.operator})` : item.name) : null}
            leading={item ? <ServiceLogo name={item.name} /> : undefined}
            placeholder={
              !canLoadCatalog
                ? "Select a country first"
                : servicesLoading
                  ? "Loading services…"
                  : "Choose a service"
            }
            disabled={!canLoadCatalog}
            onClick={() => setPicker("service")}
          />
          {type === "rental" && item && (
            <div className="flex w-full flex-col gap-1.5">
              <p className="font-satoshi text-[15px] font-medium text-foreground">Rental length</p>
              {rentalOptions.length === 0 ? (
                <p className="text-xs text-muted-foreground">No rental lengths are on offer for this service right now.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {rentalOptions.map((r) => (
                    <button
                      key={r.days}
                      type="button"
                      onClick={() => {
                        setDays(r.days)
                        setIdempotencyKey(crypto.randomUUID())
                      }}
                      aria-pressed={days === r.days}
                      className={`flex flex-col items-center gap-0.5 rounded-xl border px-3 py-2.5 transition-colors ${
                        days === r.days
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border-light text-foreground hover:border-primary"
                      }`}
                    >
                      <span className="font-satoshi text-[15px] font-bold">{r.days} days</span>
                      <span className="text-xs text-muted-foreground">{r.price ? formatMoney(r.price) : ""}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="flex w-full flex-col gap-1.5">
            <div className="flex w-full items-center justify-between font-satoshi text-[15px] font-medium text-foreground">
              <span>Cost</span>
              <span className="text-xs text-foreground">Balance: {formatMoney(wallet?.balance)}</span>
            </div>
            <div className="flex w-full items-center justify-between rounded-lg border border-border-light px-4 py-3.5">
              <span className="text-[15px] text-foreground">
                {quoting ? <Spinner className="size-4" /> : price ? formatMoney(price) : ""}
              </span>
              {quote && !quote.in_stock && <span className="text-xs text-destructive">Out of stock</span>}
            </div>
            {short && (
              <p className="text-xs text-destructive">
                Not enough balance.{" "}
                <Link to="/account/wallet" className="font-medium underline">
                  Add funds
                </Link>
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          disabled={!choice || quoting || buying || short || (quote !== null && !quote.in_stock) || !user.uuid}
          onClick={() => void buy()}
          className="flex h-[50px] w-full items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {buying ? (
            <Spinner />
          ) : price ? (
            type === "rental" ? `Rent for ${formatMoney(price)}` : `Buy for ${formatMoney(price)}`
          ) : (
            "Proceed"
          )}
        </button>
      </>
    )
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Go back"
          onClick={goBack}
          className="flex size-10 items-center justify-center rounded-full bg-card text-foreground"
        >
          <I_7926f34 className="size-4" />
        </button>
        <p className="font-satoshi text-2xl font-bold text-foreground lg:text-[32px]">SMS</p>
      </div>
      <div className="flex w-full flex-col gap-5">
        <a
          href="https://youtu.be/FxChcfD0q3E?si=qADQfaNikDKQSoag"
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
        >
          <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
          <span className="flex-1 text-xs font-medium text-foreground">Watch tutorial on how to get SMS orders</span>
          <I_f219f2d className="size-5 shrink-0 text-primary" />
        </a>
        {offersRentals && (
          <div className="flex w-full flex-col gap-1.5">
            <div role="tablist" aria-label="Kind of number" className="flex w-full gap-1 rounded-full bg-gray20 p-1">
              {TYPES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={type === t.key}
                  onClick={() => switchType(t.key)}
                  className={`flex-1 rounded-full py-2 text-center text-sm font-medium transition-colors ${
                    type === t.key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <p className="px-1 text-xs text-muted-foreground">{TYPES.find((t) => t.key === type)?.hint}</p>
          </div>
        )}
        {body}
      </div>

      <PickerModal
        open={picker === "country"}
        title="Country"
        placeholder="Search country"
        items={countryItems}
        onClose={() => setPicker(null)}
        onPick={(i) => {
          choose({ country: i.id })
          setPicker(null)
        }}
      />
      <PickerModal
        open={picker === "service"}
        title="Service"
        placeholder="Search service"
        items={serviceItems}
        onSearch={setServiceQuery}
        loading={servicesLoading}
        error={services?.status === "error" ? services.error : undefined}
        onRetry={() => setReloadTick((t) => t + 1)}
        hasMore={!!services && services.page < services.lastPage}
        loadingMore={!!services?.loadingMore}
        onLoadMore={loadMoreServices}
        emptyText={serviceQuery.trim() ? "No services match your search." : "No services on this server yet."}
        onClose={() => setPicker(null)}
        onPick={(i) => {
          const picked = services?.items.find((c) => catalogKey(c) === i.id) ?? null
          if (picked && !picked.in_stock) return void toast.error("That service is out of stock on this server.")
          choose({ item: picked })
          setPicker(null)
        }}
      />
    </div>
  )
}
