import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Select } from "antd"
import { toast } from "react-toastify"
import { I_0702aeb, I_2009b7a, I_3ba75ad, I_518800b, I_a1d2aba, I_fceae9d } from "@/components/icons/gen"
import { useApp } from "@/context/AppContext"
import { useUserState } from "@/lib/useUserState"
import { money } from "@/mock/helpers"

/** One-time merchant registration fee (USD) – `sellerOneTimePayment` in the original config. */
const FEE = 99.99

const CURRENCIES = [
  { code: "NGN", name: "Nigerian Naira", flag: "🇳🇬", rate: 1588, sym: "₦" },
  { code: "GHS", name: "Ghana Cedis", flag: "🇬🇭", rate: 13, sym: "GH₵" },
  { code: "KES", name: "Kenyan Shilling", flag: "🇰🇪", rate: 142, sym: "KSh" },
  { code: "ZAR", name: "South African Rand", flag: "🇿🇦", rate: 20, sym: "R" },
  { code: "XAF", name: "CFA Franc (BEAC)", flag: "🇨🇲", rate: 614, sym: "FCFA" },
  { code: "XOF", name: "CFA Franc (BCEAO)", flag: "🇸🇳", rate: 614, sym: "CFA" },
]

const CATEGORIES = ["Social Media", "Emails & Messaging", "Giftcards", "VPN & PROXYs", "Websites", "E-commerce Platforms", "Gaming", "Accounts & Subscriptions", "Others"]

type Method = "bank" | "crypto" | "wallet"

export interface Ad {
  id: string
  title: string
  category: string
  description: string
  price: number
  quantity: number
  status: "pending" | "active" | "denied" | "removed"
  createdAt: string
}

const STEPS = ["Make Payment", "Add account", "Credentials", "Review"]
const STEP_ICONS = [I_518800b, I_0702aeb, I_3ba75ad, I_a1d2aba]

const inputCls =
  "w-full rounded-lg border border-border-light bg-background px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"

export function SellPage() {
  const navigate = useNavigate()
  const { spend, deposit } = useApp()
  const [merchant, setMerchant] = useUserState<{ paid: boolean }>("merchant", { paid: false })
  const [, setAds] = useUserState<Ad[]>("ads", [])
  const [step, setStep] = useState(merchant.paid ? 1 : 0)
  const [method, setMethod] = useState<Method>("bank")
  const [currency, setCurrency] = useState(CURRENCIES[0])
  const [form, setForm] = useState({ category: "", title: "", description: "", price: "", quantity: "1" })
  const [credentials, setCredentials] = useState("")

  const local = (FEE * currency.rate).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const payLabel = method === "bank" ? `Pay ${currency.sym} ${local}` : `Pay ${money(FEE)}`

  const pay = () => {
    if (method === "wallet") {
      if (!spend(FEE)) return void toast.error("Insufficient balance. Please fund your wallet.")
    } else {
      // Simulated card / crypto gateway: credit the exact fee, then debit it.
      deposit(FEE, method === "bank" ? `From ${currency.code} bank` : "Crypto transfer")
      spend(FEE)
    }
    setMerchant({ paid: true })
    toast.success("Payment received. You are now a merchant!")
    setStep(1)
  }

  const next = () => {
    if (step === 1) {
      if (!form.category) return void toast.error("Select a category")
      if (form.title.trim().length < 5) return void toast.error("Title must be at least 5 characters")
      if (form.description.trim().length < 10) return void toast.error("Add a short description (10+ characters)")
      if (!(Number(form.price) > 0)) return void toast.error("Enter a valid price")
      if (!(Number(form.quantity) >= 1)) return void toast.error("Quantity must be at least 1")
    }
    if (step === 2) {
      const lines = credentials.split("\n").filter((l) => l.trim())
      if (lines.length < Number(form.quantity)) {
        return void toast.error(`Add credentials for all ${form.quantity} account(s), one per line`)
      }
    }
    setStep((s) => s + 1)
  }

  const submit = () => {
    setAds((prev) => [
      {
        id: crypto.randomUUID(),
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        price: Number(form.price),
        quantity: Number(form.quantity),
        status: "pending",
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
    toast.success("Ad submitted for review")
    navigate("/my-ads")
  }

  return (
    <div>
      <div className="acct-wrap mb-20 py-5 md:mb-auto md:py-10 2xl:py-12">
        <div className="flex flex-col justify-between gap-1 md:flex-row">
          <div className="">
            <h2 className="title">Become a merchant </h2>
            <p className="text-xs text-muted-foreground md:text-sm">
              {" "}
              A one-time payment is required to complete your merchant registration.
            </p>
          </div>
          <div className="flex flex-col items-center justify-end gap-1 text-border">
            <div className="flex items-center">
              {STEP_ICONS.map((Icon, i) => (
                <div key={i} className="flex items-center">
                  {i > 0 && (
                    <div
                      className={`w-12 border md:w-20 ${
                        i <= step ? "border-primary" : "border-dashed border-border"
                      }`}
                    ></div>
                  )}
                  <div className="flex size-12 items-center justify-center rounded-full bg-background p-2">
                    <Icon className={`text-2xl ${i <= step ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-xs font-medium md:gap-6 md:text-sm">
              <p className={`min-w-[80px] ${step === 0 ? "text-primary" : ""}`}>{STEPS[0]}</p>
              <p className={`ml-4 min-w-20 text-center md:min-w-24 ${step === 1 ? "text-primary" : ""}`}>{STEPS[1]}</p>
              <p className={`mx-2 min-w-16 text-end md:min-w-24 ${step === 2 ? "text-primary" : ""}`}>{STEPS[2]}</p>
              <p className={`min-w-16 text-end md:min-w-24 md:pr-4 ${step === 3 ? "text-primary" : ""}`}>{STEPS[3]}</p>
            </div>
          </div>
        </div>

        <div className="pt-2 md:pt-4 lg:pt-5 2xl:pt-6">
          <div className="flex min-h-[60vh] w-full flex-col items-center justify-center rounded-2xl bg-background md:min-h-[80dvh]">
            {step === 0 && (
              <>
                <h3 className="text-xl font-bold md:text-3xl">Make A One Time Payment</h3>
                <div className="mx-auto space-y-6 py-6 md:w-[45%]">
                  <div
                    onClick={() => setMethod("bank")}
                    className={`flex cursor-pointer gap-5 rounded-lg border p-4 hover:bg-primary/5 md:p-6 ${
                      method === "bank" ? "border-primary" : "border-border"
                    }`}
                  >
                    <img alt="bank payment" width="32" height="32" className="size-8" src="/assets/icons/card-receive.png" />
                    <div className="w-full space-y-1">
                      <h3 className="font-bold text-foreground">Bank / Card Payment</h3>
                      <p className="text-sm text-muted-foreground">
                        Make deposit using either your card or transfer to our local bank
                      </p>
                      <div className="w-full pt-2" onClick={(e) => e.stopPropagation()}>
                        <Select
                          className="w-full"
                          value={currency.code}
                          onChange={(c) => {
                            setCurrency(CURRENCIES.find((x) => x.code === c)!)
                            setMethod("bank")
                          }}
                          suffixIcon={<I_2009b7a />}
                          options={CURRENCIES.map((c) => ({
                            value: c.code,
                            label: `${c.flag} ${c.code} - ${c.name}`,
                          }))}
                        />
                      </div>
                      <div className="w-full pt-2">
                        <p className="text-sm text-muted-foreground">
                          <strong>Amount to pay:</strong>{" "}
                          <span className="font-semibold text-primary">
                            {currency.sym} {local}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setMethod("crypto")}
                    className={`flex w-full gap-5 rounded-lg border p-4 text-left transition-all ${
                      method === "crypto" ? "border-primary" : "border-border"
                    }`}
                  >
                    <img alt="crypto payment" width="32" height="32" className="size-8" src="/assets/icons/doller-recive.png" />
                    <div className="space-y-1">
                      <h3 className="font-bold text-foreground">Crypto Deposit</h3>
                      <p className="text-sm text-muted-foreground">
                        Fund your wallet with popular cryptocurrencies like USDT, ETH, BNB, SOL and more.
                      </p>
                    </div>
                  </button>
                  <div
                    onClick={() => setMethod("wallet")}
                    className={`flex cursor-pointer gap-5 rounded-lg border p-4 hover:bg-primary/5 md:p-6 ${
                      method === "wallet" ? "border-primary" : "border-border"
                    }`}
                  >
                    <I_fceae9d className="text-2xl" />
                    <div className="space-y-1">
                      <h3 className="font-bold text-foreground">GoFlexa Wallet</h3>
                      <p className="text-sm text-muted-foreground">
                        Make payment using your GoFlexa account Balance
                      </p>
                    </div>
                  </div>
                </div>
                <button className="appBtn" onClick={pay}>
                  {payLabel}
                </button>
              </>
            )}

            {step === 1 && (
              <div className="w-full max-w-xl space-y-4 p-6">
                <h3 className="text-center text-xl font-bold md:text-3xl">Add your account</h3>
                <Select
                  className="w-full"
                  placeholder="Select category"
                  value={form.category || undefined}
                  onChange={(v) => setForm({ ...form, category: v })}
                  options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                />
                <input className={inputCls} placeholder="Ad title (e.g. 1 year PIA VPN)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <textarea className={`${inputCls} min-h-28`} placeholder="Describe what the buyer receives" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <input className={inputCls} type="number" min="0" step="0.01" placeholder="Price (USD)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                  <input className={inputCls} type="number" min="1" placeholder="Quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                </div>
                <button className="appBtn w-full" onClick={next}>Continue</button>
              </div>
            )}

            {step === 2 && (
              <div className="w-full max-w-xl space-y-4 p-6">
                <h3 className="text-center text-xl font-bold md:text-3xl">Account credentials</h3>
                <p className="text-center text-sm text-muted-foreground">
                  Enter one account per line (e.g. email:password). Buyers only see these after paying.
                </p>
                <textarea
                  className={`${inputCls} min-h-40 font-mono`}
                  placeholder={"user1@mail.com:password1\nuser2@mail.com:password2"}
                  value={credentials}
                  onChange={(e) => setCredentials(e.target.value)}
                />
                <div className="flex gap-3">
                  <button className="appOutlineBtn w-full" onClick={() => setStep(1)}>Back</button>
                  <button className="appBtn w-full" onClick={next}>Continue</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="w-full max-w-xl space-y-4 p-6">
                <h3 className="text-center text-xl font-bold md:text-3xl">Review & submit</h3>
                <div className="space-y-2 rounded-xl bg-gray20 p-4 text-sm">
                  {[
                    ["Category", form.category],
                    ["Title", form.title],
                    ["Price", money(Number(form.price))],
                    ["Quantity", form.quantity],
                    ["Credentials", `${credentials.split("\n").filter((l) => l.trim()).length} provided`],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <span className="text-muted-foreground">{k}</span>
                      <span className="text-right font-medium text-foreground">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button className="appOutlineBtn w-full" onClick={() => setStep(2)}>Back</button>
                  <button className="appBtn w-full" onClick={submit}>Submit for review</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
