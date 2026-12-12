import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Modal as AntModal } from "antd"
import { toast } from "react-toastify"
import {
  I_081f019,
  I_2165eca,
  I_2c01834,
  I_4b26f89,
  I_a5d890c,
  I_e26fd51,
} from "@/components/icons/gen"
import { Flag } from "@/components/app/Flag"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { useAuth } from "@/context/AuthContext"
import { ApiError, errorMessage } from "@/lib/api/client"
import { emailVerificationRequired, usePublicConfig } from "@/lib/api/config"
import { formatMoney, walletApi, type DepositQuote, type FundingMethod } from "@/lib/api/wallet"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"
import { payWithBachs, preloadBachs } from "@/lib/bachsCheckout"
import { depositsChanged } from "@/lib/depositWatch"

/** Name and flag (ISO country) per currency; an unknown one shows its code. */
const CURRENCY_INFO: Record<string, { name: string; iso?: string }> = {
  USD: { name: "US Dollar", iso: "us" },
  NGN: { name: "Nigeria Naira", iso: "ng" },
  GHS: { name: "Ghana Cedis", iso: "gh" },
  KES: { name: "Kenya Shilling", iso: "ke" },
  XAF: { name: "CFA Franc (BEAC)", iso: "cm" },
  XOF: { name: "CFA Franc (BCEAO)", iso: "sn" },
  MWK: { name: "Malawi Kwacha", iso: "mw" },
  RWF: { name: "Rwanda Franc", iso: "rw" },
  TZS: { name: "Tanzania Shilling", iso: "tz" },
  UGX: { name: "Uganda Shilling", iso: "ug" },
  ZMW: { name: "Zambia Kwacha", iso: "zm" },
  ZAR: { name: "South African Rand", iso: "za" },
}

/** What to put in front of a local amount; anything else shows its code. */
const CURRENCY_SYMBOL: Record<string, string> = {
  NGN: "₦",
  GHS: "GH₵",
  KES: "KSh ",
  ZAR: "R",
  XAF: "FCFA ",
  XOF: "CFA ",
  RWF: "RF ",
  TZS: "TSh ",
  UGX: "USh ",
  ZMW: "K",
  MWK: "MK ",
}

/** "₦16,100" for big amounts, "GH₵14.02" for small ones; USD keeps its cents. */
function formatPay(amount: string, currency: string): string {
  const n = Number(amount)
  const digits = currency === "USD" || n < 100 ? 2 : 0
  const text = n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })
  if (currency === "USD") return `$${text}`
  return `${CURRENCY_SYMBOL[currency] ?? `${currency} `}${text}`
}

const COIN_IMG: Record<string, string> = {
  BTC: "/assets/wallet/btc.png",
  USDT: "/assets/wallet/usdt.png",
  USDC: "/assets/wallet/usdc.png",
  ETH: "/assets/wallet/eth.png",
  BNB: "/assets/wallet/bnb.png",
  TRX: "/mock/ext/3cb107b180.png",
  LTC: "/mock/ext/f629eb1c4d.png",
  SOL: "/assets/wallet/sol.png",
}

type Mode = "local" | "crypto"
const MODE_GATEWAY = { local: "bachs", crypto: "cryptomus" } as const

function CodeBadge({ code, img, className }: { code: string; img?: string; className: string }) {
  return img ? (
    <img src={img} alt={code} className={`${className} shrink-0 rounded-full object-cover`} />
  ) : (
    <span
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-accent text-[8px] font-bold text-primary`}
    >
      {code.slice(0, 3)}
    </span>
  )
}

function feeText(method: FundingMethod): string | null {
  const value = Number(method.fee.value)
  if (!value) return null
  return method.fee.type === "percent"
    ? `A ${value}% fee is taken from the amount received.`
    : `A $${value.toFixed(2)} fee is taken from the amount received.`
}

interface AddFundsModalProps {
  open: boolean
  onClose: () => void
}

export function AddFundsModal({ open, onClose }: AddFundsModalProps) {
  return (
    <AntModal
      open={open}
      onCancel={onClose}
      centered
      footer={null}
      destroyOnHidden
      width={560}
      className="remove-modal-padding"
      closeIcon={<I_4b26f89 />}
      title={<h1 className="title text-xl"></h1>}
    >
      {open && <AddFunds onClose={onClose} />}
    </AntModal>
  )
}

function AddFunds({ onClose }: { onClose: () => void }) {
  const { user } = useAuth()
  const { refreshWallet } = useApp()
  const config = usePublicConfig()
  const [methods, setMethods] = useState<FundingMethod[] | null>(null)
  const [loadError, setLoadError] = useState<string>()
  const [mode, setMode] = useState<Mode>("local")
  const [currency, setCurrency] = useState("")
  const [coin, setCoin] = useState<{ currency: string; network: string } | null>(null)
  const [amount, setAmount] = useState("")
  const [amountError, setAmountError] = useState<string>()
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let live = true
    walletApi.methods().then(
      (list) => {
        if (!live) return
        setMethods(list)
        const local = list.find((m) => m.gateway === "bachs")
        // Warm up the payment popup while the user types.
        if (local) preloadBachs()
        setMode(local ? "local" : "crypto")
        setCurrency(local?.currencies[0] ?? "USD")
      },
      (err) => live && setLoadError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [])

  const method0 = methods?.find((m) => m.gateway === MODE_GATEWAY[mode]) ?? methods?.[0]
  const quoteCurrency = mode === "crypto" ? "USD" : currency
  const typed = Number(amount)
  const quotable =
    !!method0 &&
    typed >= Number(method0.min_usd.amount) &&
    typed <= Number(method0.max_usd.amount)
  const quoteKey = `${method0?.gateway}:${quoteCurrency}:${amount}`
  const [quote, setQuote] = useState<{ key: string; data?: DepositQuote; error?: string }>()

  // What the user will pay for that many dollars, fee included: re-asked as they type.
  useEffect(() => {
    if (!method0 || !quotable) return
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => {
      walletApi.quote(method0.gateway, amount, quoteCurrency, ctrl.signal).then(
        (data) => setQuote({ key: quoteKey, data }),
        (err) => !ctrl.signal.aborted && setQuote({ key: quoteKey, error: errorMessage(err) })
      )
    }, 350)
    return () => {
      window.clearTimeout(timer)
      ctrl.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey, quotable])
  const currentQuote = quotable && quote?.key === quoteKey ? quote : undefined

  const header = (
    <div className="flex items-start gap-3 sm:gap-4">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent sm:size-[46px]">
        <I_2c01834 className="size-5 text-primary sm:size-6" />
      </div>
      <div className="flex flex-col sm:gap-1">
        <h2 className="font-satoshi text-sm font-bold text-foreground sm:text-base md:text-2xl">Add Funds</h2>
        <p className="font-satoshi text-xs text-muted-foreground sm:text-sm md:text-base">Fund your wallet securely</p>
      </div>
    </div>
  )

  const shell = (body: React.ReactNode) => (
    <div className="relative flex max-h-[85dvh] w-full flex-col gap-3.5 overflow-y-auto px-4 pb-4 md:gap-4 md:px-7 md:py-2 md:pb-6">
      {header}
      {body}
    </div>
  )

  const notice = (text: React.ReactNode) => (
    <p className="rounded-2xl border border-card-border p-6 text-center font-satoshi text-sm text-muted-foreground">
      {text}
    </p>
  )

  if (user && !user.email_verified && emailVerificationRequired(config)) {
    return shell(
      notice(
        <>
          Verify your email address before adding funds.{" "}
          <Link
            to={VERIFY_EMAIL_PATH}
            state={{ send: true, from: "/account/wallet" }}
            className="font-medium text-primary hover:underline"
          >
            Verify now
          </Link>
        </>
      )
    )
  }
  if (loadError) return shell(notice(loadError))
  if (!methods) {
    return shell(
      <div className="flex justify-center py-10 text-primary">
        <Spinner className="size-8" />
      </div>
    )
  }
  if (methods.length === 0) return shell(notice("Deposits are unavailable right now. Please check back later."))

  const method = methods.find((m) => m.gateway === MODE_GATEWAY[mode]) ?? methods[0]
  const modes = (["local", "crypto"] as const).filter((m) => methods.some((x) => x.gateway === MODE_GATEWAY[m]))
  const depositCurrency = quoteCurrency
  const fee = feeText(method)
  const value = typed

  const submit = async () => {
    if (!value) return setAmountError("Enter an amount")
    if (value < Number(method.min_usd.amount)) return setAmountError(`Minimum deposit is ${formatMoney(method.min_usd)}`)
    if (value > Number(method.max_usd.amount)) return setAmountError(`Maximum deposit is ${formatMoney(method.max_usd)}`)
    setAmountError(undefined)
    setBusy(true)
    try {
      const deposit = await walletApi.createDeposit({
        gateway: method.gateway,
        usd_amount: amount,
        currency: depositCurrency,
        // The backend matches the coin upper-cased and the network lower-cased.
        ...(mode === "crypto" && coin
          ? { coin: coin.currency.toUpperCase(), network: coin.network.toLowerCase() }
          : {}),
      })
      if (!deposit.checkout_url) throw new Error("The payment page isn't available. Please try again.")
      depositsChanged()
      if (deposit.gateway === "bachs") {
        // Pay in the Bachs popup over this page; this form closes once it's up.
        await payWithBachs(
          deposit,
          () => {
            void refreshWallet()
            depositsChanged()
          },
          onClose
        )
        return
      }
      toast.info("Taking you to the secure payment page…")
      window.location.assign(deposit.checkout_url)
    } catch (err) {
      setBusy(false)
      if (err instanceof ApiError && (err.field("amount") || err.field("currency"))) {
        setAmountError(err.field("amount") ?? err.field("currency"))
      } else {
        toast.error(errorMessage(err, "Unable to start the deposit"))
      }
    }
  }

  const payLine = currentQuote?.data ? (
    <>
      You&apos;ll pay {depositCurrency === "USD" ? "" : "about "}
      <span className="font-bold text-foreground">{formatPay(currentQuote.data.pay.amount, depositCurrency)}</span>
    </>
  ) : currentQuote?.error ? (
    currentQuote.error
  ) : quotable ? (
    <span className="inline-flex items-center gap-1.5">
      <Spinner className="size-3" /> Working out the price…
    </span>
  ) : (
    `Enter ${formatMoney(method.min_usd)} to ${formatMoney(method.max_usd)}`
  )
  const quotedFee = currentQuote?.data && Number(currentQuote.data.fee.amount) > 0 ? currentQuote.data.fee : null

  const amountInput = (
    <div className="flex flex-col items-center justify-center gap-2 rounded-[20px] bg-gray20 px-3 py-5 sm:py-7">
      <div className="flex items-baseline gap-1 text-foreground">
        <span className="font-satoshi text-2xl font-bold text-muted-foreground sm:text-3xl">$</span>
        <input
          type="text"
          inputMode="decimal"
          placeholder="0"
          aria-label="Amount in US dollars"
          value={amount}
          onChange={(e) => {
            const v = e.target.value
            if (/^\d{0,10}(\.\d{0,2})?$/.test(v)) {
              setAmount(v)
              setAmountError(undefined)
            }
          }}
          className="h-11 w-42.5 bg-transparent text-center font-satoshi text-[34px] leading-none font-bold text-foreground outline-none placeholder:text-muted-foreground/30 sm:h-[56px] sm:text-[48px]"
        />
      </div>
      <p aria-live="polite" className="text-center font-satoshi text-xs text-muted-foreground sm:text-sm">
        {payLine}
      </p>
      {quotedFee && (
        <p className="text-center font-satoshi text-[11px] text-muted-foreground">
          Includes a {formatMoney(quotedFee)} fee, so {formatMoney(currentQuote?.data?.receive)} lands in your wallet
        </p>
      )}
      {amountError && <p className="text-center text-xs text-destructive">{amountError}</p>}
    </div>
  )

  return shell(
    <>
      {modes.length > 1 && (
        <div className="flex items-center gap-2 rounded-3xl bg-gray20 p-1.5 sm:p-2">
          {(
            [
              ["local", "Local", I_e26fd51],
              ["crypto", "Crypto", I_a5d890c],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMode(key)
                setAmountError(undefined)
              }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-[16px] py-1.5 font-satoshi text-[11px] font-bold transition-all sm:py-2 sm:text-xs md:py-4 md:text-base ${
                mode === key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-4 md:size-6" />
              {label}
            </button>
          ))}
        </div>
      )}

      {amountInput}

      {mode === "local" ? (
        <div className="flex flex-col gap-2 sm:gap-3">
          <p className="font-satoshi text-[13px] font-bold text-foreground sm:text-[16px]">Pay in</p>
          <div className="grid grid-cols-3 gap-2">
            {method.currencies.map((code) => {
              const info = CURRENCY_INFO[code] ?? { name: code }
              return (
                <button
                  key={code}
                  type="button"
                  title={info.name}
                  aria-pressed={currency === code}
                  onClick={() => {
                    setCurrency(code)
                    setAmountError(undefined)
                  }}
                  className={`flex items-center gap-2 rounded-full py-1.5 pr-2 pl-1.5 font-satoshi text-[13px] font-bold transition-all sm:text-[14px] ${
                    currency === code
                      ? "bg-foreground text-background"
                      : "bg-gray20 text-foreground hover:bg-gray20/70"
                  }`}
                >
                  <Flag iso={info.iso} size={32} className="size-7 sm:size-8" />
                  {code}
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="font-satoshi text-[13px] font-bold text-foreground sm:text-[16px]">Pay with</p>
            <p className="font-satoshi text-[10px] text-muted-foreground sm:text-xs">Optional</p>
          </div>
          <div className="grid grid-cols-4 gap-2 md:gap-3">
            <CoinButton label="Any coin" active={coin === null} onClick={() => setCoin(null)} />
            {(method.coins ?? []).map((c) => (
              <CoinButton
                key={`${c.currency}-${c.network}`}
                label={c.currency}
                sub={c.network}
                img={COIN_IMG[c.currency.toUpperCase()]}
                active={coin?.currency === c.currency && coin.network === c.network}
                onClick={() => setCoin(c)}
              />
            ))}
          </div>
          {!(method.coins ?? []).length && (
            <p className="font-satoshi text-xs text-muted-foreground">You&apos;ll pick a coin on the payment page.</p>
          )}
        </div>
      )}

      {/* The button comes before the reassurance box so short phones don't cut it off. */}
      <div className="flex flex-col items-center gap-1.5">
        <button
          type="button"
          disabled={!value || busy}
          onClick={() => void submit()}
          className="flex w-full items-center justify-center rounded-[75px] bg-primary py-2.5 font-satoshi text-[13px] font-medium text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:py-4 sm:text-[14px]"
        >
          {busy ? <Spinner /> : value ? `Add ${formatMoney({ amount, currency: "USD" })}` : "Continue to payment"}
        </button>
        <div className="flex items-center gap-1 text-foreground">
          <I_2165eca />
          <p className="font-satoshi text-[9px] sm:text-[10px]">
            {mode === "local"
              ? "Payment opens in a secure window on this page"
              : "You will be redirected to a secure service provider"}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-start gap-1.5 rounded-[10px] border border-primary bg-destructive-surface p-2.5 sm:p-[14px]">
        <I_081f019 className="mt-0.5 size-4.5 shrink-0 text-primary sm:size-6" />
        <div className="flex flex-col gap-0.5 text-[10.5px] sm:text-xs">
          <p className="font-satoshi font-bold text-foreground">Secured and Trusted</p>
          <p className="font-satoshi text-foreground">
            You&apos;ll pay on {method.label}&apos;s secure page. Your wallet is credited once they confirm the payment.
            {fee && ` ${fee}`}
          </p>
        </div>
      </div>
    </>
  )
}

function CoinButton({
  label,
  sub,
  img,
  active,
  onClick,
}: {
  label: string
  sub?: string
  img?: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-16 flex-col items-center justify-center gap-1 rounded-[14px] border px-1 py-1.5 transition-all hover:border-primary/50 ${
        active
          ? "border-primary bg-accent shadow-[0px_4px_25.6px_rgba(169,174,177,0.2)]"
          : "border-card-border bg-background shadow-[0px_4px_51.2px_0px_rgba(169,174,177,0.2)]"
      }`}
    >
      {sub !== undefined && <CodeBadge code={label} img={img} className="size-5 md:size-6" />}
      <span className="max-w-full truncate font-satoshi text-[11px] font-bold text-foreground md:text-xs">{label}</span>
      {sub && <span className="max-w-full truncate font-satoshi text-[9px] text-muted-foreground uppercase">{sub}</span>}
    </button>
  )
}
