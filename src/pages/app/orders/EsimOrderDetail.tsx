import { QRCodeSVG } from "qrcode.react"
import { toast } from "react-toastify"
import { formatSize, formatValidity } from "@/lib/api/data"
import type { EsimOrder } from "@/lib/api/esim"
import { ORDER_STATUS_LABEL } from "@/lib/api/orders"
import { formatMoney } from "@/lib/api/wallet"
import { STATUS_CLASS } from "@/pages/app/boost/BoostOrderDetail"

function copy(text: string, what: string) {
  void navigator.clipboard?.writeText(text)
  toast.success(`${what} copied`)
}

function CopyRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-mono text-xs break-all text-foreground">{value}</p>
      </div>
      <button type="button" onClick={() => copy(value, label)} className="shrink-0 text-xs font-medium text-primary">
        Copy
      </button>
    </div>
  )
}

/** An eSIM order: the package, then the QR code and manual-install codes once the profile is ready. */
export function EsimOrderDetail({ order }: { order: EsimOrder }) {
  const d = order.details
  const failed = order.status === "failed" || order.status === "refunded" || order.status === "cancelled"
  const facts: [string, string | null][] = [
    ["Region", d?.region ?? null],
    ["Countries", d?.countries.length ? d.countries.join(", ") : null],
    ["Data", formatSize(d?.data_mb)],
    ["Validity", formatValidity(d?.validity_days)],
    ["Paid", formatMoney(order.total_price)],
    ["Refunded", order.refunded ? formatMoney(order.refunded) : null],
  ]

  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-foreground">{d?.package ?? order.description ?? "eSIM"}</h3>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CLASS[order.status]}`}>
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </div>

      <div className="flex flex-col divide-y divide-border-light rounded-xl border border-border-light text-sm">
        {facts
          .filter(([, v]) => v)
          .map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-muted-foreground">{label}</span>
              <span className="text-right font-medium text-foreground">{value}</span>
            </div>
          ))}
      </div>

      {d?.profile_ready ? (
        <>
          {d.qr_payload && (
            <div className="flex flex-col items-center gap-2">
              <div className="rounded-xl bg-white p-3">
                <QRCodeSVG value={d.qr_payload} size={176} />
              </div>
              <p className="text-center text-xs text-muted-foreground">
                On your phone, open Settings → Mobile data → Add eSIM, then scan this code.
              </p>
            </div>
          )}
          <div className="flex flex-col divide-y divide-border-light rounded-xl border border-border-light">
            {d.smdp_address && <CopyRow label="SM-DP+ address" value={d.smdp_address} />}
            {d.activation_code && <CopyRow label="Activation code" value={d.activation_code} />}
            {d.iccid && <CopyRow label="ICCID" value={d.iccid} />}
          </div>
          <p className="text-xs text-muted-foreground">
            An eSIM can usually be installed only once. Don't delete it from your phone after installing.
          </p>
        </>
      ) : failed ? null : (
        <p className="rounded-lg bg-warning-surface px-4 py-3 text-xs text-warning">
          Your eSIM is being prepared. The QR code appears here as soon as it's ready.
        </p>
      )}
    </div>
  )
}
