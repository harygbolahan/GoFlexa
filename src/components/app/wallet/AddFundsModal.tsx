import { useEffect, useState } from "react"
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
import { useApp } from "@/context/AppContext"

const CURRENCIES = [
  { code: "NGN", name: "Nigeria Naira", img: "/assets/wallet/ngn.png" },
  { code: "GHS", name: "Ghana Cedis", img: "/assets/wallet/ghs.png" },
  { code: "KES", name: "Kenya Shilling", img: "/assets/wallet/kes.png" },
  { code: "ZAR", name: "South African Rand", img: "/assets/wallet/zar.png" },
  { code: "XAF", name: "CFA Franc (BEAC)", img: "/assets/wallet/xaf.png" },
  { code: "XOF", name: "CFA Franc (BCEAO)", img: "/assets/wallet/xof.png" },
]

const COINS = [
  { code: "BTC", img: "/assets/wallet/btc.png" },
  { code: "USDT", img: "/assets/wallet/usdt.png" },
  { code: "USDC", img: "/assets/wallet/usdc.png" },
  { code: "ETH", img: "/assets/wallet/eth.png" },
  { code: "BNB", img: "/assets/wallet/bnb.png" },
  { code: "TRX", img: "/mock/ext/3cb107b180.png" },
  { code: "LTC", img: "/mock/ext/f629eb1c4d.png" },
  { code: "SOL", img: "/assets/wallet/sol.png" },
]

const MIN_DEPOSIT = 5
const MIN_CRYPTO_DEPOSIT = 10

const fakeAddress = (coin: string) =>
  `${coin === "BTC" ? "bc1q" : coin === "TRX" ? "T" : "0x"}${Array.from({ length: 34 }, () =>
    "abcdef0123456789"[Math.floor(Math.random() * 16)]
  ).join("")}`

interface AddFundsModalProps {
  open: boolean
  onClose: () => void
}

export function AddFundsModal({ open, onClose }: AddFundsModalProps) {
  const { deposit } = useApp()
  const [mode, setMode] = useState<"local" | "crypto">("local")
  const [currency, setCurrency] = useState("NGN")
  const [coin, setCoin] = useState("SOL")
  const [amount, setAmount] = useState("")
  const [address, setAddress] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setMode("local")
      setAmount("")
      setBusy(false)
    }
  }, [open])

  const value = Number(amount)

  const continueLocal = () => {
    if (!value || value < MIN_DEPOSIT) {
      return void toast.error(`Minimum deposit is $${MIN_DEPOSIT}`)
    }
    setBusy(true)
    toast.info("Redirecting to payment provider…")
    setTimeout(() => {
      deposit(value, `From ${currency === "NGN" ? "bank" : currency + " wallet"}`)
      toast.success(`$${value.toFixed(2)} added to your wallet`)
      setBusy(false)
      onClose()
    }, 1200)
  }

  const makeCryptoPayment = () => {
    setAddress((a) => ({ ...a, [coin]: fakeAddress(coin) }))
    toast.success(`${coin} wallet address generated`)
  }

  const confirmCrypto = () => {
    deposit(MIN_CRYPTO_DEPOSIT, `${coin} transfer`)
    toast.success(`Payment detected. $${MIN_CRYPTO_DEPOSIT.toFixed(2)} added to your wallet`)
    onClose()
  }

  return (
    <AntModal
      open={open}
      onCancel={onClose}
      centered
      footer={null}
      destroyOnHidden
      width={mode === "local" ? 586 : 356}
      className="remove-modal-padding"
      closeIcon={<I_4b26f89 />}
      title={<h1 className="title text-xl"></h1>}
    >
      <div className="relative flex max-h-[85dvh] w-full flex-col gap-3.5 overflow-y-auto px-4 md:gap-4 md:px-7 md:py-2">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="flex size-[36px] shrink-0 items-center justify-center rounded-lg bg-accent sm:size-[46px]">
            <I_2c01834 className="size-5 text-primary sm:size-6" />
          </div>
          <div className="flex flex-col sm:gap-1">
            <h2 className="font-satoshi text-sm font-bold text-foreground sm:text-base md:text-2xl">
              Add Funds
            </h2>
            <p className="font-satoshi text-xs text-muted-foreground sm:text-sm md:text-base">
              Fund your wallet securely
            </p>
          </div>
        </div>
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
              onClick={() => setMode(key)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-[16px] py-1.5 font-satoshi text-[11px] font-bold transition-all sm:py-2 sm:text-xs md:py-4 md:text-base ${
                mode === key
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-4 md:size-6" />
              {label}
            </button>
          ))}
        </div>

        {mode === "local" ? (
          <div className="flex w-full flex-col gap-2.5 sm:gap-4">
            <div className="flex flex-col gap-1.5 sm:gap-4">
              <div className="flex items-center justify-between">
                <p className="font-satoshi text-[13px] font-bold text-foreground sm:text-[16px]">
                  Select currency
                </p>
                <p className="font-satoshi text-[10px] text-muted-foreground sm:text-xs">
                  One currency per deposit
                </p>
              </div>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-4 sm:gap-y-2">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`flex h-auto min-h-[42px] items-center justify-center gap-1.5 rounded-[10px] border px-1.5 py-1 transition-all sm:min-h-[61px] ${
                      currency === c.code
                        ? "border-primary bg-destructive-surface shadow-[0px_4px_25.6px_rgba(169,174,177,0.2)]"
                        : "border-card-border bg-background shadow-[0px_4px_51.2px_0px_rgba(169,174,177,0.2)]"
                    }`}
                  >
                    <img
                      src={c.img}
                      alt={c.code}
                      className="size-[16px] shrink-0 rounded-full object-cover sm:size-[22px] md:size-[41px]"
                    />
                    <div className="flex flex-col items-start gap-0 text-left">
                      <span className="font-satoshi text-[11px] font-bold text-foreground sm:text-[14px]">
                        {c.code}
                      </span>
                      <span className="hidden font-satoshi text-[7.5px] leading-tight text-muted-foreground sm:block sm:text-[8px]">
                        {c.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-1.5 sm:gap-4">
              <p className="font-satoshi text-[13px] font-bold text-foreground">Amount</p>
              <div className="flex flex-col items-center justify-center gap-2 border-b border-card-border px-2.5 pb-2.5 sm:px-4 sm:pb-4">
                <div className="flex flex-col items-center gap-0.5 text-foreground">
                  <div className="flex items-baseline gap-1">
                    <span className="font-satoshi text-lg font-bold text-muted-foreground sm:text-xl">
                      $
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder="0"
                      value={amount}
                      onChange={(e) => {
                        const v = e.target.value
                        if (/^\d*\.?\d{0,2}$/.test(v)) setAmount(v)
                      }}
                      className="h-[36px] w-[120px] bg-transparent text-center font-satoshi text-[28px] leading-none font-bold text-foreground outline-none placeholder:text-muted-foreground/30 sm:h-[48px] sm:text-[40px]"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-1.5 rounded-[10px] border border-primary bg-destructive-surface p-2.5 sm:p-[14px]">
              <I_081f019 className="mt-0.5 size-4.5 shrink-0 text-primary sm:size-6" />
              <div className="flex flex-col gap-0.5 text-[10.5px] sm:text-xs">
                <p className="font-satoshi font-bold text-foreground">Secured and Trusted</p>
                <p className="font-satoshi text-foreground">
                  Your funds are protected with a bank level security and processed through a
                  licensed payment partner
                </p>
              </div>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                disabled={!value || busy}
                onClick={continueLocal}
                className="w-full rounded-[75px] bg-primary py-2.5 font-satoshi text-[13px] font-medium text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:py-4 sm:text-[14px]"
              >
                {busy ? "Processing…" : "Continue to payment"}
              </button>
              <div className="flex items-center gap-1 text-foreground">
                <I_2165eca />
                <p className="font-satoshi text-[9px] sm:text-[10px]">
                  You will be redirected to a secure service provider
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-4">
            <div className="flex w-full flex-col gap-5">
              <div className="flex flex-col gap-3">
                <p className="font-satoshi text-base font-bold text-foreground">
                  Select a cryptocurrency
                </p>
                <div className="grid grid-cols-4 gap-x-2 gap-y-2 md:gap-x-3">
                  {COINS.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCoin(c.code)}
                      className={`flex h-14 flex-col items-center justify-center gap-1 rounded-[14px] border px-1 py-1.5 transition-all hover:border-primary/50 md:h-16 ${
                        coin === c.code
                          ? "border-primary bg-accent shadow-[0px_4px_25.6px_rgba(169,174,177,0.2)]"
                          : "border-card-border bg-background shadow-[0px_4px_51.2px_0px_rgba(169,174,177,0.2)]"
                      }`}
                    >
                      <img
                        src={c.img}
                        alt={c.code}
                        className="size-5 shrink-0 rounded-full object-cover md:size-6"
                      />
                      <div className="flex w-full min-w-0 flex-col items-center justify-center gap-px overflow-hidden text-center leading-tight">
                        <span className="max-w-full truncate font-satoshi text-[11px] font-bold text-foreground md:text-xs">
                          {c.code}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-4 rounded-[16px] border border-card-border bg-background p-4">
                <div className="flex flex-col items-center gap-3 py-2 text-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
                    <I_2c01834 className="size-6" />
                  </div>
                  {address[coin] ? (
                    <>
                      <div className="flex flex-col gap-1">
                        <p className="font-satoshi text-sm font-bold text-foreground">
                          Your {coin} deposit address
                        </p>
                        <p className="font-satoshi text-xs break-all text-muted-foreground">
                          {address[coin]}
                        </p>
                        <p className="font-satoshi text-xs text-muted-foreground">
                          Minimum deposit ${MIN_CRYPTO_DEPOSIT}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(address[coin])
                          toast.success("Address copied")
                        }}
                        className="w-full rounded-lg border border-border py-3 font-satoshi text-sm font-bold text-foreground transition-colors hover:bg-muted"
                      >
                        Copy address
                      </button>
                      <button
                        type="button"
                        onClick={confirmCrypto}
                        className="w-full rounded-lg bg-primary py-3 font-satoshi text-sm font-bold text-white transition-opacity hover:opacity-90"
                      >
                        I have sent the payment
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-col gap-1">
                        <p className="font-satoshi text-sm font-bold text-foreground">
                          No {coin} wallet yet
                        </p>
                        <p className="font-satoshi text-xs text-muted-foreground">
                          Click ‘Make Payment’ to generate a wallet address.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={makeCryptoPayment}
                        className="w-full rounded-lg bg-primary py-3 font-satoshi text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Make Payment
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AntModal>
  )
}
