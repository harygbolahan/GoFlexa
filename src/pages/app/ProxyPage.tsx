import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import {
  I_00f32b3,
  I_06cfdc1,
  I_18a6e45,
  I_21fa58d,
  I_4235ee4,
  I_7926f34,
  I_d4d4075,
  I_f7f7bc5,
} from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { PickerModal } from "@/components/app/PickerModal"
import { useApp } from "@/context/AppContext"
import { useUserState } from "@/lib/useUserState"
import { money, shortDate } from "@/mock/helpers"

type TypeKey = "datacenter" | "residential" | "mobile" | "static"

const TYPES: {
  key: TypeKey
  label: string
  premium?: boolean
  tint: string
  iconCls: string
  Icon: React.ComponentType<{ className?: string }>
}[] = [
  { key: "datacenter", label: "Data Center", tint: "bg-accent", iconCls: "text-primary", Icon: I_21fa58d },
  { key: "residential", label: "Residential", tint: "bg-info-surface", iconCls: "text-info", Icon: I_d4d4075 },
  { key: "mobile", label: "Mobile", tint: "bg-success-surface", iconCls: "text-success", Icon: I_f7f7bc5 },
  { key: "static", label: "Static Residential", premium: true, tint: "bg-destructive-surface", iconCls: "text-destructive", Icon: I_d4d4075 },
]

const GATES: Record<TypeKey, { id: string; name: string; from: number }[]> = {
  datacenter: [
    { id: "g0", name: "PREMIUM STATIC DATACENTER (GATE #0)", from: 1.9 },
    { id: "g1", name: "SHARED DATACENTER (GATE #1)", from: 0.9 },
  ],
  residential: [{ id: "g2", name: "ROTATING RESIDENTIAL (GATE #2)", from: 3.5 }],
  mobile: [{ id: "g3", name: "4G MOBILE (GATE #3)", from: 6 }],
  static: [{ id: "g4", name: "STATIC ISP RESIDENTIAL (GATE #4)", from: 4 }],
}

const COUNTRIES = [
  { code: "AF", name: "Afghanistan", stock: 0 },
  { code: "US", name: "United States", stock: 120 },
  { code: "GB", name: "United Kingdom", stock: 64 },
  { code: "DE", name: "Germany", stock: 48 },
  { code: "NL", name: "Netherlands", stock: 30 },
  { code: "FR", name: "France", stock: 22 },
  { code: "CA", name: "Canada", stock: 40 },
  { code: "NG", name: "Nigeria", stock: 12 },
  { code: "ZA", name: "South Africa", stock: 9 },
  { code: "IN", name: "India", stock: 25 },
  { code: "BR", name: "Brazil", stock: 18 },
  { code: "JP", name: "Japan", stock: 14 },
]

const PERIODS = [
  { id: "7", label: "7 days", factor: 1 },
  { id: "30", label: "30 days", factor: 3 },
  { id: "90", label: "90 days", factor: 7 },
]

const flag = (code: string) =>
  String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))

interface ProxyOrder {
  id: string
  type: string
  gate: string
  country: string
  period: string
  quantity: number
  price: number
  credentials: string[]
  createdAt: string
}

const rand = (n: number) => Array.from({ length: n }, () => "abcdefghjkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 31)]).join("")

export function ProxyPage() {
  const navigate = useNavigate()
  const { user, spend } = useApp()
  const [orders, setOrders] = useUserState<ProxyOrder[]>("proxy", [])
  const [type, setType] = useState<TypeKey>("datacenter")
  const [gateId, setGateId] = useState("g0")
  const [countryCode, setCountryCode] = useState("AF")
  const [periodId, setPeriodId] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [picker, setPicker] = useState<"gate" | "country" | "period" | null>(null)
  const [history, setHistory] = useState(false)

  const gate = GATES[type].find((g) => g.id === gateId) ?? GATES[type][0]
  const country = COUNTRIES.find((c) => c.code === countryCode)!
  const inStock = country.stock > 0
  const period = inStock ? (PERIODS.find((p) => p.id === periodId) ?? PERIODS[0]) : null
  const maxQty = Math.min(country.stock, 100)
  const unit = period ? Math.round(gate.from * period.factor * 100) / 100 : 0
  const total = Math.round(unit * quantity * 100) / 100

  const selectType = (k: TypeKey) => {
    setType(k)
    setGateId(GATES[k][0].id)
  }

  const gateItems = useMemo(
    () => GATES[type].map((g) => ({ id: g.id, label: g.name, hint: `from ${money(g.from)}` })),
    [type]
  )
  const countryItems = useMemo(
    () => COUNTRIES.map((c) => ({ id: c.code, label: `${flag(c.code)} ${c.name}`, hint: c.stock ? `${c.stock} in stock` : "Out of stock" })),
    []
  )

  const purchase = () => {
    if (!period) return
    if (!spend(total)) return void toast.error("Insufficient balance. Please fund your wallet.")
    const creds = Array.from({ length: quantity }, () => `${rand(8)}.proxy.goflexa.co:${8000 + Math.floor(Math.random() * 999)}:${rand(8)}:${rand(10)}`)
    setOrders((prev) => [
      {
        id: crypto.randomUUID(),
        type: TYPES.find((t) => t.key === type)!.label,
        gate: gate.name,
        country: country.name,
        period: period.label,
        quantity,
        price: total,
        credentials: creds,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
    toast.success("Proxy purchased. View it in History.")
    setHistory(true)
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
          <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">Proxy</p>
        </div>
        <button
          type="button"
          aria-label="Proxy history"
          onClick={() => setHistory(true)}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-background px-3 py-2 text-xs font-medium text-foreground lg:px-4 lg:py-3 lg:text-sm"
        >
          <I_06cfdc1 className="size-[18px] lg:size-6" />
          History
        </button>
      </div>
      <div className="flex w-full flex-col gap-5">
        <a
          href="https://www.youtube.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
        >
          <I_4235ee4 className="size-4 shrink-0 text-destructive" />
          <span className="flex-1 font-satoshi text-xs text-foreground">
            Watch tutorial on how to purchase proxy
          </span>
          <I_00f32b3 className="size-5 shrink-0 text-foreground" />
        </a>
        <div className="flex w-full flex-col gap-[18px] rounded-3xl py-[18px] md:bg-background md:px-6">
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
            {TYPES.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => selectType(t.key)}
                className={`flex items-center gap-2 rounded-lg border bg-secondary px-4 py-3 text-left ${
                  type === t.key ? "border-primary" : "border-transparent"
                }`}
              >
                <span className={`flex size-[31px] shrink-0 items-center justify-center rounded-lg ${t.tint}`}>
                  <t.Icon className={`size-4 ${t.iconCls}`} />
                </span>
                <span className="flex flex-col items-start">
                  <span className="flex items-center gap-2 font-satoshi text-sm font-medium text-foreground">
                    {t.label}
                    {t.premium && (
                      <span className="rounded-full bg-destructive-surface px-2 py-0.5 font-satoshi text-[10px] font-semibold text-destructive">
                        Premium
                      </span>
                    )}
                  </span>
                  <span className="font-satoshi text-[10px] text-muted-foreground">High speed server IPs</span>
                </span>
              </button>
            ))}
          </div>
          <div className="flex w-full flex-col gap-4">
            <div className="flex w-full flex-col gap-4 px-2">
              <div className="flex w-full flex-col gap-1.5">
                <p className="font-satoshi text-sm font-medium text-foreground">Gate</p>
                <button
                  type="button"
                  onClick={() => setPicker("gate")}
                  className="flex w-full items-center gap-2 rounded-lg border border-border-light px-4 py-3.5 text-left disabled:opacity-60"
                >
                  <span className="flex flex-1 items-center gap-1.5 font-satoshi text-sm text-foreground">
                    <span className="line-clamp-1">{gate.name}</span>
                  </span>
                  <span className="shrink-0 font-satoshi text-xs font-medium text-success">
                    start from {money(gate.from)}
                  </span>
                  <I_18a6e45 className="size-5 shrink-0 text-muted-foreground" />
                </button>
              </div>
              <div className="flex w-full flex-col gap-1.5">
                <p className="font-satoshi text-sm font-medium text-foreground">Country</p>
                <button
                  type="button"
                  onClick={() => setPicker("country")}
                  className="flex w-full items-center gap-2 rounded-lg border border-border-light px-4 py-3.5 text-left disabled:opacity-60"
                >
                  <span className="flex flex-1 items-center gap-1.5 font-satoshi text-sm text-foreground">
                    <span className="line-clamp-1">
                      {flag(country.code)} {country.name}
                    </span>
                  </span>
                  <I_18a6e45 className="size-5 shrink-0 text-muted-foreground" />
                </button>
              </div>
              <div className="flex w-full flex-col gap-1.5">
                <p className="font-satoshi text-sm font-medium text-foreground">Period</p>
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => setPicker("period")}
                  className="flex w-full items-center gap-2 rounded-lg border border-border-light px-4 py-3.5 text-left disabled:opacity-60"
                >
                  <span className="flex flex-1 items-center gap-1.5 font-satoshi text-sm text-foreground">
                    <span className="line-clamp-1">
                      {period ? period.label : "No periods in stock for this country"}
                    </span>
                  </span>
                  <I_18a6e45 className="size-5 shrink-0 text-muted-foreground" />
                </button>
              </div>
              <div className="flex w-full flex-col gap-1.5">
                <p className="font-satoshi text-sm font-medium text-foreground">Quantity</p>
                <input
                  type="number"
                  min="1"
                  max={Math.max(maxQty, 1)}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(Math.max(maxQty, 1), Number(e.target.value) || 1)))}
                  className="w-full rounded-lg border border-border-light bg-transparent px-4 py-3.5 font-satoshi text-sm text-foreground outline-none"
                />
                {!inStock && (
                  <p className="font-satoshi text-xs text-muted-foreground">
                    Nothing in stock for this country and period
                  </p>
                )}
              </div>
              <div className="flex w-full flex-col gap-3.5 rounded-lg bg-gray20 px-2 py-3">
                <div className="flex w-full items-center justify-between font-satoshi text-sm text-foreground">
                  <span>Total Price</span>
                  <span>{money(total)}</span>
                </div>
                <button
                  type="button"
                  disabled={!period || user.email === ""}
                  onClick={purchase}
                  className="flex w-full items-center justify-center rounded-full bg-primary px-12 py-3 font-satoshi text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Purchase now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PickerModal
        open={picker === "gate"}
        title="Gate"
        placeholder="Search gate"
        items={gateItems}
        onClose={() => setPicker(null)}
        onPick={(i) => {
          setGateId(i.id)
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
          setCountryCode(i.id)
          setPeriodId(null)
          setQuantity(1)
          setPicker(null)
        }}
      />
      <PickerModal
        open={picker === "period"}
        title="Period"
        placeholder="Search period"
        items={PERIODS.map((p) => ({ id: p.id, label: p.label, hint: money(Math.round(gate.from * p.factor * 100) / 100) }))}
        onClose={() => setPicker(null)}
        onPick={(i) => {
          setPeriodId(i.id)
          setPicker(null)
        }}
      />

      <Modal open={history} onClose={() => setHistory(false)} width={520}>
        <div className="flex flex-col gap-4 p-6">
          <h3 className="text-xl font-bold text-foreground">Proxy history</h3>
          {orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No proxies purchased yet</p>
          ) : (
            <div className="flex max-h-[55vh] flex-col gap-3 overflow-y-auto">
              {orders.map((o) => (
                <div key={o.id} className="rounded-xl border border-border-light p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-foreground">
                      {o.type} · {o.country} · {o.period}
                    </p>
                    <span className="font-bold text-foreground">{money(o.price)}</span>
                  </div>
                  <p className="mb-2 text-xs text-muted-foreground">
                    {o.gate} · {shortDate(o.createdAt)}
                  </p>
                  {o.credentials.map((c) => (
                    <button
                      key={c}
                      className="mb-1 block w-full rounded-lg bg-gray20 px-3 py-2 text-left text-xs break-all text-foreground"
                      onClick={() => {
                        navigator.clipboard?.writeText(c)
                        toast.success("Copied")
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
          <button className="appBtn w-full" onClick={() => setHistory(false)}>
            Close
          </button>
        </div>
      </Modal>
    </div>
  )
}
