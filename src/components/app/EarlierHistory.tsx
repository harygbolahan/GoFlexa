import { useCallback, useEffect, useState } from "react"
import { I_dbd8e5e } from "@/components/icons/gen"
import { Spinner } from "@/components/auth/Spinner"
import {
  ReceiptModal,
  type Receipt,
} from "@/components/app/wallet/ReceiptModal"
import {
  earlierApi,
  type EarlierKind,
  type EarlierRecord,
} from "@/lib/api/earlier"

import { usePagedList } from "@/lib/usePagedList"
import { longDate, shortDate } from "@/mock/helpers"

/*
 * "Earlier" tabs on the Wallet and Orders pages: the customer's funding,
 * number, boosting and data records from before their account moved here.
 * Read-only, in naira, never part of the wallet balance.
 */

const STATUS: Record<string, { label: string; color: string }> = {
  completed: { label: "Completed", color: "rgb(18, 183, 106)" },
  refunded: { label: "Refunded", color: "rgb(46, 144, 250)" },
  cancelled: { label: "Cancelled", color: "rgb(152, 162, 179)" },
  expired: { label: "Expired", color: "rgb(152, 162, 179)" },
  partial: { label: "Partial", color: "rgb(247, 144, 9)" },
  processing: { label: "Processing", color: "rgb(247, 144, 9)" },
  pending: { label: "Pending", color: "rgb(247, 144, 9)" },
  failed: { label: "Failed", color: "rgb(240, 68, 56)" },
}

const KIND_LABEL: Record<EarlierKind, string> = {
  funding: "Funding",
  number: "Numbers",
  boosting: "Boosting",
  data: "Data & airtime",
}

const TYPE_LABEL: Record<string, string> = {
  verification: "Verification",
  rental: "Rental",
  data: "Data",
  airtime: "Airtime",
}

const PER_PAGE = 10

const naira = (amount: string) =>
  `₦${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/** How many earlier records of each kind the customer has; null until loaded. */
export function useEarlierSummary() {
  const [summary, setSummary] = useState<Record<EarlierKind, number> | null>(
    null
  )
  useEffect(() => {
    let live = true
    earlierApi.summary().then(
      (s) => live && setSummary(s),
      () => live && setSummary({ funding: 0, number: 0, boosting: 0, data: 0 })
    )
    return () => {
      live = false
    }
  }, [])
  return summary
}

function subtitle(r: EarlierRecord): string {
  const d = r.details
  if (r.kind === "funding") return d.from ? `From ${d.from}` : "Wallet funding"
  if (r.kind === "data")
    return d.phone_number ?? (d.type === "airtime" ? "Airtime" : "Data")
  if (r.kind === "number")
    return (
      [
        d.phone_number && `+${d.phone_number.replace(/^\+/, "")}`,
        d.sms_code && `Code ${d.sms_code}`,
      ]
        .filter(Boolean)
        .join(" · ") || (d.type === "verification" ? "Verification" : "Rental")
    )
  return [
    d.quantity !== undefined && `${d.quantity.toLocaleString()} ordered`,
    d.link,
  ]
    .filter(Boolean)
    .join(" · ")
}

function receipt(r: EarlierRecord): Receipt {
  const d = r.details
  const rows: [string, string][] = [["What", r.title]]
  if (d.from) rows.push(["From", d.from])
  if (d.phone_number)
    // Data and airtime go to local numbers, shown as typed.
    rows.push([
      "Number",
      r.kind === "data"
        ? d.phone_number
        : `+${d.phone_number.replace(/^\+/, "")}`,
    ])
  if (d.network) rows.push(["Network", d.network])
  if (d.sms_code) rows.push(["SMS code", d.sms_code])
  if (d.type) rows.push(["Type", TYPE_LABEL[d.type] ?? d.type])
  if (d.category) rows.push(["Category", d.category])
  if (d.link) rows.push(["Link", d.link])
  if (d.quantity !== undefined)
    rows.push(["Quantity", d.quantity.toLocaleString()])
  if (d.start_count !== undefined)
    rows.push(["Start count", d.start_count.toLocaleString()])
  if (d.remains !== undefined)
    rows.push(["Remaining", d.remains.toLocaleString()])
  rows.push(["Status", STATUS[r.status]?.label ?? r.status])
  if (r.occurred_at) rows.push(["Date", shortDate(r.occurred_at)])
  rows.push(["Note", "From before your account moved here, in naira"])
  return {
    amount: naira(r.amount.amount),
    subtitle: KIND_LABEL[r.kind],
    rows,
    reference: `earlier-${r.kind}-${r.id}`,
  }
}

/**
 * The earlier records of `kinds` (a switch shows when there's more than one),
 * newest first, with "Load more".
 */
export function EarlierHistoryList({
  kinds,
  summary,
}: {
  kinds: EarlierKind[]
  summary: Record<EarlierKind, number> | null
}) {
  const available = kinds.filter((k) => !summary || (summary[k] ?? 0) > 0)
  const [picked, setPicked] = useState<EarlierKind | null>(null)
  const kind =
    picked && available.includes(picked) ? picked : (available[0] ?? kinds[0])

  return (
    <div className="flex w-full flex-col items-center gap-[12px]">
      <p className="w-full font-satoshi text-[12px] text-muted-foreground">
        Your history from before your account moved here. Amounts are in naira,
        as you paid them then.
      </p>
      {available.length > 1 && (
        <div className="no-scrollbar flex w-full gap-2 overflow-x-auto">
          {available.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setPicked(k)}
              className={`shrink-0 rounded-full border px-3 py-1.5 font-satoshi text-xs font-medium transition-colors ${
                kind === k
                  ? "border-primary bg-destructive-surface text-primary"
                  : "border-border-light text-foreground hover:border-primary"
              }`}
            >
              {KIND_LABEL[k]}
              {summary && (
                <span className="ml-1 text-muted-foreground">
                  {(summary[k] ?? 0).toLocaleString()}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <Records key={kind} kind={kind} />
    </div>
  )
}

/** One kind's records, newest first, with "Load more". */
function Records({ kind }: { kind: EarlierKind }) {
  const [open, setOpen] = useState<Receipt | null>(null)
  const fetchPage = useCallback(
    (page: number) => earlierApi.list(kind, page, PER_PAGE),
    [kind]
  )
  const list = usePagedList(fetchPage)

  return (
    <>
      <div className="flex w-full flex-col items-start gap-[8px]">
        {list.error ? (
          <p className="w-full py-8 text-center font-satoshi text-sm text-muted-foreground">
            {list.error}
          </p>
        ) : !list.items ? (
          <div className="flex w-full justify-center py-8 text-primary">
            <Spinner className="size-6" />
          </div>
        ) : list.items.length === 0 ? (
          <p className="w-full py-8 text-center font-satoshi text-sm text-muted-foreground">
            Nothing here
          </p>
        ) : (
          list.items.map((r) => {
            const status = STATUS[r.status] ?? {
              label: r.status,
              color: "rgb(152, 162, 179)",
            }
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setOpen(receipt(r))}
                className="flex w-full shrink-0 items-center justify-between rounded-[16px] border border-card-border p-[10px] text-left shadow-[0px_4px_51.2px_0px_rgba(169,174,177,0.2)] transition-colors hover:bg-gray20/50"
              >
                <div className="flex min-w-0 flex-1 flex-col items-start gap-[4px]">
                  <p className="w-full truncate font-satoshi text-[13px] font-medium text-foreground">
                    {r.title}
                  </p>
                  <p className="w-full truncate font-satoshi text-[11px] text-muted-foreground">
                    {subtitle(r)}
                  </p>
                  <p className="font-satoshi text-[10px] text-muted-foreground">
                    {r.occurred_at ? longDate(r.occurred_at) : ""}
                  </p>
                </div>
                <div className="ml-2 flex flex-col items-end justify-center gap-[5px]">
                  <p
                    className={`text-right font-satoshi text-[14px] font-bold whitespace-nowrap ${r.kind === "funding" ? "text-success" : "text-foreground"}`}
                  >
                    {r.kind === "funding" ? "+" : ""}
                    {naira(r.amount.amount)}
                  </p>
                  <span className="flex items-center gap-[4px]">
                    <span
                      className="size-[6px] shrink-0 rounded-full"
                      style={{ backgroundColor: status.color }}
                    ></span>
                    <span
                      className="font-satoshi text-[10px] font-medium whitespace-nowrap"
                      style={{ color: status.color }}
                    >
                      {status.label}
                    </span>
                  </span>
                </div>
              </button>
            )
          })
        )}
      </div>
      {list.items && list.hasMore && (
        <button
          type="button"
          disabled={list.loadingMore}
          onClick={() => void list.loadMore()}
          className="flex items-center gap-[4px] text-primary transition-opacity hover:opacity-80 disabled:opacity-50"
        >
          <span className="font-satoshi text-[12px] font-medium whitespace-nowrap">
            {list.loadingMore ? "Loading…" : "Load more"}
          </span>
          <I_dbd8e5e className="size-[16px]" />
        </button>
      )}
      <ReceiptModal receipt={open} onClose={() => setOpen(null)} />
    </>
  )
}
