import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import { I_18a6e45, I_4235ee4, I_7926f34, I_f219f2d } from "@/components/icons/gen"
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
} from "@/lib/api/numbers"
import { formatMoney, toNumber } from "@/lib/api/wallet"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"

/** Big catalogs (5SIM) are paged; stop after this many items. */
const MAX_CATALOG_PAGES = 15

function SelectButton({
  label,
  value,
  placeholder,
  disabled,
  onClick,
}: {
  label: string
  value: string | null
  placeholder: string
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <p className="font-satoshi text-[15px] font-medium text-foreground">{label}</p>
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="flex w-full items-center justify-between rounded-lg border border-border-light px-4 py-3.5 text-left disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className={`flex-1 font-satoshi text-[15px] ${value ? "text-foreground" : "text-muted-foreground"}`}>
          {value ?? placeholder}
        </span>
        <I_18a6e45 className="size-4 shrink-0 text-muted-foreground" />
      </button>
    </div>
  )
}

export function BuyNumber({ onBack, onBought }: { onBack: () => void; onBought: (order: NumberOrder) => void }) {
  const { user, wallet, refreshWallet } = useApp()
  const [servers, setServers] = useState<NumberServer[] | null>(null)
  const [loadError, setLoadError] = useState<string>()
  const [serverId, setServerId] = useState<number | null>(null)
  const [country, setCountry] = useState<string | null>(null)
  const [catalog, setCatalog] = useState<CatalogItem[] | null>(null)
  const [item, setItem] = useState<CatalogItem | null>(null)
  /** The last quote and the choice it was for. */
  const [quoted, setQuoted] = useState<{ key: string; quote: NumberQuote | null } | null>(null)
  const [buying, setBuying] = useState(false)
  const [picker, setPicker] = useState<"server" | "country" | "service" | null>(null)
  /** One key per choice, so a repeated tap can't buy twice. */
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())

  const server = servers?.find((s) => s.id === serverId) ?? null
  const needsCountry = !!server && server.countries.length > 0

  useEffect(() => {
    let live = true
    numbersApi.servers().then(
      (list) => {
        if (!live) return
        setServers(list)
        if (list.length) setServerId(list[0].id)
      },
      (err) => live && setLoadError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [])

  // The catalog for the chosen server (and country). Every page, up to a cap.
  const catalogCountry = needsCountry ? country : null
  const canLoadCatalog = serverId !== null && (!needsCountry || country !== null)
  useEffect(() => {
    if (!canLoadCatalog || serverId === null) return
    let live = true
    const load = async () => {
      const first = await numbersApi.catalog(serverId, catalogCountry)
      let items = first.data
      for (let p = 2; p <= Math.min(first.meta.last_page, MAX_CATALOG_PAGES) && live; p++) {
        items = items.concat((await numbersApi.catalog(serverId, catalogCountry, p)).data)
      }
      return items
    }
    load().then(
      (items) => live && setCatalog(items),
      (err) => {
        if (!live) return
        setCatalog([])
        toast.error(errorMessage(err))
      }
    )
    return () => {
      live = false
    }
  }, [serverId, catalogCountry, canLoadCatalog])

  const choose = (next: { server?: number; country?: string | null; item?: CatalogItem | null }) => {
    if (next.server !== undefined) {
      setServerId(next.server)
      setCountry(null)
    }
    if (next.server !== undefined || next.country !== undefined) {
      if (next.country !== undefined) setCountry(next.country)
      setCatalog(null)
      setItem(null)
    }
    if (next.item !== undefined) setItem(next.item)
    setIdempotencyKey(crypto.randomUUID())
  }

  const choice = useMemo(
    () =>
      server && item
        ? { server: server.id, service: item.service, country: item.country, operator: item.operator }
        : null,
    [server, item]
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

  const price = quote?.price ?? item?.price ?? null
  const balance = toNumber(wallet?.balance)
  const short = price !== null && toNumber(price) > balance

  const buy = async () => {
    if (!choice) return
    setBuying(true)
    try {
      const order = await numbersApi.buy(choice, price?.amount ?? null, idempotencyKey)
      void refreshWallet()
      toast.success("Number ready. Waiting for the SMS…")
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

  const serverItems = useMemo(() => (servers ?? []).map((s) => ({ id: String(s.id), label: s.label })), [servers])
  const countryItems = useMemo(
    () => (server?.countries ?? []).map((c) => ({ id: c.code, label: c.name || c.code })),
    [server]
  )
  const serviceItems = useMemo(
    () =>
      (catalog ?? []).map((i) => ({
        id: catalogKey(i),
        label: i.operator ? `${i.name} (${i.operator})` : i.name,
        hint: !i.in_stock ? "Out of stock" : i.price ? formatMoney(i.price) : "Price at checkout",
      })),
    [catalog]
  )

  const countryName = server?.countries.find((c) => c.code === country)?.name ?? country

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
        Numbers are unavailable right now. Please check back later.
      </p>
    )
  } else {
    body = (
      <>
        <div className="flex w-full flex-col gap-3.5">
          {servers.length > 1 && (
            <SelectButton
              label="Server"
              value={server?.label ?? null}
              placeholder="Choose a server"
              onClick={() => setPicker("server")}
            />
          )}
          {needsCountry && (
            <SelectButton
              label="Country"
              value={countryName}
              placeholder="Select a country"
              onClick={() => setPicker("country")}
            />
          )}
          <SelectButton
            label="Service"
            value={item ? (item.operator ? `${item.name} (${item.operator})` : item.name) : null}
            placeholder={
              !canLoadCatalog ? "Select a country first" : catalog === null ? "Loading services…" : "Choose a service"
            }
            disabled={!canLoadCatalog || catalog === null}
            onClick={() => setPicker("service")}
          />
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
          {buying ? <Spinner /> : price ? `Buy for ${formatMoney(price)}` : "Proceed"}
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
          onClick={onBack}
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
        {body}
      </div>

      <PickerModal
        open={picker === "server"}
        title="Server"
        placeholder="Search server"
        items={serverItems}
        onClose={() => setPicker(null)}
        onPick={(i) => {
          choose({ server: Number(i.id) })
          setPicker(null)
        }}
      />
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
        onClose={() => setPicker(null)}
        onPick={(i) => {
          const picked = catalog?.find((c) => catalogKey(c) === i.id) ?? null
          if (picked && !picked.in_stock) return void toast.error("That service is out of stock on this server.")
          choose({ item: picked })
          setPicker(null)
        }}
      />
    </div>
  )
}
