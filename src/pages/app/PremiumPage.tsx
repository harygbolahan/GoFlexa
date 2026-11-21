import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import {
  I_34f1f0c,
  I_4235ee4,
  I_7926f34,
  I_976044a,
  I_a3a0a03,
  I_f219f2d,
} from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { useApp } from "@/context/AppContext"
import { useUserState } from "@/lib/useUserState"
import { money, shortDate } from "@/mock/helpers"

type ProductKey = "telegram" | "snapchat"

const PRODUCTS: Record<
  ProductKey,
  {
    name: string
    blurb: string
    handle: string
    plans: { id: string; label: string; price: number }[]
  }
> = {
  telegram: {
    name: "Telegram Premium",
    blurb: "Starting at $19.99 (delivered directly via Telegram)",
    handle: "Telegram username",
    plans: [
      { id: "3m", label: "3 months", price: 19.99 },
      { id: "6m", label: "6 months", price: 26.99 },
      { id: "12m", label: "12 months", price: 47.99 },
    ],
  },
  snapchat: {
    name: "Snapchat +",
    blurb: "Starting at $9.99 (delivered as a gift via Snapchat DM)",
    handle: "Snapchat username",
    plans: [
      { id: "1m", label: "1 month", price: 9.99 },
      { id: "6m", label: "6 months", price: 29.99 },
      { id: "12m", label: "12 months", price: 49.99 },
    ],
  },
}

interface PremiumOrder {
  id: string
  product: ProductKey
  plan: string
  handle: string
  price: number
  createdAt: string
}

export function PremiumPage() {
  const navigate = useNavigate()
  const { spend } = useApp()
  const [orders, setOrders] = useUserState<PremiumOrder[]>("premium", [])
  const [active, setActive] = useState<ProductKey | null>(null)
  const [planId, setPlanId] = useState<string | null>(null)
  const [handle, setHandle] = useState("")
  const [history, setHistory] = useState(false)

  const product = active ? PRODUCTS[active] : null
  const plan = product?.plans.find((p) => p.id === planId)

  const open = (k: ProductKey) => {
    setActive(k)
    setPlanId(PRODUCTS[k].plans[0].id)
    setHandle("")
  }

  const buy = () => {
    if (!active || !product || !plan) return
    if (handle.trim().length < 3) return void toast.error(`Enter a valid ${product.handle.toLowerCase()}`)
    if (!spend(plan.price)) return void toast.error("Insufficient balance. Please fund your wallet.")
    setOrders((prev) => [
      {
        id: crypto.randomUUID(),
        product: active,
        plan: plan.label,
        handle: handle.trim().replace(/^@/, ""),
        price: plan.price,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
    toast.success(`${product.name} ordered for @${handle.trim().replace(/^@/, "")}`)
    setActive(null)
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex w-full flex-col gap-4">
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
            Premium Subscription
          </p>
          <button
            type="button"
            aria-label="Purchase history"
            onClick={() => setHistory(true)}
            className="ml-auto flex items-center justify-center gap-1 rounded-full bg-card px-4 py-1 text-foreground hover:bg-background"
          >
            <I_a3a0a03 className="size-4 lg:size-5" /> History
          </button>
        </div>
        <div className="flex w-full flex-col gap-5">
          <a
            href="https://youtu.be/8DiMi-s4kS0?si=Ye95YwTpBbg1wiGT"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
          >
            <I_4235ee4 className="size-4 shrink-0 text-destructive" />
            <p className="flex-1 text-xs font-medium text-foreground">
              Watch tutorial on how to use Premium Subscription
            </p>
            <I_f219f2d className="size-5 shrink-0 text-primary" />
          </a>
          <div className="flex w-full flex-col gap-4">
            <button
              type="button"
              onClick={() => open("telegram")}
              className="flex w-full items-center gap-3 rounded-xl border border-border-light bg-background px-3.5 py-4 text-left"
            >
              <span className="flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray20">
                <I_34f1f0c className="size-9" />
              </span>
              <div className="flex flex-1 flex-col gap-1">
                <p className="text-[15px] font-medium text-foreground">Telegram Premium</p>
                <p className="text-xs text-muted-foreground">{PRODUCTS.telegram.blurb}</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => open("snapchat")}
              className="flex w-full items-center gap-3 rounded-xl border border-border-light bg-background px-3.5 py-4 text-left"
            >
              <I_976044a className="size-11 shrink-0 overflow-hidden rounded-full" />
              <div className="flex flex-1 flex-col gap-1">
                <p className="text-[15px] font-medium text-foreground">Snapchat +</p>
                <p className="text-xs text-muted-foreground">{PRODUCTS.snapchat.blurb}</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      <Modal open={!!active} onClose={() => setActive(null)} width={440}>
        {product && (
          <div className="flex flex-col gap-4 p-6">
            <h3 className="text-xl font-bold text-foreground">{product.name}</h3>
            <div className="flex flex-col gap-2">
              {product.plans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlanId(p.id)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                    planId === p.id
                      ? "border-primary bg-destructive-surface"
                      : "border-border-light hover:border-primary"
                  }`}
                >
                  <span className="font-medium text-foreground">{p.label}</span>
                  <span className="font-bold text-primary">{money(p.price)}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">{product.handle}</label>
              <input
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@username"
                className="rounded-lg border border-border-light bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>
            <button className="appBtn w-full" onClick={buy}>
              {plan ? `Pay ${money(plan.price)}` : "Continue"}
            </button>
          </div>
        )}
      </Modal>

      <Modal open={history} onClose={() => setHistory(false)} width={460}>
        <div className="flex flex-col gap-4 p-6">
          <h3 className="text-xl font-bold text-foreground">Purchase history</h3>
          {orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No subscriptions purchased yet</p>
          ) : (
            <div className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto">
              {orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between rounded-xl border border-border-light px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-foreground">
                      {PRODUCTS[o.product].name} · {o.plan}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      @{o.handle} · {shortDate(o.createdAt)}
                    </p>
                  </div>
                  <span className="font-bold text-foreground">{money(o.price)}</span>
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
