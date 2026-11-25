import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import { Spinner } from "@/components/auth/Spinner"
import {
  accountsApi,
  centsToAmount,
  formatWarranty,
  toCents,
  type AccountListing,
  type AccountOrder,
} from "@/lib/api/accounts"
import { ApiError, errorMessage } from "@/lib/api/client"
import { formatMoney } from "@/lib/api/wallet"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"

const inputClass =
  "w-full rounded-lg border border-border-light bg-background px-4 py-3 text-[15px] text-foreground focus:border-primary focus:outline-none"

interface Props {
  listing: AccountListing
  /** Wallet balance in dollars, for the "not enough balance" check. */
  balance: number
  balanceLabel: string
  onClose: () => void
  onBought: (order: AccountOrder) => void
  /** The listing can't be bought any more: the list should reload. */
  onStale: () => void
}

/** Quantity, the listing's required details, a live total, and the purchase. */
export function BuyListing({ listing: initial, balance, balanceLabel, onClose, onBought, onStale }: Props) {
  const [listing, setListing] = useState(initial)
  const [qtyText, setQtyText] = useState(String(initial.min_qty))
  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [buying, setBuying] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())

  const refresh = () =>
    accountsApi.listing(initial.id).then(setListing, () => {
      // Keep what the list showed; the purchase itself re-checks everything.
    })

  // The list can be a little stale: read the live price and stock when the dialog opens.
  useEffect(() => {
    let live = true
    accountsApi.listing(initial.id).then(
      (fresh) => live && setListing(fresh),
      () => {}
    )
    return () => {
      live = false
    }
  }, [initial.id])

  const qty = Number(qtyText)
  const qtyValid = Number.isInteger(qty) && qty >= listing.min_qty && qty <= listing.max_qty
  const totalCents = toCents(listing.price.amount) * (qtyValid ? qty : 0)
  const total = { amount: centsToAmount(totalCents), currency: listing.price.currency }
  const short = qtyValid && totalCents / 100 > balance

  const setQty = (n: number) => setQtyText(String(Math.min(listing.max_qty, Math.max(listing.min_qty, n))))
  const clampQty = () => {
    const n = Math.round(Number(qtyText))
    setQty(Number.isFinite(n) && n > 0 ? n : listing.min_qty)
  }

  const buy = async () => {
    const missing: Record<string, string> = {}
    for (const f of listing.required_fields) {
      if (f.required && !values[f.key]?.trim()) missing[f.key] = `${f.label} is required`
    }
    setErrors(missing)
    if (Object.keys(missing).length > 0 || !qtyValid) return

    const fields = Object.fromEntries(
      Object.entries(values)
        .map(([k, v]) => [k, v.trim()] as const)
        .filter(([, v]) => v !== "")
    )

    setBuying(true)
    try {
      const order = await accountsApi.buy(listing.id, qty, fields, centsToAmount(totalCents), idempotencyKey)
      setIdempotencyKey(crypto.randomUUID())
      toast.success(order.status === "completed" ? "Purchase complete" : "Order placed")
      onBought(order)
    } catch (err) {
      if (!(err instanceof ApiError)) {
        toast.error(errorMessage(err))
      } else if (err.code === "PRICE_CHANGED") {
        setIdempotencyKey(crypto.randomUUID())
        void refresh()
        toast.warning(err.message)
      } else if (err.code === "EMAIL_NOT_VERIFIED") {
        onClose()
        toast.error(
          <span>
            {err.message}{" "}
            <Link to={VERIFY_EMAIL_PATH} state={{ send: true, from: "/logs" }} className="underline">
              Verify now
            </Link>
          </span>
        )
      } else if (err.code === "LISTING_UNAVAILABLE" || err.code === "TEMPORARILY_UNAVAILABLE") {
        onClose()
        onStale()
        toast.error(err.message)
      } else if (err.code === "INSUFFICIENT_STOCK" || err.code === "QUANTITY_ABOVE_MAXIMUM") {
        void refresh()
        toast.error(err.message)
      } else if (err.code === "INVALID_FIELDS") {
        const next: Record<string, string> = {}
        for (const f of listing.required_fields) {
          const message = err.field(f.key) ?? err.field(`fields.${f.key}`)
          if (message) next[f.key] = message
        }
        setErrors(next)
        if (Object.keys(next).length === 0) toast.error(err.message)
      } else {
        toast.error(err.message)
      }
    } finally {
      setBuying(false)
    }
  }

  const longDescription = (listing.description?.length ?? 0) > 200 || (listing.description?.split("\n").length ?? 0) > 4

  const rows: [string, string][] = [
    ["Price per account", formatMoney(listing.price)],
    ["Warranty", formatWarranty(listing.warranty_hours)],
    ["Delivery", listing.is_instant ? "Instant" : "After the supplier confirms"],
  ]

  return (
    <div className="flex max-h-[85vh] flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6 pb-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-xl font-bold text-foreground">{listing.title}</h3>
          {listing.description && (
            // The supplier's text keeps its line breaks. It starts folded so the price, the quantity and the
            // Pay button are in view without scrolling.
            <div className="mt-1">
              <p
                className={`whitespace-pre-line break-words text-[13px] leading-relaxed text-muted-foreground ${
                  expanded ? "" : "line-clamp-4"
                }`}
              >
                {listing.description}
              </p>
              {longDescription && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((e) => !e)}
                  className="mt-1 text-xs font-medium text-primary hover:underline"
                >
                  {expanded ? "Show less" : "Show more"}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col divide-y divide-border-light rounded-xl border border-border-light text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-muted-foreground">{label}</span>
              <span className="text-right font-medium text-foreground">{value}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="logs-qty" className="font-satoshi text-[15px] font-medium text-foreground">
            Quantity
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Fewer"
              disabled={buying || qty <= listing.min_qty}
              onClick={() => setQty((qtyValid ? qty : listing.min_qty) - 1)}
              className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border-light text-lg text-foreground disabled:opacity-40"
            >
              −
            </button>
            <input
              id="logs-qty"
              inputMode="numeric"
              className={`${inputClass} text-center`}
              value={qtyText}
              disabled={buying}
              onChange={(e) => setQtyText(e.target.value.replace(/\D/g, ""))}
              onBlur={clampQty}
            />
            <button
              type="button"
              aria-label="More"
              disabled={buying || qty >= listing.max_qty}
              onClick={() => setQty((qtyValid ? qty : listing.min_qty) + 1)}
              className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border-light text-lg text-foreground disabled:opacity-40"
            >
              +
            </button>
          </div>
          <p className={`text-xs ${qtyValid ? "text-muted-foreground" : "text-destructive"}`}>
            {listing.min_qty === listing.max_qty
              ? `Sold as ${listing.min_qty}`
              : `Between ${listing.min_qty} and ${listing.max_qty}`}
            {listing.stock !== null && ` · ${listing.stock.toLocaleString()} in stock`}
          </p>
        </div>

        {listing.required_fields.map((f) => (
          <div key={f.key} className="flex flex-col gap-1.5">
            <label htmlFor={`logs-field-${f.key}`} className="font-satoshi text-[15px] font-medium text-foreground">
              {f.label}
              {!f.required && <span className="font-normal text-muted-foreground"> (optional)</span>}
            </label>
            <input
              id={`logs-field-${f.key}`}
              type={f.type === "email" ? "email" : "text"}
              className={inputClass}
              value={values[f.key] ?? ""}
              disabled={buying}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
            />
            {errors[f.key] && <p className="text-xs text-destructive">{errors[f.key]}</p>}
          </div>
        ))}

        <p className="text-xs text-muted-foreground">
          Your logins appear in Orders as soon as they're delivered. If one doesn't work, report it there within the
          warranty period.
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-3 border-t border-border-light px-6 py-4">
        <div className="flex items-center justify-between rounded-xl bg-background px-4 py-3">
          <span className="text-sm text-muted-foreground">Total</span>
          <span className="text-lg font-bold text-primary">{formatMoney(total)}</span>
        </div>
        <div className="-mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>Balance: {balanceLabel}</span>
          {short && (
            <span className="text-destructive">
              Not enough balance.{" "}
              <Link to="/account/wallet" className="font-medium underline">
                Add funds
              </Link>
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <button type="button" className="appOutlineBtn flex-1" disabled={buying} onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="appBtn flex flex-1 items-center justify-center"
            disabled={buying || !qtyValid || short}
            onClick={() => void buy()}
          >
            {buying ? <Spinner /> : `Pay ${formatMoney(total)}`}
          </button>
        </div>
      </div>
    </div>
  )
}
