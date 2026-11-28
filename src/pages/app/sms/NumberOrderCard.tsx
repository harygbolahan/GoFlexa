import { useState } from "react"
import { toast } from "react-toastify"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { ApiError, errorMessage } from "@/lib/api/client"
import { numbersApi, type NumberOrder, type OrderStatus } from "@/lib/api/numbers"
import { formatMoney } from "@/lib/api/wallet"
import { formatCountdown, formatTimeLeft, useNow } from "@/lib/useNow"
import { shortDate } from "@/mock/helpers"

export const STATUS_STYLE: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: "Getting number", className: "bg-warning-surface text-warning" },
  active: { label: "Waiting for SMS", className: "bg-warning-surface text-warning" },
  completed: { label: "Code received", className: "bg-success-surface text-success" },
  cancelled: { label: "Cancelled", className: "bg-destructive-surface text-destructive" },
  refunded: { label: "Refunded", className: "bg-info-surface text-info" },
  failed: { label: "Failed", className: "bg-destructive-surface text-destructive" },
  needs_review: { label: "Under review", className: "bg-warning-surface text-warning" },
}

/** Rentals and renewals read differently: a rental is "Active" for days and "Ended" when its time is up. */
const RENTAL_LABELS: Partial<Record<OrderStatus, string>> = { active: "Active", completed: "Ended" }
const RENEWAL_LABELS: Partial<Record<OrderStatus, string>> = {
  pending: "Renewing",
  active: "Renewal paid",
  completed: "Renewed",
  refunded: "Not renewed · refunded",
}

/** The status pill of any number order (one-time, rental or renewal). */
export function statusOf(order: NumberOrder): { label: string; className: string } {
  const base = STATUS_STYLE[order.status]
  const kind = kindOf(order)
  const label = kind === "renewal" ? RENEWAL_LABELS[order.status] : kind === "rental" ? RENTAL_LABELS[order.status] : undefined
  return {
    label: label ?? base.label,
    className: kind === "rental" && order.status === "active" ? "bg-success-surface text-success" : base.className,
  }
}

/** One-time number, rental or renewal; from the details, or the description when a list has no details. */
export function kindOf(order: NumberOrder): "verification" | "rental" | "renewal" {
  const d = order.details
  const text = order.description ?? ""
  if (d?.renewal_of || text.startsWith("Renewal ·")) return "renewal"
  if (d?.type === "rental" || /\d+-day rental/.test(text)) return "rental"
  return "verification"
}

export const isOpenOrder = (o: NumberOrder) => o.status === "pending" || o.status === "active"

function copy(text: string, what: string) {
  void navigator.clipboard?.writeText(text)
  toast.success(`${what} copied`)
}

interface Props {
  order: NumberOrder
  /** Called with the order the API returned after cancel / done / renew. */
  onChange: (order: NumberOrder) => void
  /** "Done" also removes the card from the active list. */
  onDone?: (order: NumberOrder) => void
}

/** One number order with its number, codes and actions. */
export function NumberOrderCard({ order, onChange, onDone }: Props) {
  const d = order.details
  const isRenewal = !!d?.renewal_of
  const isRental = d?.type === "rental" && !isRenewal
  const open = isOpenOrder(order)
  // Rentals tick by the minute; a one-time number by the second.
  const now = useNow(isRental ? 30_000 : 1000, open)
  const [busy, setBusy] = useState<"cancel" | "done" | null>(null)
  const messages = d?.messages ?? []
  const status = statusOf(order)

  const cancelAt = d?.cancellable_from ? new Date(d.cancellable_from).getTime() : 0
  const refundableUntil = order.refundable_until ? new Date(order.refundable_until).getTime() : 0
  const expiresAt = order.expires_at ? new Date(order.expires_at).getTime() : 0
  // A rental can be called off only in its first minutes, before any SMS.
  const canCancel = open && messages.length === 0 && !isRenewal && (!isRental || refundableUntil > now)
  const waitToCancel = cancelAt - now

  const run = async (kind: "cancel" | "done") => {
    setBusy(kind)
    try {
      if (kind === "cancel") {
        const res = await numbersApi.cancel(order.uuid)
        onChange(res)
        toast.success(
          res.status === "refunded" || res.status === "cancelled"
            ? "Number cancelled and refunded"
            : "Cancel requested. We'll refund you once the supplier confirms."
        )
      } else {
        const res = await numbersApi.finish(order.uuid)
        onChange(res)
        onDone?.(res)
      }
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  const meta = [
    d?.country?.toUpperCase(),
    d?.operator,
    d?.rental_days ? `${d.rental_days}-day ${isRenewal ? "renewal" : "rental"}` : null,
    order.server,
    formatMoney(order.total_price),
  ]

  return (
    <div className="flex w-full flex-col gap-2 rounded-[22px] border border-card-border bg-gray20/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="truncate text-base font-medium text-foreground">
          {isRenewal ? `Renewal · ${d?.service ?? "rental"}` : (d?.service ?? order.description ?? "Number")}
        </h3>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${status.className}`}>
          {status.label}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{meta.filter(Boolean).join(" · ")}</span>
        <span>{shortDate(order.created_at)}</span>
      </div>

      {d?.phone_number && (
        <div className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-sm">
          <span className="text-muted-foreground">Number</span>
          <button
            type="button"
            className="font-bold tracking-wide text-foreground"
            onClick={() => copy(d.phone_number!, "Number")}
            title="Copy number"
          >
            {d.phone_number}
          </button>
        </div>
      )}

      {isRental && (
        <p className="px-1 pt-1 text-xs font-medium text-muted-foreground">
          {messages.length ? `Messages (${messages.length})` : "Messages"}
        </p>
      )}
      {isRental && messages.length === 0 && (
        <p className="rounded-lg bg-background px-3 py-3 text-center text-xs text-muted-foreground">
          {open || order.status === "needs_review"
            ? "No SMS yet. Codes for the service you rented will show here."
            : "No SMS arrived during this rental."}
        </p>
      )}
      {(isRental ? [...messages].reverse() : messages).map((m, i) => (
        <div key={`${m.received_at}-${i}`} className="flex flex-col gap-1 rounded-lg bg-background px-3 py-2 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">
              {isRental ? new Date(m.received_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "Code"}
            </span>
            {m.code ? (
              <button
                type="button"
                className="text-lg font-bold tracking-widest text-foreground"
                onClick={() => copy(m.code!, "Code")}
                title="Copy code"
              >
                {m.code}
              </button>
            ) : (
              <span className="text-xs text-muted-foreground">See message</span>
            )}
          </div>
          {m.text && <p className="text-xs break-words text-muted-foreground">{m.text}</p>}
        </div>
      ))}

      {open && !isRenewal && (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-background px-3 py-2 text-sm">
          <span className="text-muted-foreground">
            {order.status === "pending"
              ? "Getting your number…"
              : isRental
                ? expiresAt
                  ? `${formatTimeLeft(expiresAt - now)} left · until ${new Date(expiresAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}`
                  : "Active"
                : expiresAt
                  ? `Waiting for SMS · expires in ${formatCountdown(expiresAt - now)}`
                  : "Waiting for SMS…"}
          </span>
          {canCancel &&
            (!isRental && waitToCancel > 0 ? (
              <span className="shrink-0 text-xs text-muted-foreground">Cancel in {formatCountdown(waitToCancel)}</span>
            ) : (
              <button
                type="button"
                disabled={busy !== null}
                className="shrink-0 font-medium text-destructive hover:underline disabled:opacity-50"
                onClick={() => void run("cancel")}
                title={isRental ? `Possible for ${formatTimeLeft(refundableUntil - now)} more, until an SMS arrives` : undefined}
              >
                {busy === "cancel" ? <Spinner className="size-4" /> : "Cancel & refund"}
              </button>
            ))}
        </div>
      )}

      {isRenewal && open && expiresAt > 0 && (
        <p className="rounded-lg bg-background px-3 py-2 text-xs text-muted-foreground">
          Paid. The number is extended when its current term ends; if the supplier doesn't renew it, this is refunded.
        </p>
      )}

      {isRental && <RenewalPanel rental={order} onChange={onChange} />}

      {order.status === "completed" && onDone && !isRental && !isRenewal && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={busy !== null}
            className="rounded-full bg-primary px-5 py-1.5 text-xs font-medium text-white disabled:opacity-50"
            onClick={() => void run("done")}
          >
            {busy === "done" ? <Spinner className="size-4" /> : "Done"}
          </button>
        </div>
      )}

      {order.refunded && (
        <p className="text-xs text-info">{formatMoney(order.refunded)} returned to your wallet</p>
      )}
    </div>
  )
}

/**
 * Renewing a rental: pay now for one more term; the supplier extends the
 * number when the current term ends, or the renewal is refunded. A paid
 * renewal can be called off until then.
 */
function RenewalPanel({ rental, onChange }: { rental: NumberOrder; onChange: (order: NumberOrder) => void }) {
  const { wallet, refreshWallet } = useApp()
  const [step, setStep] = useState<"idle" | "confirm" | "busy">("idle")
  const [key, setKey] = useState(() => crypto.randomUUID())
  const d = rental.details
  const renewal = d?.renewal ?? null
  const waiting = renewal && (renewal.status === "pending" || renewal.status === "active" || renewal.status === "needs_review")
  const price = d?.renewal_price ?? null
  const short = price !== null && Number(price.amount) > Number(wallet?.balance?.amount ?? 0)

  /** After a renew or a call-off, show the rental as it now stands. */
  const reload = async () => {
    onChange(await numbersApi.order(rental.uuid))
    void refreshWallet()
  }

  const renew = async () => {
    setStep("busy")
    try {
      const res = await numbersApi.renew(rental.uuid, price?.amount ?? null, key)
      setKey(crypto.randomUUID())
      if (res.status === "refunded" || res.status === "failed") {
        toast.error("The supplier didn't accept the renewal, so you were refunded.")
      } else {
        toast.success(`Renewed for another ${d?.rental_days ?? ""} days. It starts when the current term ends.`)
      }
      await reload()
      setStep("idle")
    } catch (err) {
      setKey(crypto.randomUUID())
      toast.error(err instanceof ApiError ? err.message : errorMessage(err))
      setStep("confirm")
    }
  }

  const callOff = async () => {
    if (!renewal) return
    setStep("busy")
    try {
      await numbersApi.cancel(renewal.uuid)
      toast.success("Renewal called off and refunded.")
      await reload()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setStep("idle")
    }
  }

  if (waiting) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-lg bg-success-surface/60 px-3 py-2 text-xs text-foreground">
        <span>
          Renewal paid ({formatMoney(renewal.total)}). Another {d?.rental_days} days start when this term ends.
        </span>
        <button
          type="button"
          disabled={step === "busy"}
          onClick={() => void callOff()}
          className="shrink-0 font-medium text-destructive hover:underline disabled:opacity-50"
        >
          {step === "busy" ? <Spinner className="size-4" /> : "Call off"}
        </button>
      </div>
    )
  }

  const lastRefunded = renewal?.status === "refunded"

  if (!d?.renewable || !price) {
    return lastRefunded ? (
      <p className="text-xs text-muted-foreground">Your last renewal wasn't accepted by the supplier and was refunded.</p>
    ) : null
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg bg-background px-3 py-2.5 text-sm">
      {lastRefunded && (
        <p className="text-xs text-muted-foreground">Your last renewal wasn't accepted by the supplier and was refunded.</p>
      )}
      {step === "idle" ? (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">Keep this number for another {d.rental_days} days.</span>
          <button
            type="button"
            onClick={() => setStep("confirm")}
            className="shrink-0 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-white"
          >
            Renew · {formatMoney(price)}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-foreground">
            Pay {formatMoney(price)} now for {d.rental_days} more days. They start when the current term ends. If the
            supplier doesn't renew the number, you get the money back.
          </p>
          {short && <p className="text-xs text-destructive">Not enough balance. Add funds to your wallet first.</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={step === "busy"}
              onClick={() => setStep("idle")}
              className="rounded-full px-4 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Not now
            </button>
            <button
              type="button"
              disabled={step === "busy" || short}
              onClick={() => void renew()}
              className="flex min-w-24 items-center justify-center rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-white disabled:opacity-50"
            >
              {step === "busy" ? <Spinner className="size-4" /> : `Pay ${formatMoney(price)}`}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
