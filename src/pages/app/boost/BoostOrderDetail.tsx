import { useState } from "react"
import { toast } from "react-toastify"
import { Spinner } from "@/components/auth/Spinner"
import { boostingApi, type BoostOrder } from "@/lib/api/boosting"
import { errorMessage } from "@/lib/api/client"
import { ORDER_STATUS_LABEL } from "@/lib/api/orders"
import { usePublicConfig } from "@/lib/api/config"
import { formatMoney } from "@/lib/api/wallet"
import { shortDate } from "@/mock/helpers"

export const STATUS_CLASS: Record<BoostOrder["status"], string> = {
  pending: "bg-warning-surface text-warning",
  active: "bg-warning-surface text-warning",
  completed: "bg-success-surface text-success",
  cancelled: "bg-destructive-surface text-destructive",
  refunded: "bg-info-surface text-info",
  failed: "bg-destructive-surface text-destructive",
  needs_review: "bg-warning-surface text-warning",
}

/** "1,250 of 5,000 delivered" from the panel's remains, when it reports them. */
export function progressOf(order: BoostOrder): { delivered: number; total: number } | null {
  const d = order.details
  if (!d?.quantity || d.remains === null || d.remains === undefined) return null
  const total = d.quantity
  return { delivered: Math.max(0, Math.min(total, total - d.remains)), total }
}

export function Progress({ order }: { order: BoostOrder }) {
  const p = progressOf(order)
  if (!p) return null
  const pct = p.total ? Math.round((p.delivered / p.total) * 100) : 0
  return (
    <div className="flex flex-col gap-1">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border-light">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-[11px] text-muted-foreground">
        {p.delivered.toLocaleString()} of {p.total.toLocaleString()} delivered
      </p>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 text-right break-words text-foreground">{value}</span>
    </div>
  )
}

const fieldText = (v: unknown) => (Array.isArray(v) ? `${v.length} item${v.length === 1 ? "" : "s"}` : String(v))

/** One boost order with its delivery progress and the refill / cancel actions. */
export function BoostOrderDetail({ order, onChange }: { order: BoostOrder; onChange: (o: BoostOrder) => void }) {
  const config = usePublicConfig()
  const [busy, setBusy] = useState<"refill" | "cancel" | null>(null)
  const d = order.details
  const refillDays = (config?.boosting as { refill_window_days?: number } | undefined)?.refill_window_days

  const run = async (kind: "refill" | "cancel") => {
    setBusy(kind)
    try {
      const res = kind === "refill" ? await boostingApi.refill(order.uuid) : await boostingApi.cancel(order.uuid)
      onChange(res)
      toast.success(
        kind === "refill"
          ? "Refill requested"
          : "Cancel requested. You'll be refunded for anything not delivered once the supplier confirms."
      )
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="flex flex-col gap-3 p-5 font-satoshi">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">{d?.service ?? order.description ?? "Boost order"}</h3>
          {d?.category && <p className="text-xs text-muted-foreground">{d.category}</p>}
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CLASS[order.status]}`}>
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </div>

      <Progress order={order} />

      <div className="divide-y divide-border-light">
        {d?.link && (
          <Row
            label="Link"
            value={
              /^https?:\/\//i.test(d.link) ? (
                <a href={d.link} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                  {d.link}
                </a>
              ) : (
                d.link
              )
            }
          />
        )}
        {d?.quantity != null && <Row label="Quantity" value={d.quantity.toLocaleString()} />}
        {d?.start_count != null && <Row label="Start count" value={d.start_count.toLocaleString()} />}
        {Object.entries(d?.fields ?? {}).map(([k, v]) => (
          <Row key={k} label={k.replace(/_/g, " ")} value={fieldText(v)} />
        ))}
        <Row label="Price" value={formatMoney(order.total_price)} />
        {order.refunded && <Row label="Refunded" value={formatMoney(order.refunded)} />}
        <Row label="Server" value={order.server} />
        <Row label="Ordered" value={shortDate(order.created_at)} />
        <Row label="Reference" value={<span className="text-xs">{order.uuid}</span>} />
      </div>

      {(d?.refill.supported || d?.cancel.supported) && (
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex flex-wrap justify-end gap-2">
            {d.refill.supported && (
              <button
                type="button"
                disabled={!d.refill.available || busy !== null}
                onClick={() => void run("refill")}
                className="appOutlineBtn disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy === "refill" ? <Spinner /> : "Request refill"}
              </button>
            )}
            {d.cancel.supported && (
              <button
                type="button"
                disabled={!d.cancel.available || busy !== null}
                onClick={() => void run("cancel")}
                className="appOutlineBtn appOutlineBtnDelete disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy === "cancel" ? <Spinner /> : "Cancel order"}
              </button>
            )}
          </div>
          {d.refill.supported && !d.refill.available && (
            <p className="text-right text-[11px] text-muted-foreground">
              {order.status !== "completed"
                ? `Refills open once the order is complete${refillDays ? `, for ${refillDays} days` : ""}.`
                : d.refill.last_requested_at
                  ? `Refill last requested ${shortDate(d.refill.last_requested_at)}. You can ask again later.`
                  : "The refill window for this order has closed."}
            </p>
          )}
          {d.cancel.requested_at && (
            <p className="text-right text-[11px] text-muted-foreground">
              Cancel requested {shortDate(d.cancel.requested_at)}. Waiting for the supplier.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
