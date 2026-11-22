import { useState } from "react"
import { toast } from "react-toastify"
import { Modal } from "@/components/app/Modal"
import { useApp } from "@/context/AppContext"
import { useUserState } from "@/lib/useUserState"
import { money } from "@/mock/helpers"
import {
  I_75d5547,
  I_7926f34,
  I_9f947d0,
  I_bf47d0f,
  I_d4f7a3e,
  I_ef774d3,
} from "@/components/icons/gen"

/** Pricing taken from the original app's configuration. */
const ISSUANCE_FEE = 12
const PROCESSING_FEE = 3
const FUNDING_PERCENT = 10
const MIN_FUND = 15
const PRESETS = [10, 50, 100, 500]

interface VCard {
  id: string
  holder: string
  email: string
  number: string
  expiry: string
  cvv: string
  balance: number
  frozen: boolean
  createdAt: string
}

const digits = (n: number) =>
  Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("")

function CardFace({
  holder,
  number,
  frozen,
}: {
  holder: string
  number?: string
  frozen?: boolean
}) {
  return (
    <div
      className={`relative flex aspect-[352.663/206] w-full flex-col justify-between overflow-hidden rounded-3xl bg-[#282828] p-5 text-white transition-opacity sm:px-6 sm:pb-4 ${
        frozen ? "opacity-60" : ""
      }`}
    >
      <img
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
        src="/assets/static/vcard-bg-gradient.svg"
      />
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-cover opacity-80 mix-blend-screen"
        aria-hidden="true"
        style={{ backgroundImage: 'url("/assets/static/vcard-bg-noise.png")' }}
      ></div>
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-t from-black/55 to-transparent"
        aria-hidden="true"
      ></div>
      <div className="relative z-10 flex items-start justify-between drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]">
        <img
          alt="GoFlexa"
          width="256"
          height="290"
          className="size-[30px]"
          src="/assets/static/vcard-logo.png"
        />
        {frozen && (
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
            FROZEN
          </span>
        )}
      </div>
      <div className="relative z-10 flex flex-col gap-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]">
        {number && (
          <span className="font-clash text-lg tracking-widest">{number}</span>
        )}
      </div>
      <div className="relative z-10 flex items-end justify-between gap-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="truncate font-clash text-[15px] leading-none font-semibold text-white uppercase">
            {holder || "Your Name"}
          </span>
          <span className="font-clash text-[9px] leading-none font-semibold text-white/80">
            Card Holder
          </span>
        </div>
        <I_bf47d0f className="h-6 w-auto shrink-0 -translate-y-1 sm:h-7" />
      </div>
    </div>
  )
}

function Landing({ onStart }: { onStart: () => void }) {
  return (
    <>
      <div className="flex w-full flex-col gap-4">
        <div className="flex items-center gap-2">
          <p className="font-satoshi text-lg font-bold text-foreground md:text-2xl lg:text-[32px]">
            Virtual USD Card
          </p>
        </div>
        <div className="flex w-full flex-col items-center gap-8 rounded-3xl bg-background py-4 md:px-6 md:py-8 lg:flex-row lg:gap-6 lg:px-10 lg:py-9">
          <div className="relative h-[180px] w-[236px] shrink-0 lg:h-[256px] lg:w-[337px]">
            <img
              alt="Virtual card illustration"
              className="relative object-contain"
              src="/assets/static/card-stack.png"
            />
          </div>
          <div className="flex w-full flex-1 flex-col items-start gap-6">
            <div className="flex w-full flex-col items-start gap-4">
              <div className="flex w-full flex-col gap-2 lg:gap-4">
                <div className="flex items-start gap-2">
                  <span className="flex size-[46px] shrink-0 items-center justify-center rounded-[40px] bg-destructive-surface text-primary">
                    <I_ef774d3 className="size-5" />
                  </span>
                  <span className="flex flex-1 flex-col gap-1.5">
                    <span className="font-satoshi text-sm font-medium text-secondary-foreground">
                      Creation fee
                    </span>
                    <span className="font-satoshi text-[11px] text-muted-foreground">
                      A one time issuance Fee of $15.00 will be charged
                    </span>
                  </span>
                </div>
                <div className="h-px w-full bg-border-light"></div>
              </div>
              <div className="flex w-full flex-col gap-2 lg:gap-4">
                <div className="flex items-start gap-2">
                  <span className="flex size-[46px] shrink-0 items-center justify-center rounded-[40px] bg-destructive-surface text-primary">
                    <I_d4f7a3e className="size-5" />
                  </span>
                  <span className="flex flex-1 flex-col gap-1.5">
                    <span className="font-satoshi text-sm font-medium text-secondary-foreground">
                      Limitless global spending
                    </span>
                    <span className="font-satoshi text-[11px] text-muted-foreground">
                      Spend globally online without limits
                    </span>
                  </span>
                </div>
                <div className="h-px w-full bg-border-light"></div>
              </div>
              <div className="flex w-full flex-col gap-2 lg:gap-4">
                <div className="flex items-start gap-2">
                  <span className="flex size-[46px] shrink-0 items-center justify-center rounded-[40px] bg-destructive-surface text-primary">
                    <I_9f947d0 className="size-5" />
                  </span>
                  <span className="flex flex-1 flex-col gap-1.5">
                    <span className="font-satoshi text-sm font-medium text-secondary-foreground">
                      Card Funding
                    </span>
                    <span className="font-satoshi text-[11px] text-muted-foreground">
                      You can fund your card by adding funds to your wallet via
                      crypto or local currency
                    </span>
                  </span>
                </div>
                <div className="h-px w-full bg-border-light"></div>
              </div>
              <div className="flex w-full flex-col gap-2 lg:gap-4">
                <div className="flex items-start gap-2">
                  <span className="flex size-[46px] shrink-0 items-center justify-center rounded-[40px] bg-destructive-surface text-primary">
                    <I_75d5547 className="size-5" />
                  </span>
                  <span className="flex flex-1 flex-col gap-1.5">
                    <span className="font-satoshi text-sm font-medium text-secondary-foreground">
                      Card limits
                    </span>
                    <span className="font-satoshi text-[11px] text-muted-foreground">
                      There’s no limit to how much you can spend on your card.
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onStart}
              className="flex h-[50px] w-full items-center justify-center rounded-[64px] bg-primary px-6 py-3 font-satoshi text-sm text-white"
            >
              Get card
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function CreateForm({
  onBack,
  onCreated,
}: {
  onBack: () => void
  onCreated: (c: VCard) => void
}) {
  const { user, spend } = useApp()
  const [name, setName] = useState(user.full_name)
  const [useAccountMail, setUseAccountMail] = useState(true)
  const [email, setEmail] = useState(user.email)
  const [amount, setAmount] = useState("10")
  const [busy, setBusy] = useState(false)

  const fund = Number(amount) || 0
  const fundingFee = Math.round(fund * FUNDING_PERCENT) / 100
  const total =
    Math.round((fund + ISSUANCE_FEE + PROCESSING_FEE + fundingFee) * 100) / 100

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 3)
      return void toast.error("Enter the name to print on the card")
    if (!/\S+@\S+\.\S+/.test(useAccountMail ? user.email : email))
      return void toast.error("Enter a valid email address")
    if (fund < MIN_FUND)
      return void toast.error(`Minimum card funding is $${MIN_FUND}`)
    if (!spend(total))
      return void toast.error("Insufficient balance. Please fund your wallet.")
    setBusy(true)
    setTimeout(() => {
      onCreated({
        id: crypto.randomUUID(),
        holder: name.trim().toUpperCase(),
        email: useAccountMail ? user.email : email,
        number: `4${digits(3)} ${digits(4)} ${digits(4)} ${digits(4)}`,
        expiry: `${String(1 + Math.floor(Math.random() * 12)).padStart(2, "0")}/${new Date().getFullYear() + 3 - 2000}`,
        cvv: digits(3),
        balance: fund,
        frozen: false,
        createdAt: new Date().toISOString(),
      })
      toast.success("Virtual card created")
      setBusy(false)
    }, 900)
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Back button"
          onClick={onBack}
          className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:size-10 lg:size-12"
        >
          <I_7926f34 className="size-4 lg:size-5" />
        </button>
        <p className="font-satoshi text-lg font-bold text-foreground md:text-2xl lg:text-[32px]">
          Create Virtual USD Card
        </p>
      </div>
      <form
        onSubmit={submit}
        className="flex w-full flex-col gap-6 rounded-3xl bg-background md:p-6 lg:flex-row lg:items-start lg:p-9"
      >
        <div className="w-full lg:max-w-[380px]">
          <CardFace holder={name} />
        </div>
        <div className="flex w-full flex-1 flex-col gap-4">
          <div className="flex w-full flex-col gap-1.5">
            <label className="font-satoshi text-sm font-medium text-foreground">
              NAME ON CARD
            </label>
            <input
              maxLength={26}
              placeholder="Example: Elon Martins"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-border-light bg-background p-4 font-satoshi text-sm outline-none focus:border-primary"
            />
            <p className="font-satoshi text-[11px] text-muted-foreground"></p>
          </div>
          <div className="flex w-full flex-col gap-2"></div>
          <div className="flex w-full flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-satoshi text-sm font-medium text-foreground">
                Email
              </span>
              <span className="flex items-center gap-2.5">
                <span className="font-satoshi text-xs text-foreground">
                  Use current GoFlexa mail
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={useAccountMail}
                  onClick={() => setUseAccountMail((v) => !v)}
                  className={`relative h-5 w-11 shrink-0 rounded-full transition-colors ${
                    useAccountMail ? "bg-primary" : "bg-muted"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${
                      useAccountMail ? "left-[calc(100%-18px)]" : "left-0.5"
                    }`}
                  ></span>
                </button>
              </span>
            </div>
            {useAccountMail ? (
              <div className="w-full rounded-xl border border-border-light bg-background p-4 font-satoshi text-sm text-foreground">
                {user.email}
              </div>
            ) : (
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-border-light bg-background p-4 font-satoshi text-sm outline-none focus:border-primary"
              />
            )}
            <p className="font-satoshi text-[10px] text-info">
              NB: email is for notification and receipts
            </p>
          </div>
          <div className="flex w-full flex-col gap-2">
            <div className="flex items-center justify-between text-sm font-medium">
              <label className="font-satoshi font-medium text-foreground">
                Fund your card
              </label>
              <span className="font-satoshi font-medium text-primary">
                Balance: {money(user.balance)}
              </span>
            </div>
            <div className="flex items-center gap-1 rounded-xl border border-border-light p-4 font-satoshi text-sm text-foreground">
              <span>$</span>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-background outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setAmount(String(p))}
                  className={`rounded-full border px-3 py-2 font-satoshi text-sm ${
                    fund === p
                      ? "border-primary bg-destructive-surface text-primary"
                      : "border-border-light text-foreground"
                  }`}
                >
                  ${p}
                </button>
              ))}
            </div>
          </div>
          <div className="flex w-full flex-col gap-3 rounded-2xl bg-secondary p-4">
            {[
              ["Issuance fee", money(ISSUANCE_FEE)],
              ["Processing fee", money(PROCESSING_FEE)],
              [`Funding fee (${FUNDING_PERCENT}%)`, money(fundingFee)],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between gap-2 font-satoshi text-sm"
              >
                <span className="text-muted-foreground">{k}</span>
                <span className="text-foreground">{v}</span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-2 border-t border-border-light pt-3 font-satoshi text-sm font-bold">
              <span className="text-foreground">Total</span>
              <span className="text-primary">{money(total)}</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy || fund < 1}
            className="flex h-[50px] w-full items-center justify-center rounded-[64px] bg-primary px-6 py-3 font-satoshi text-sm text-white disabled:opacity-60"
          >
            {busy ? "Creating…" : "Create card"}
          </button>
        </div>
      </form>
    </div>
  )
}

function CardDashboard({
  card,
  onChange,
}: {
  card: VCard
  onChange: (c: VCard) => void
}) {
  const { user, spend } = useApp()
  const [reveal, setReveal] = useState(false)
  const [funding, setFunding] = useState(false)
  const [amount, setAmount] = useState("")

  const topUp = () => {
    const v = Number(amount)
    if (v < MIN_FUND)
      return void toast.error(`Minimum card funding is $${MIN_FUND}`)
    const total =
      Math.round((v + PROCESSING_FEE + (v * FUNDING_PERCENT) / 100) * 100) / 100
    if (!spend(total))
      return void toast.error("Insufficient balance. Please fund your wallet.")
    onChange({ ...card, balance: card.balance + v })
    toast.success(`Card funded with ${money(v)}`)
    setFunding(false)
    setAmount("")
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <p className="font-satoshi text-lg font-bold text-foreground md:text-2xl lg:text-[32px]">
        Virtual USD Card
      </p>
      <div className="flex w-full flex-col gap-6 rounded-3xl bg-background p-4 md:p-6 lg:flex-row lg:items-start lg:p-9">
        <div className="w-full lg:max-w-[380px]">
          <CardFace
            holder={card.holder}
            number={
              reveal ? card.number : `•••• •••• •••• ${card.number.slice(-4)}`
            }
            frozen={card.frozen}
          />
        </div>
        <div className="flex w-full flex-1 flex-col gap-4">
          <div className="rounded-2xl bg-secondary p-4">
            <p className="text-xs text-muted-foreground">Card balance</p>
            <p className="text-2xl font-bold text-foreground">
              {money(card.balance)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              ["Expiry", reveal ? card.expiry : "••/••"],
              ["CVV", reveal ? card.cvv : "•••"],
            ].map(([k, v]) => (
              <div
                key={k}
                className="rounded-xl border border-border-light p-3"
              >
                <p className="text-xs text-muted-foreground">{k}</p>
                <p className="font-medium text-foreground">{v}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="appBtn" onClick={() => setReveal((r) => !r)}>
              {reveal ? "Hide details" : "Show details"}
            </button>
            <button className="appOutlineBtn" onClick={() => setFunding(true)}>
              Fund card
            </button>
            <button
              className="appOutlineBtn"
              onClick={() => {
                onChange({ ...card, frozen: !card.frozen })
                toast.success(card.frozen ? "Card unfrozen" : "Card frozen")
              }}
            >
              {card.frozen ? "Unfreeze" : "Freeze"}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Receipts are sent to {card.email}
          </p>
        </div>
      </div>

      <Modal open={funding} onClose={() => setFunding(false)} width={400}>
        <div className="flex flex-col gap-4 p-6">
          <h3 className="text-xl font-bold text-foreground">Fund card</h3>
          <p className="text-xs text-muted-foreground">
            Wallet balance {money(user.balance)} · Fee {FUNDING_PERCENT}% +{" "}
            {money(PROCESSING_FEE)}
          </p>
          <div className="flex items-center gap-1 rounded-xl border border-border-light p-4 text-sm">
            <span>$</span>
            <input
              type="number"
              min="1"
              placeholder={`Min ${MIN_FUND}`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-background outline-none"
            />
          </div>
          <button className="appBtn w-full" onClick={topUp}>
            Fund card
          </button>
        </div>
      </Modal>
    </div>
  )
}

export function VirtualCardPage() {
  const [card, setCard] = useUserState<VCard | null>("vcard", null)
  const [creating, setCreating] = useState(false)

  if (card) return <CardDashboard card={card} onChange={setCard} />
  if (creating) {
    return (
      <CreateForm
        onBack={() => setCreating(false)}
        onCreated={(c) => {
          setCard(c)
          setCreating(false)
        }}
      />
    )
  }
  return <Landing onStart={() => setCreating(true)} />
}
