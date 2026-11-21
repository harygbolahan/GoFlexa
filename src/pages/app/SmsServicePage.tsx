import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import {
  I_18a6e45,
  I_4235ee4,
  I_7926f34,
  I_f219f2d,
} from "@/components/icons/gen"
import { PickerModal } from "@/components/app/PickerModal"
import { useApp } from "@/context/AppContext"
import { useUserState } from "@/lib/useUserState"
import { SMS_SERVICES } from "@/mock/smsServices"
import { money, shortDate } from "@/mock/helpers"

const COUNTRIES = [
  ["us", "United States", 1],
  ["gb", "United Kingdom", 1.3],
  ["ng", "Nigeria", 0.8],
  ["gh", "Ghana", 0.9],
  ["ke", "Kenya", 0.9],
  ["za", "South Africa", 1.1],
  ["in", "India", 0.7],
  ["ca", "Canada", 1.2],
  ["de", "Germany", 1.5],
  ["fr", "France", 1.4],
  ["br", "Brazil", 0.8],
  ["id", "Indonesia", 0.6],
] as const

interface SmsOrder {
  id: string
  service: string
  country: string
  number: string
  price: number
  status: "pending" | "completed" | "cancelled" | "expired" | "refunded"
  code?: string
  createdAt: string
}

const hash = (s: string) =>
  [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
const priceFor = (service: string, factor: number) =>
  Math.round((0.25 + (hash(service) % 200) / 100) * factor * 100) / 100
const fakeNumber = () =>
  `+1 ${Math.floor(200 + Math.random() * 700)} ${Math.floor(200 + Math.random() * 700)} ${Math.floor(1000 + Math.random() * 9000)}`

const STATUS_STYLE: Record<SmsOrder["status"], string> = {
  pending: "bg-warning-surface text-warning",
  completed: "bg-success-surface text-success",
  cancelled: "bg-destructive-surface text-destructive",
  expired: "bg-muted text-muted-foreground",
  refunded: "bg-info-surface text-info",
}

export function SmsServicePage() {
  const navigate = useNavigate()
  const { user, spend, refund } = useApp()
  const [orders, setOrders] = useUserState<SmsOrder[]>("sms", [])
  const [view, setView] = useState<"list" | "form">("list")
  const [tab, setTab] = useState<"orders" | "history">("orders")
  const [service, setService] = useState<string | null>(null)
  const [country, setCountry] = useState<(typeof COUNTRIES)[number] | null>(
    null
  )
  const [picker, setPicker] = useState<"service" | "country" | null>(null)

  // Simulate incoming verification codes for pending orders.
  useEffect(() => {
    const pending = orders.filter((o) => o.status === "pending")
    if (!pending.length) return
    const t = setTimeout(() => {
      setOrders((prev) =>
        prev.map((o) =>
          o.status === "pending" &&
          Date.now() - new Date(o.createdAt).getTime() > 5000
            ? {
                ...o,
                status: "completed",
                code: String(Math.floor(100000 + Math.random() * 900000)),
              }
            : o
        )
      )
    }, 5200)
    return () => clearTimeout(t)
  }, [orders, setOrders])

  const cost = service && country ? priceFor(service, country[2]) : null
  const serviceItems = useMemo(
    () => SMS_SERVICES.map((s) => ({ id: s, label: s })),
    []
  )
  const countryItems = useMemo(
    () =>
      COUNTRIES.map(([id, label, f]) => ({
        id,
        label,
        hint: service ? money(priceFor(service, f)) : undefined,
      })),
    [service]
  )

  const proceed = () => {
    if (!service || !country || cost == null) return
    if (!spend(cost)) {
      toast.error("Insufficient balance. Please fund your wallet.")
      return
    }
    setOrders((prev) => [
      {
        id: crypto.randomUUID(),
        service,
        country: country[1],
        number: fakeNumber(),
        price: cost,
        status: "pending",
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
    toast.success("Number acquired. Waiting for SMS…")
    setService(null)
    setCountry(null)
    setView("list")
    setTab("orders")
  }

  const cancel = (o: SmsOrder) => {
    refund(o.price)
    setOrders((prev) =>
      prev.map((x) => (x.id === o.id ? { ...x, status: "refunded" } : x))
    )
    toast.success("Order cancelled and refunded")
  }

  const shown = orders.filter((o) =>
    tab === "orders" ? o.status === "pending" : o.status !== "pending"
  )

  if (view === "form") {
    return (
      <div className="flex w-full flex-col gap-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Go back"
              onClick={() => setView("list")}
              className="flex size-10 items-center justify-center rounded-full bg-card text-foreground"
            >
              <I_7926f34 className="size-4" />
            </button>
            <p className="font-satoshi text-2xl font-bold text-foreground lg:text-[32px]">
              SMS
            </p>
          </div>
          <div className="flex w-full flex-col gap-5">
            <a
              href="https://youtu.be/FxChcfD0q3E?si=qADQfaNikDKQSoag"
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
            >
              <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
              <span className="flex-1 text-xs font-medium text-foreground">
                Watch how to boost your social media services
              </span>
              <I_f219f2d className="size-5 shrink-0 text-primary" />
            </a>
            <div className="flex w-full flex-col gap-3.5">
              <div className="flex w-full flex-col gap-1.5">
                <p className="font-satoshi text-[15px] font-medium text-foreground">
                  Service
                </p>
                <button
                  type="button"
                  onClick={() => setPicker("service")}
                  className="flex w-full items-center justify-between rounded-lg border border-border-light px-4 py-3.5 text-left disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex flex-1 items-center gap-1.5 font-satoshi text-[15px]">
                    <span
                      className={
                        service ? "text-foreground" : "text-muted-foreground"
                      }
                    >
                      {service ?? "Choose Category"}
                    </span>
                  </span>
                  <I_18a6e45 className="size-4 shrink-0 text-muted-foreground" />
                </button>
              </div>
              <div className="flex w-full flex-col gap-1.5">
                <p className="font-satoshi text-[15px] font-medium text-foreground">
                  Country
                </p>
                <button
                  type="button"
                  disabled={!service}
                  onClick={() => setPicker("country")}
                  className="flex w-full items-center justify-between rounded-lg border border-border-light px-4 py-3.5 text-left disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex flex-1 items-center gap-1.5 font-satoshi text-[15px]">
                    <span
                      className={
                        country ? "text-foreground" : "text-muted-foreground"
                      }
                    >
                      {country
                        ? country[1]
                        : service
                          ? "Select a country"
                          : "Select a service first"}
                    </span>
                  </span>
                  <I_18a6e45 className="size-4 shrink-0 text-muted-foreground" />
                </button>
              </div>
              <div className="flex w-full flex-col gap-1.5">
                <div className="flex w-full items-center justify-between font-satoshi text-[15px] font-medium text-foreground">
                  <span>Cost</span>
                  <span className="text-xs text-foreground">
                    Balance: ${user.balance}
                  </span>
                </div>
                <div className="flex w-full items-center rounded-lg border border-border-light px-4 py-3.5">
                  <span className="text-[15px] text-foreground">
                    ${cost ?? ""}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={cost == null}
              onClick={proceed}
              className="flex h-[50px] w-full items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Proceed
            </button>
          </div>
        </div>
        <PickerModal
          open={picker === "service"}
          title="Service"
          placeholder="Search service"
          items={serviceItems}
          onClose={() => setPicker(null)}
          onPick={(i) => {
            setService(i.id)
            setCountry(null)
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
            setCountry(COUNTRIES.find((c) => c[0] === i.id) ?? null)
            setPicker(null)
          }}
        />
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
          <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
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
        <a
          href="https://youtu.be/FxChcfD0q3E?si=qADQfaNikDKQSoag"
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
        >
          <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
          <span className="flex-1 text-xs font-medium text-foreground">
            Watch tutorial on how to get SMS orders
          </span>
          <I_f219f2d className="size-5 shrink-0 text-primary" />
        </a>
        <div className="flex w-full flex-col items-start gap-3.5 rounded-[32px] bg-background md:px-4 md:py-6">
          <div className="flex w-full items-start gap-2.5 rounded-full bg-gray20 p-1">
            {(
              [
                ["orders", "SMS orders"],
                ["history", "SMS History"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`flex flex-1 items-center justify-center rounded-full py-2.5 text-center text-[15px] font-medium transition-colors ${
                  tab === k
                    ? "bg-background text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex w-full flex-col gap-3.5">
            {shown.length === 0 ? (
              <div className="flex w-full flex-col items-center rounded-[32px] bg-background px-4 py-6">
                <div className="flex w-full flex-col items-center gap-5 py-16">
                  <img
                    src="/assets/empty/empty-sms.png"
                    alt="Empty SMS"
                    className="h-24 w-32"
                  />
                  <div className="flex flex-col items-center gap-1.5 text-center">
                    <p className="text-[15px] font-medium text-foreground">
                      No SMS requested
                    </p>
                    <p className="text-xs text-muted-foreground">
                      All SMS will show here
                    </p>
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
            ) : (
              shown.map((o) => (
                <div
                  key={o.id}
                  className="flex w-full flex-col gap-2 rounded-[22px] border border-card-border bg-gray20/50 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-base font-medium text-foreground">
                      {o.service}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${STATUS_STYLE[o.status]}`}
                    >
                      {o.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>
                      {o.country} · {o.number} · {money(o.price)}
                    </span>
                    <span>{shortDate(o.createdAt)}</span>
                  </div>
                  {o.status === "pending" && (
                    <div className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-sm">
                      <span className="text-muted-foreground">
                        Waiting for SMS…
                      </span>
                      <button
                        className="font-medium text-destructive hover:underline"
                        onClick={() => cancel(o)}
                      >
                        Cancel &amp; refund
                      </button>
                    </div>
                  )}
                  {o.code && (
                    <div className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-sm">
                      <span className="text-muted-foreground">
                        Verification code
                      </span>
                      <button
                        className="font-bold tracking-widest text-foreground"
                        onClick={() => {
                          navigator.clipboard?.writeText(o.code!)
                          toast.success("Code copied")
                        }}
                      >
                        {o.code}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
