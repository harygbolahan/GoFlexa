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
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { ApiError, errorMessage } from "@/lib/api/client"
import { emailVerificationRequired, usePublicConfig } from "@/lib/api/config"
import { formatMoney, walletApi, type FundingMethod } from "@/lib/api/wallet"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"

/** Icons we ship; anything else an admin enables shows its code instead. */
const CURRENCY_INFO: Record<string, { name: string; img?: string }> = {
  USD: { name: "US Dollar" },
  NGN: { name: "Nigeria Naira", img: "/assets/wallet/ngn.png" },
  GHS: { name: "Ghana Cedis", img: "/assets/wallet/ghs.png" },
  KES: { name: "Kenya Shilling", img: "/assets/wallet/kes.png" },
  XAF: { name: "CFA Franc (BEAC)", img: "/assets/wallet/xaf.png" },
  XOF: { name: "CFA Franc (BCEAO)", img: "/assets/wallet/xof.png" },
  MWK: { name: "Malawi Kwacha" },
  RWF: { name: "Rwanda Franc" },
  TZS: { name: "Tanzania Shilling" },
  UGX: { name: "Uganda Shilling" },
  ZMW: { name: "Zambia Kwacha" },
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
      {open && <AddFunds />}
    </AntModal>
  )
}

function AddFunds() {
  const { user } = useAuth()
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
        setMode(local ? "local" : "crypto")
        setCurrency(local?.currencies[0] ?? "USD")
      },
      (err) => live && setLoadError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [])

  const header = (
    <div className="flex items-start gap-3 sm:gap-4">
      <div className="flex size-[36px] shrink-0 items-center justify-center rounded-lg bg-accent sm:size-[46px]">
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
    <p className="rounded-[16px] border border-card-border p-6 text-center font-satoshi text-sm text-muted-foreground">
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
  const depositCurrency = mode === "crypto" ? "USD" : currency
  const fee = feeText(method)
  const value = Number(amount)

  const submit = async () => {
    if (!value) return setAmountError("Enter an amount")
    if (depositCurrency === "USD") {
      if (value < Number(method.min_usd.amount)) return setAmountError(`Minimum deposit is ${formatMoney(method.min_usd)}`)
      if (value > Number(method.max_usd.amount)) return setAmountError(`Maximum deposit is ${formatMoney(method.max_usd)}`)
    }
    setAmountError(undefined)
    setBusy(true)
    try {
      const deposit = await walletApi.createDeposit({
        gateway: method.gateway,
        amount,
        currency: depositCurrency,
        // The backend matches the coin upper-cased and the network lower-cased.
        ...(mode === "crypto" && coin
          ? { coin: coin.currency.toUpperCase(), network: coin.network.toLowerCase() }
          : {}),
      })
      if (!deposit.checkout_url) throw new Error("The payment page isn't available. Please try again.")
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

  const amountInput = (
    <div className="flex flex-col gap-1.5 sm:gap-4">
      <p className="font-satoshi text-[13px] font-bold text-foreground">Amount</p>
      <div className="flex flex-col items-center justify-center gap-2 border-b border-card-border px-2.5 pb-2.5 sm:px-4 sm:pb-4">
        <div className="flex items-baseline gap-1 text-foreground">
          <span className="font-satoshi text-lg font-bold text-muted-foreground sm:text-xl">
            {depositCurrency === "USD" ? "$" : depositCurrency}
          </span>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0"
            aria-label="Amount"
            value={amount}
            onChange={(e) => {
              const v = e.target.value
              if (/^\d{0,10}(\.\d{0,2})?$/.test(v)) {
                setAmount(v)
                setAmountError(undefined)
              }
            }}
            className="h-[36px] w-[160px] bg-transparent text-center font-satoshi text-[28px] leading-none font-bold text-foreground outline-none placeholder:text-muted-foreground/30 sm:h-[48px] sm:text-[40px]"
          />
        </div>
        <p className="text-center font-satoshi text-[11px] text-muted-foreground sm:text-xs">
          Min {formatMoney(method.min_usd)} · Max {formatMoney(method.max_usd)}
          {depositCurrency !== "USD" && " (converted at our rate)"}
        </p>
        {amountError && <p className="text-center text-xs text-destructive">{amountError}</p>}
      </div>
    </div>
  )

  return shell(
    <>
      {modes.length > 1 && (
        <div className="flex items-center gap-2 rounded-[24px] bg-gray20 p-1.5 sm:p-2">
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

      {mode === "local" ? (
        <div className="flex flex-col gap-1.5 sm:gap-4">
          <div className="flex items-center justify-between">
            <p className="font-satoshi text-[13px] font-bold text-foreground sm:text-[16px]">Select currency</p>
            <p className="font-satoshi text-[10px] text-muted-foreground sm:text-xs">One currency per deposit</p>
          </div>
          <div className="grid grid-cols-3 gap-1.5 sm:gap-4 sm:gap-y-2">
            {method.currencies.map((code) => {
              const info = CURRENCY_INFO[code] ?? { name: code }
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setCurrency(code)
                    setAmountError(undefined)
                  }}
                  className={`flex h-auto min-h-[42px] items-center justify-center gap-1.5 rounded-[10px] border px-1.5 py-1 transition-all sm:min-h-[61px] ${
                    currency === code
                      ? "border-primary bg-destructive-surface shadow-[0px_4px_25.6px_rgba(169,174,177,0.2)]"
                      : "border-card-border bg-background shadow-[0px_4px_51.2px_0px_rgba(169,174,177,0.2)]"
                  }`}
                >
                  <CodeBadge code={code} img={info.img} className="size-[16px] sm:size-[22px] md:size-[41px]" />
                  <div className="flex flex-col items-start gap-0 text-left">
                    <span className="font-satoshi text-[11px] font-bold text-foreground sm:text-[14px]">{code}</span>
                    <span className="hidden font-satoshi text-[8px] leading-tight text-muted-foreground sm:block">
                      {info.name}
                    </span>
                  </div>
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

      {amountInput}

      <div className="flex items-start gap-1.5 rounded-[10px] border border-primary bg-destructive-surface p-2.5 sm:p-[14px]">
        <I_081f019 className="mt-0.5 size-4.5 shrink-0 text-primary sm:size-6" />
        <div className="flex flex-col gap-0.5 text-[10.5px] sm:text-xs">
          <p className="font-satoshi font-bold text-foreground">Secured and Trusted</p>
          <p className="font-satoshi text-foreground">
            You&apos;ll pay on {method.label}&apos;s secure page. Your wallet is credited once they confirm the payment.
            {fee && ` ${fee}`}
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <button
          type="button"
          disabled={!value || busy}
          onClick={() => void submit()}
          className="flex w-full items-center justify-center rounded-[75px] bg-primary py-2.5 font-satoshi text-[13px] font-medium text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:py-4 sm:text-[14px]"
        >
          {busy ? <Spinner /> : "Continue to payment"}
        </button>
        <div className="flex items-center gap-1 text-foreground">
          <I_2165eca />
          <p className="font-satoshi text-[9px] sm:text-[10px]">You will be redirected to a secure service provider</p>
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
