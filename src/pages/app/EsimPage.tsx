import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { I_18a6e45, I_39bf426, I_7926f34, I_daf980b, I_fafc7c4 } from "@/components/icons/gen"
import { PickerModal } from "@/components/app/PickerModal"
import { useApp } from "@/context/AppContext"
import { useUserState } from "@/lib/useUserState"
import { money, shortDate } from "@/mock/helpers"

const COUNTRIES = [
  "United States", "United Kingdom", "Nigeria", "Ghana", "Kenya", "South Africa", "Canada",
  "Germany", "France", "Spain", "Italy", "Turkey", "United Arab Emirates", "India", "China",
  "Japan", "Brazil", "Mexico", "Australia", "Global (130+ countries)",
]

const PLANS = [
  { id: "1", data: "1 GB", days: 7, price: 4.5 },
  { id: "2", data: "3 GB", days: 15, price: 9 },
  { id: "3", data: "5 GB", days: 30, price: 14 },
  { id: "4", data: "10 GB", days: 30, price: 22 },
  { id: "5", data: "20 GB", days: 30, price: 35 },
]

interface EsimOrder {
  id: string
  country: string
  plan: string
  price: number
  code: string
  createdAt: string
}

const activationCode = () =>
  `LPA:1$smdp.goflexa.co$${Array.from({ length: 16 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("")}`

export function EsimPage() {
  const navigate = useNavigate()
  const { spend } = useApp()
  const [orders, setOrders] = useUserState<EsimOrder[]>("esim", [])
  const [view, setView] = useState<"list" | "buy">("list")
  const [country, setCountry] = useState<string | null>(null)
  const [plan, setPlan] = useState<(typeof PLANS)[number] | null>(null)
  const [picker, setPicker] = useState(false)
  const items = useMemo(() => COUNTRIES.map((c) => ({ id: c, label: c })), [])

  const buy = () => {
    if (!country || !plan) return
    if (!spend(plan.price)) return void toast.error("Insufficient balance. Please fund your wallet.")
    setOrders((prev) => [
      {
        id: crypto.randomUUID(),
        country,
        plan: `${plan.data} · ${plan.days} days`,
        price: plan.price,
        code: activationCode(),
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
    toast.success("eSIM purchased. Activation details are ready.")
    setCountry(null)
    setPlan(null)
    setView("list")
  }

  if (view === "buy") {
    return (
      <div className="flex w-full flex-col gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => setView("list")}
            className="flex size-10 items-center justify-center rounded-full bg-card text-foreground"
          >
            <I_7926f34 className="size-4" />
          </button>
          <p className="font-satoshi text-2xl font-bold text-foreground lg:text-[32px]">Purchase eSIM</p>
        </div>
        <div className="flex w-full flex-col gap-3.5">
          <div className="flex w-full flex-col gap-1.5">
            <p className="font-satoshi text-[15px] font-medium text-foreground">Country</p>
            <button
              type="button"
              onClick={() => setPicker(true)}
              className="flex w-full items-center justify-between rounded-lg border border-border-light px-4 py-3.5 text-left"
            >
              <span className={`font-satoshi text-[15px] ${country ? "text-foreground" : "text-muted-foreground"}`}>
                {country ?? "Choose country"}
              </span>
              <I_18a6e45 className="size-4 shrink-0 text-muted-foreground" />
            </button>
          </div>
          <div className="flex w-full flex-col gap-1.5">
            <p className="font-satoshi text-[15px] font-medium text-foreground">Data plan</p>
            {country ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {PLANS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlan(p)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                      plan?.id === p.id
                        ? "border-primary bg-destructive-surface"
                        : "border-border-light bg-background hover:border-primary"
                    }`}
                  >
                    <span>
                      <span className="block text-sm font-bold text-foreground">{p.data}</span>
                      <span className="text-xs text-muted-foreground">{p.days} days validity</span>
                    </span>
                    <span className="text-sm font-bold text-primary">{money(p.price)}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-border-light px-4 py-6 text-center text-xs text-muted-foreground">
                Pick a country to see the available plans.
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          disabled={!country || !plan}
          onClick={buy}
          className="flex h-[50px] w-full items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {plan ? `Pay ${money(plan.price)}` : "Proceed"}
        </button>
        <PickerModal
          open={picker}
          title="Country"
          placeholder="Search country"
          items={items}
          onClose={() => setPicker(false)}
          onPick={(i) => {
            setCountry(i.id)
            setPlan(null)
            setPicker(false)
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
            Data only eSIM
          </p>
        </div>
        <button
          type="button"
          onClick={() => setView("buy")}
          className="flex h-9 items-center justify-center rounded-full bg-primary px-4 py-3 font-satoshi text-sm text-white lg:h-[50px] lg:px-12"
        >
          Purchase eSIM
        </button>
      </div>
      <div className="flex w-full flex-col gap-5">
        <Link
          className="flex w-full items-center gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
          to="/esim/compatibility"
        >
          <I_daf980b className="size-4 shrink-0 text-primary" />
          <span className="flex-1 text-xs font-medium text-foreground">
            Click to check phone compatibility
          </span>
          <I_fafc7c4 className="size-4 shrink-0 text-primary" />
        </Link>
        <div className="flex w-full flex-col items-center rounded-[32px] bg-background px-4 py-6">
          {orders.length === 0 ? (
            <div className="flex w-full flex-col items-center gap-5 py-16">
              <div className="flex size-16 items-center justify-center rounded-full bg-gray20">
                <I_39bf426 className="size-6 text-muted-foreground" />
              </div>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <p className="text-[15px] font-medium text-foreground">No active eSIM</p>
                <p className="text-xs text-muted-foreground">All active eSIMs will show here</p>
              </div>
              <button
                type="button"
                onClick={() => setView("buy")}
                className="flex h-[50px] w-full max-w-[354px] items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white"
              >
                Purchase eSIM
              </button>
            </div>
          ) : (
            <div className="flex w-full flex-col gap-3">
              {orders.map((o) => (
                <div key={o.id} className="flex flex-col gap-2 rounded-[22px] border border-card-border bg-gray20/50 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-medium text-foreground">{o.country}</h3>
                    <span className="rounded-full bg-success-surface px-2 py-0.5 text-[11px] font-medium text-success">Active</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {o.plan} · {money(o.price)} · {shortDate(o.createdAt)}
                  </p>
                  <button
                    className="rounded-lg bg-background px-3 py-2 text-left text-xs break-all text-foreground"
                    onClick={() => {
                      navigator.clipboard?.writeText(o.code)
                      toast.success("Activation code copied")
                    }}
                  >
                    {o.code}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
