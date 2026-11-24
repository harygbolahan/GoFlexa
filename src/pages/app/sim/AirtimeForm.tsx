import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import { I_1daae43 } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { ApiError, errorMessage } from "@/lib/api/client"
import { usePublicConfig } from "@/lib/api/config"
import {
  airtimeApi,
  detectNetwork,
  formatNgPhone,
  normalizeNgPhone,
  type AirtimeInfo,
  type DataOrder,
} from "@/lib/api/data"
import { formatMoney, toNumber, type ApiMoney } from "@/lib/api/wallet"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"

const QUICK = [100, 200, 500, 1000, 2000, 5000]

/**
 * Airtime top-ups: a Nigerian number, its network, an amount in naira and
 * the live USD price. Shares the data order view for the result.
 */
export function AirtimeForm({ info, onBought }: { info: AirtimeInfo; onBought: (order: DataOrder) => void }) {
  const { user, wallet, refreshWallet } = useApp()
  const config = usePublicConfig()
  const requirePrefixMatch = config?.data?.require_prefix_match ?? false
  const networks = info.networks

  const [phone, setPhone] = useState("")
  const [phoneError, setPhoneError] = useState<string>()
  const [networkId, setNetworkId] = useState<number | null>(null)
  const [amountText, setAmountText] = useState("")
  const [price, setPrice] = useState<ApiMoney | null>(null)
  const [pricedFor, setPricedFor] = useState("")
  const [priceError, setPriceError] = useState<string>()
  const [confirming, setConfirming] = useState(false)
  const [buying, setBuying] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())

  const amount = Number(amountText) || 0
  const inRange = amount >= info.min && amount <= info.max
  const network = networks.find((n) => n.id === networkId) ?? null
  const normalized = normalizeNgPhone(phone)
  const mismatch = !!normalized && !!network && !network.prefixes.some((p) => normalized.startsWith(p))
  const priceKey = `${networkId}:${amount}`
  const pricing = inRange && networkId !== null && pricedFor !== priceKey
  const short = !!price && pricedFor === priceKey && toNumber(price) > toNumber(wallet?.balance)
  const ready =
    !!normalized && !!network && inRange && !!price && pricedFor === priceKey && !short && !(mismatch && requirePrefixMatch) && !!user.uuid

  useEffect(() => {
    if (!inRange || networkId === null) return
    const ctrl = new AbortController()
    const key = `${networkId}:${amount}`
    const id = window.setTimeout(() => {
      airtimeApi.price(networkId, amount, ctrl.signal).then(
        (q) => {
          setPrice(q.price)
          setPriceError(undefined)
          setPricedFor(key)
        },
        (err) => {
          if (ctrl.signal.aborted) return
          setPrice(null)
          setPriceError(errorMessage(err))
          setPricedFor(key)
        }
      )
    }, 300)
    return () => {
      window.clearTimeout(id)
      ctrl.abort()
    }
  }, [networkId, amount, inRange])

  const onPhone = (value: string) => {
    const next = value.replace(/[^\d\s+-]/g, "")
    setPhone(next)
    setPhoneError(undefined)
    const before = detectNetwork(phone, networks)
    const after = detectNetwork(next, networks)
    if (after && after.id !== before?.id) setNetworkId(after.id)
  }

  const proceed = () => {
    if (!normalized) return setPhoneError("Enter a valid Nigerian mobile number, e.g. 0803 123 4567.")
    setConfirming(true)
  }

  const buy = async () => {
    if (!normalized || !network || !price) return
    setBuying(true)
    try {
      const order = await airtimeApi.buy(network.id, normalized, amount, price.amount, idempotencyKey)
      setIdempotencyKey(crypto.randomUUID())
      void refreshWallet()
      setConfirming(false)
      setAmountText("")
      onBought(order)
    } catch (err) {
      if (err instanceof ApiError && err.code === "PRICE_CHANGED") {
        const total = err.field("total")
        if (total) setPrice({ ...price, amount: total })
        setIdempotencyKey(crypto.randomUUID())
        toast.warning(err.message)
      } else if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        setConfirming(false)
        toast.error(
          <span>
            {err.message}{" "}
            <Link to={VERIFY_EMAIL_PATH} state={{ send: true, from: "/sim?tab=airtime" }} className="underline">
              Verify now
            </Link>
          </span>
        )
      } else if (err instanceof ApiError && err.field("phone")) {
        setConfirming(false)
        setPhoneError(err.field("phone"))
      } else {
        setConfirming(false)
        toast.error(errorMessage(err))
      }
    } finally {
      setBuying(false)
    }
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="airtime-phone" className="text-sm font-medium text-foreground">
          Phone number
        </label>
        <div className={`flex items-center rounded-lg border bg-background ${phoneError ? "border-destructive" : "border-border-light"}`}>
          <span className="shrink-0 border-r border-border-light py-3.5 pr-3 pl-4 text-sm text-foreground">Nigeria (+234)</span>
          <input
            id="airtime-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="0803 123 4567"
            value={phone}
            onChange={(e) => onPhone(e.target.value)}
            onBlur={() => phone.trim() && !normalized && setPhoneError("Enter a valid Nigerian mobile number, e.g. 0803 123 4567.")}
            className="w-full flex-1 bg-transparent px-3 py-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        {phoneError && <p className="text-xs text-destructive">{phoneError}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground">Network</label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {networks.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setNetworkId(n.id)}
              className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                networkId === n.id ? "border-primary bg-destructive-surface text-primary" : "border-border-light text-foreground hover:border-primary"
              }`}
            >
              {n.name}
            </button>
          ))}
        </div>
        {mismatch && network && (
          <p className={`text-xs ${requirePrefixMatch ? "text-destructive" : "text-warning"}`}>
            {requirePrefixMatch
              ? `This number does not look like a ${network.name} number.`
              : `This number does not look like a ${network.name} number. If it was ported to ${network.name}, you can continue.`}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label htmlFor="airtime-amount" className="text-sm font-medium text-foreground">
            Amount (₦)
          </label>
          <span className="text-xs text-muted-foreground">Balance: {formatMoney(wallet?.balance ?? null)}</span>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {QUICK.filter((q) => q >= info.min && q <= info.max).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setAmountText(String(q))}
              className={`rounded-lg border px-2 py-2.5 text-sm font-medium transition-colors ${
                amount === q ? "border-primary bg-destructive-surface text-primary" : "border-border-light text-foreground hover:border-primary"
              }`}
            >
              ₦{q.toLocaleString()}
            </button>
          ))}
        </div>
        <input
          id="airtime-amount"
          type="number"
          inputMode="numeric"
          min={info.min}
          max={info.max}
          step={1}
          placeholder={`₦${info.min.toLocaleString()} – ₦${info.max.toLocaleString()}`}
          value={amountText}
          onChange={(e) => setAmountText(e.target.value.replace(/\D/g, ""))}
          className="rounded-lg border border-border-light bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
        />
        {amount > 0 && !inRange && (
          <p className="text-xs text-destructive">
            Enter ₦{info.min.toLocaleString()} to ₦{info.max.toLocaleString()}.
          </p>
        )}
        {inRange && network && (
          <p className="text-xs text-muted-foreground">
            {pricing ? "Getting the price…" : priceError ? priceError : price ? `You pay ${formatMoney(price)}` : null}
          </p>
        )}
        {short && (
          <p className="text-xs text-destructive">
            Not enough balance.{" "}
            <Link to="/account/wallet" className="font-medium underline">
              Add funds
            </Link>
          </p>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-warning bg-warning-surface p-3.5">
        <I_1daae43 className="size-[18px] shrink-0 text-warning" />
        <p className="text-xs text-warning">
          Airtime is for Nigerian SIM cards only. Check the number before you buy: airtime sent to a wrong number can't be reversed.
        </p>
      </div>

      <button
        type="button"
        disabled={!ready}
        onClick={proceed}
        className="flex h-[50px] w-full items-center justify-center rounded-full bg-primary px-6 font-satoshi text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {pricing ? <Spinner /> : ready && price ? `Buy for ${formatMoney(price)}` : "Proceed"}
      </button>

      <Modal open={confirming} onClose={() => !buying && setConfirming(false)} width={420}>
        {network && normalized && price && (
          <div className="flex flex-col gap-4 p-6">
            <h3 className="text-xl font-bold text-foreground">Confirm top-up</h3>
            <div className="flex flex-col divide-y divide-border-light rounded-xl border border-border-light text-sm">
              {(
                [
                  ["Phone", formatNgPhone(normalized)],
                  ["Network", network.name],
                  ["Airtime", `₦${amount.toLocaleString()}`],
                  ["Price", formatMoney(price)],
                ] as [string, string][]
              ).map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="text-right font-medium text-foreground">{value}</span>
                </div>
              ))}
            </div>
            {mismatch && <p className="text-xs text-warning">This number doesn't look like a {network.name} number. It will be sent as a ported number.</p>}
            <div className="flex gap-2">
              <button type="button" className="appOutlineBtn flex-1" disabled={buying} onClick={() => setConfirming(false)}>
                Cancel
              </button>
              <button type="button" className="appBtn flex flex-1 items-center justify-center" disabled={buying} onClick={() => void buy()}>
                {buying ? <Spinner /> : `Pay ${formatMoney(price)}`}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
