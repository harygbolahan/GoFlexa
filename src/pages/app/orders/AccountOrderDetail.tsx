import { useState } from "react"
import { toast } from "react-toastify"
import { Spinner } from "@/components/auth/Spinner"
import { accountsApi, type AccountCredential, type AccountOrder, type CredentialClaim } from "@/lib/api/accounts"
import { errorMessage, fieldErrors } from "@/lib/api/client"
import { ORDER_STATUS_LABEL } from "@/lib/api/orders"
import { formatMoney } from "@/lib/api/wallet"
import { shortDate } from "@/mock/helpers"
import { STATUS_CLASS } from "@/pages/app/boost/BoostOrderDetail"

const CREDENTIAL_STATUS: Record<AccountCredential["status"], { label: string; className: string }> = {
  delivered: { label: "Delivered", className: "bg-success-surface text-success" },
  reported: { label: "Reported", className: "bg-warning-surface text-warning" },
  replaced: { label: "Replaced", className: "bg-info-surface text-info" },
  refunded: { label: "Refunded", className: "bg-info-surface text-info" },
}

const CLAIM_HEADLINE: Record<CredentialClaim["status"], string> = {
  open: "Reported. Our team is reviewing it.",
  supplier_pending: "Reported. We've asked the supplier and will update you.",
  replaced: "Your report was accepted and the account replaced.",
  refunded: "Your report was accepted and this account refunded to your wallet.",
  rejected: "Your report was declined.",
}

/** Where a report on this account stands, and what our team said. */
function ClaimNote({ claim }: { claim?: CredentialClaim | null }) {
  if (!claim) return null
  const tone =
    claim.status === "rejected"
      ? "bg-destructive/10 text-destructive"
      : claim.status === "open" || claim.status === "supplier_pending"
        ? "bg-warning-surface text-warning"
        : "bg-info-surface text-info"
  return (
    <div className={`rounded-lg px-3 py-2 text-xs ${tone}`}>
      <p className="font-medium">{CLAIM_HEADLINE[claim.status]}</p>
      {claim.message && <p className="mt-1 whitespace-pre-line text-foreground">{claim.message}</p>}
      {claim.status === "rejected" && (
        <p className="mt-1 text-muted-foreground">Still not working? You can report it again while the warranty lasts.</p>
      )}
    </div>
  )
}

function copy(text: string, what: string) {
  void navigator.clipboard?.writeText(text)
  toast.success(`${what} copied`)
}

interface Props {
  order: AccountOrder
  /** Called with the fresh order after a report. */
  onChange: (order: AccountOrder) => void
}

/** What the supplier says these accounts are and how their data is laid out; long text starts folded. */
function OrderDescription({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false)
  const long = text.length > 200 || text.split("\n").length > 4

  return (
    <div className="rounded-lg bg-gray20 px-4 py-3">
      <p className="text-xs font-semibold text-foreground">About these accounts</p>
      <p
        className={`mt-1 text-xs leading-relaxed break-words whitespace-pre-line text-muted-foreground ${
          expanded ? "" : "line-clamp-4"
        }`}
      >
        {text}
      </p>
      {long && (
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
  )
}

/** An accounts order: each delivered login with copy buttons, and reporting a faulty one under warranty. */
export function AccountOrderDetail({ order, onChange }: Props) {
  const d = order.details
  const [reporting, setReporting] = useState<number | null>(null)
  const [reason, setReason] = useState("")
  const [reasonError, setReasonError] = useState<string>()
  const [sending, setSending] = useState(false)

  const startReport = (id: number) => {
    setReporting(id)
    setReason("")
    setReasonError(undefined)
  }

  const sendReport = async () => {
    if (reporting === null) return
    if (reason.trim().length < 5) return setReasonError("Tell us what's wrong (at least 5 characters).")
    setSending(true)
    try {
      await accountsApi.report(order.uuid, reporting, reason.trim())
      toast.success("Reported. Our team will replace or refund this account.")
      setReporting(null)
      onChange(await accountsApi.show(order.uuid))
    } catch (err) {
      const errors = fieldErrors(err, { reason: "reason" })
      if (errors?.reason) setReasonError(errors.reason)
      else toast.error(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  const credentials = d?.credentials ?? []

  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">{d?.listing ?? order.description ?? "Accounts"}</h3>
          <p className="text-xs text-muted-foreground">
            {d ? `${d.delivered} of ${d.quantity} delivered` : `Qty ${order.quantity}`} · {formatMoney(order.total_price)}
            {order.refunded ? ` · ${formatMoney(order.refunded)} refunded` : ""}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_CLASS[order.status]}`}>
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </div>

      {d?.description && <OrderDescription text={d.description} />}

      {d?.warranty_until && (
        <p className={`rounded-lg px-4 py-3 text-xs ${d.under_warranty ? "bg-success-surface text-success" : "bg-gray20 text-muted-foreground"}`}>
          {d.under_warranty
            ? `Under warranty until ${shortDate(d.warranty_until)}. Report a faulty account before then for a replacement or refund.`
            : `The warranty ended on ${shortDate(d.warranty_until)}.`}
        </p>
      )}

      {credentials.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">
          {order.status === "pending" || order.status === "active" || order.status === "needs_review"
            ? "Your accounts are being delivered. They appear here as soon as they're ready."
            : "No accounts were delivered for this order."}
        </p>
      ) : (
        <div className="flex max-h-[50vh] flex-col gap-3 overflow-y-auto">
          {credentials.map((c) => {
            const status = CREDENTIAL_STATUS[c.status]
            return (
              <div key={c.id} className="flex flex-col gap-2 rounded-xl border border-border-light p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">Account {c.position}</span>
                  <div className="flex items-center gap-2">
                    {c.raw && (
                      <button type="button" onClick={() => copy(c.raw!, "Account")} className="text-xs font-medium text-primary">
                        Copy all
                      </button>
                    )}
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${status.className}`}>{status.label}</span>
                  </div>
                </div>
                {c.fields?.map((f, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 rounded-lg bg-gray20/60 px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-muted-foreground">{f.label}</p>
                      <p className="font-mono text-xs break-all text-foreground">{f.value}</p>
                    </div>
                    <button type="button" onClick={() => copy(f.value, f.label)} className="shrink-0 text-xs font-medium text-primary">
                      Copy
                    </button>
                  </div>
                ))}
                {!c.fields && (
                  <p className="text-xs text-muted-foreground">
                    {c.status === "replaced" ? "This account was replaced; see the replacement in this order." : "This account was refunded."}
                  </p>
                )}
                <ClaimNote claim={c.claim} />
                {c.can_report &&
                  (reporting === c.id ? (
                    <div className="flex flex-col gap-2">
                      <textarea
                        value={reason}
                        onChange={(e) => {
                          setReason(e.target.value)
                          setReasonError(undefined)
                        }}
                        maxLength={1000}
                        rows={3}
                        placeholder="What's wrong with this account? e.g. wrong password, banned, needs a code"
                        className="w-full rounded-lg border border-border-light bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
                      />
                      {reasonError && <p className="text-xs text-destructive">{reasonError}</p>}
                      <div className="flex gap-2">
                        <button type="button" className="appOutlineBtn flex-1" disabled={sending} onClick={() => setReporting(null)}>
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="appBtn flex flex-1 items-center justify-center"
                          disabled={sending}
                          onClick={() => void sendReport()}
                        >
                          {sending ? <Spinner /> : "Send report"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startReport(c.id)}
                      className="self-start text-xs font-medium text-destructive"
                    >
                      Report a problem
                    </button>
                  ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
