import { useState } from "react"
import { toast } from "react-toastify"
import { Spinner } from "@/components/auth/Spinner"
import { errorMessage } from "@/lib/api/client"
import { numbersApi, type NumberOrder, type OrderStatus } from "@/lib/api/numbers"
import { formatMoney } from "@/lib/api/wallet"
import { formatCountdown, useNow } from "@/lib/useNow"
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

export const isOpenOrder = (o: NumberOrder) => o.status === "pending" || o.status === "active"

function copy(text: string, what: string) {
  void navigator.clipboard?.writeText(text)
  toast.success(`${what} copied`)
}

interface Props {
  order: NumberOrder
  /** Called with the order the API returned after cancel / done. */
  onChange: (order: NumberOrder) => void
  /** "Done" also removes the card from the active list. */
  onDone?: (order: NumberOrder) => void
}

/** One number order with its number, codes and the cancel / done actions. */
export function NumberOrderCard({ order, onChange, onDone }: Props) {
  const open = isOpenOrder(order)
  const now = useNow(1000, open)
  const [busy, setBusy] = useState<"cancel" | "done" | null>(null)
  const d = order.details
  const messages = d?.messages ?? []
  const status = STATUS_STYLE[order.status]

  const cancelAt = d?.cancellable_from ? new Date(d.cancellable_from).getTime() : 0
  const expiresAt = order.expires_at ? new Date(order.expires_at).getTime() : 0
  const canCancel = open && messages.length === 0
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

  return (
    <div className="flex w-full flex-col gap-2 rounded-[22px] border border-card-border bg-gray20/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="truncate text-base font-medium text-foreground">{d?.service ?? order.description ?? "Number"}</h3>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${status.className}`}>
          {status.label}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {[d?.country?.toUpperCase(), d?.operator, order.server, formatMoney(order.total_price)].filter(Boolean).join(" · ")}
        </span>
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

      {messages.map((m, i) => (
        <div key={`${m.received_at}-${i}`} className="flex flex-col gap-1 rounded-lg bg-background px-3 py-2 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Code</span>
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

      {open && (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-background px-3 py-2 text-sm">
          <span className="text-muted-foreground">
            {order.status === "pending"
              ? "Getting your number…"
              : expiresAt
                ? `Waiting for SMS · expires in ${formatCountdown(expiresAt - now)}`
                : "Waiting for SMS…"}
          </span>
          {canCancel &&
            (waitToCancel > 0 ? (
              <span className="shrink-0 text-xs text-muted-foreground">Cancel in {formatCountdown(waitToCancel)}</span>
            ) : (
              <button
                type="button"
                disabled={busy !== null}
                className="shrink-0 font-medium text-destructive hover:underline disabled:opacity-50"
                onClick={() => void run("cancel")}
              >
                {busy === "cancel" ? <Spinner className="size-4" /> : "Cancel & refund"}
              </button>
            ))}
        </div>
      )}

      {order.status === "completed" && onDone && (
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
