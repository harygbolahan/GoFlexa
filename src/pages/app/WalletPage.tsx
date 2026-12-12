import { useCallback, useEffect, useEffectEvent, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import {
  I_2b824e3,
  I_3d773be,
  I_423511c,
  I_d4b70c2,
  I_dbd8e5e,
  I_ecd2f32,
  I_fafc7c4,
} from "@/components/icons/gen"
import { Spinner } from "@/components/auth/Spinner"
import { AddFundsModal } from "@/components/app/wallet/AddFundsModal"
import { EarlierHistoryList, useEarlierSummary } from "@/components/app/EarlierHistory"
import { ReceiptModal, type Receipt } from "@/components/app/wallet/ReceiptModal"
import { useApp } from "@/context/AppContext"
import { usePagedList } from "@/lib/usePagedList"
import {
  formatMoney,
  toNumber,
  walletApi,
  type Deposit,
  type DepositStatus,
  type LedgerEntry,
  type LedgerEntryType,
} from "@/lib/api/wallet"
import type { SupportIntent } from "@/lib/api/support"
import { payWithBachs } from "@/lib/bachsCheckout"
import { announceDeposit, DEPOSITS_CHANGED } from "@/lib/depositWatch"
import { longDate, shortDate } from "@/mock/helpers"

const TABS = ["Deposits", "Transactions"] as const
/** "Earlier" (funding from before the account moved here) only shows for customers who have some. */
type Tab = (typeof TABS)[number] | "Earlier"

const PER_PAGE = 10
/** How often pending deposits are re-checked (the backend asks the provider at most once a minute). */
const POLL_MS = 10_000

const DEPOSIT_STATUS: Record<DepositStatus, { label: string; color: string }> = {
  pending: { label: "Pending", color: "rgb(247, 144, 9)" },
  paid: { label: "Paid", color: "rgb(18, 183, 106)" },
  underpaid: { label: "Underpaid", color: "rgb(247, 144, 9)" },
  failed: { label: "Failed", color: "rgb(240, 68, 56)" },
  expired: { label: "Expired", color: "rgb(152, 162, 179)" },
  needs_review: { label: "Under review", color: "rgb(247, 144, 9)" },
}

const GATEWAY_LABEL: Record<string, string> = {
  cryptomus: "Crypto",
  bachs: "Local payment",
  pocketfi: "Bank transfer",
  paymentpoint: "Bank transfer",
}

const ENTRY_LABEL: Record<LedgerEntryType, string> = {
  deposit: "Deposit",
  purchase: "Purchase",
  refund: "Refund",
  upgrade: "Tier upgrade",
  bonus: "Bonus",
  referral: "Referral reward",
  adjustment: "Adjustment",
  opening_balance: "Opening balance",
  fee: "Fee",
}

const isOpen = (d: Deposit) =>
  d.status === "pending" && (!d.expires_at || new Date(d.expires_at).getTime() > Date.now())

const signed = (amount: string, currency = "USD") => {
  const text = formatMoney({ amount, currency })
  return Number(amount) > 0 ? `+${text}` : text
}

function depositReceipt(d: Deposit): Receipt {
  const rows: [string, string][] = [
    ["Deposited to", "USD wallet"],
    ["Method", GATEWAY_LABEL[d.gateway] ?? d.gateway],
    ["Status", DEPOSIT_STATUS[d.status].label],
    ["Amount requested", formatMoney(d.requested)],
  ]
  if (d.paid) rows.push(["Amount paid", formatMoney(d.paid)])
  if (d.fee && toNumber(d.fee) > 0) rows.push(["Fee", formatMoney(d.fee)])
  if (d.credited) rows.push(["Credited", formatMoney(d.credited)])
  rows.push(["Date", shortDate(d.created_at)], ["Reference", d.uuid])
  return {
    amount: d.credited ? signed(d.credited.amount) : formatMoney(d.requested),
    subtitle: "Wallet deposit",
    rows,
    reference: d.uuid,
  }
}

function entryReceipt(e: LedgerEntry): Receipt {
  const rows: [string, string][] = [["Type", ENTRY_LABEL[e.type] ?? e.type]]
  if (e.description) rows.push(["Description", e.description])
  if (e.original_amount) rows.push(["Original amount", formatMoney(e.original_amount)])
  rows.push(
    ["Balance after", formatMoney(e.balance_after)],
    ["Date", shortDate(e.created_at)],
    ["Reference", e.reference]
  )
  return { amount: signed(e.amount.amount), subtitle: ENTRY_LABEL[e.type] ?? "Transaction", rows, reference: e.reference }
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="rounded-md transition-colors duration-200 hover:bg-whiteGrey focus:ring-2 focus:ring-ring focus:outline-none"
      title="Copy to clipboard"
      onClick={(e) => {
        e.stopPropagation()
        void navigator.clipboard?.writeText(text)
        setDone(true)
        toast.success("Copied to clipboard")
        setTimeout(() => setDone(false), 1500)
      }}
    >
      <div className="relative h-4 w-4">
        <I_3d773be
          className={`absolute inset-0 h-4 w-4 text-muted-foreground transition-all duration-300 ${done ? "scale-75 opacity-0" : "scale-100 opacity-100"}`}
        />
        <I_d4b70c2
          className={`absolute inset-0 h-4 w-4 text-success transition-all duration-300 ${done ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}
        />
      </div>
    </button>
  )
}

function StatCard({
  label,
  value,
  note,
  tone,
}: {
  label: string
  value: string
  note: string
  tone: "in" | "out"
}) {
  return (
    <div className="flex min-w-0 flex-1 basis-[calc(50%-7px)] flex-col items-start justify-center rounded-[16px] md:flex-[1_0_0] md:basis-0">
      <div className="flex w-full items-start gap-3 md:gap-[16px]">
        <div
          className={`flex size-[40px] shrink-0 items-center justify-center overflow-hidden rounded-[59px] md:size-[47px] ${tone === "in" ? "bg-success-surface" : "bg-destructive-surface"}`}
        >
          {tone === "in" ? (
            <I_423511c className="size-[14px] rotate-90 text-success md:size-[16px]" />
          ) : (
            <I_2b824e3 className="size-[14px] -rotate-90 text-primary md:size-[16px]" />
          )}
        </div>
        <div className="flex min-w-0 flex-col items-start justify-center leading-normal text-foreground not-italic">
          <p className="font-satoshi text-[11px] whitespace-nowrap md:text-xs">{label}</p>
          <p className="font-satoshi text-[13px] font-bold md:text-sm">{value}</p>
          <p className="h-[17px] font-satoshi text-[11px] md:text-[12px]">{note}</p>
        </div>
      </div>
    </div>
  )
}

function Row({
  credit,
  title,
  subtitle,
  reference,
  amount,
  status,
  date,
  action,
  onOpen,
}: {
  credit: boolean
  title: string
  subtitle: string
  reference: string
  amount: string
  status?: { label: string; color: string }
  date: string
  action?: React.ReactNode
  onOpen: () => void
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${title} ${amount} — view receipt`}
      onClick={onOpen}
      onKeyDown={(e) => e.key === "Enter" && onOpen()}
      className="flex w-full shrink-0 cursor-pointer items-center justify-between rounded-[16px] border border-card-border p-[8px] shadow-[0px_4px_51.2px_0px_rgba(169,174,177,0.2)] transition-colors hover:bg-gray20/50"
    >
      <div className="flex min-w-0 flex-1 items-center gap-[8px]">
        <div
          className={`flex size-[35px] shrink-0 items-center justify-center overflow-hidden rounded-[30px] ${credit ? "bg-success-surface" : "bg-destructive-surface"}`}
        >
          {credit ? (
            <I_423511c className="size-[16px] rotate-90 text-success" />
          ) : (
            <I_2b824e3 className="size-[16px] -rotate-90 text-primary" />
          )}
        </div>
        <div className="flex min-w-0 flex-col items-start gap-[4px] leading-normal not-italic">
          <p className="w-full truncate font-satoshi text-[13px] font-medium text-foreground">{title}</p>
          <p className="-mb-0.5 w-full truncate font-satoshi text-[11px] text-muted-foreground">{subtitle}</p>
          <div className="flex items-center gap-2">
            <span className="font-satoshi text-[10px] whitespace-nowrap text-muted-foreground" title={reference}>
              Ref: {reference.slice(0, 11)}…
            </span>
            <CopyButton text={reference} />
          </div>
          {action}
        </div>
      </div>
      <div className="ml-2 flex flex-col items-end justify-center gap-[5px]">
        <p
          className={`min-w-full text-right font-satoshi text-[14px] font-bold ${credit ? "text-success" : "text-foreground"}`}
        >
          {amount}
        </p>
        {status && (
          <div className="flex w-full items-center justify-end gap-[4px]">
            <span className="size-[6px] shrink-0 rounded-full" style={{ backgroundColor: status.color }}></span>
            <p className="font-satoshi text-[10px] font-medium whitespace-nowrap" style={{ color: status.color }}>
              {status.label}
            </p>
          </div>
        )}
        <p className="font-satoshi text-[10px] whitespace-nowrap text-muted-foreground">{date}</p>
        <span className="flex items-center gap-0.5 font-satoshi text-[10px] font-medium text-primary">
          Receipt
          <I_fafc7c4 className="size-3" />
        </span>
      </div>
    </div>
  )
}

export function WalletPage() {
  const navigate = useNavigate()
  const { wallet, refreshWallet } = useApp()
  const [tab, setTab] = useState<Tab>("Deposits")
  const [hidden, setHidden] = useState(false)
  const [funds, setFunds] = useState(false)
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [version, setVersion] = useState(0)

  const fetchDeposits = useCallback((page: number) => walletApi.deposits(page, PER_PAGE), [])
  const fetchEntries = useCallback((page: number) => walletApi.transactions(page, PER_PAGE), [])
  const deposits = usePagedList(fetchDeposits, version)
  const entries = usePagedList(fetchEntries, version)

  // Coming back from checkout: keep asking about open deposits until they settle.
  const pending = (deposits.items ?? []).filter(isOpen).map((d) => d.uuid)
  const pendingKey = pending.join(",")
  const { setItems: setDeposits } = deposits
  const onSettled = useEffectEvent((d: Deposit) => {
    announceDeposit(d)
    void refreshWallet()
    setVersion((v) => v + 1)
  })

  // A deposit started or paid in the Bachs popup: show it straight away.
  useEffect(() => {
    const reload = () => setVersion((v) => v + 1)
    window.addEventListener(DEPOSITS_CHANGED, reload)
    return () => window.removeEventListener(DEPOSITS_CHANGED, reload)
  }, [])

  const continuePayment = (d: Deposit) => {
    void payWithBachs(d, () => {
      void refreshWallet()
      setVersion((v) => v + 1)
    }).catch((err: unknown) => toast.error(err instanceof Error ? err.message : "Unable to open the payment page"))
  }

  useEffect(() => {
    if (!pendingKey) return
    const uuids = pendingKey.split(",")
    const timer = setInterval(() => {
      for (const uuid of uuids) {
        walletApi.deposit(uuid).then(
          (fresh) => {
            if (fresh.status === "pending") return
            setDeposits((list) => list?.map((d) => (d.uuid === uuid ? fresh : d)) ?? list)
            onSettled(fresh)
          },
          () => {}
        )
      }
    }, POLL_MS)
    return () => clearInterval(timer)
  }, [pendingKey, setDeposits])

  const list = tab === "Deposits" ? deposits : entries
  const remaining = wallet?.remaining_today
  const earlier = useEarlierSummary()
  const tabs: Tab[] = earlier && earlier.funding > 0 ? [...TABS, "Earlier"] : [...TABS]

  return (
    <div>
      <div className="flex w-full flex-col items-start gap-4 md:gap-6">
        <div className="flex w-full flex-col items-start leading-normal not-italic md:gap-1">
          <h1 className="w-full font-satoshi text-base font-semibold text-foreground md:text-2xl lg:text-3xl xl:text-4xl">
            Wallet
          </h1>
          <p className="w-full font-satoshi text-xs text-muted-foreground md:text-sm">
            Manage your balance and transactions securely
          </p>
        </div>
        <div className="flex w-full flex-col items-start gap-4 md:gap-[20px]">
          <div
            className="relative flex w-full shrink-0 items-start justify-between overflow-hidden rounded-[17px] p-4 md:px-[27px] md:py-[23px]"
            style={{
              backgroundImage: "linear-gradient(51.92deg, rgb(254, 99, 3) 50.625%, rgb(255, 178, 136) 136.22%)",
            }}
          >
            <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
              <div className="flex flex-col items-start gap-[4px]">
                <p className="font-satoshi text-[12px] whitespace-nowrap text-balanceLabel">Account balance</p>
                <div className="flex w-full items-center gap-[5px]">
                  <p className="font-satoshi text-[20px] font-bold tracking-[-1px] whitespace-nowrap text-white md:text-[24px]">
                    {!wallet ? <Spinner /> : hidden ? "••••" : formatMoney(wallet.balance)}
                  </p>
                  <button
                    type="button"
                    aria-label={hidden ? "Show balance" : "Hide balance"}
                    onClick={() => setHidden((h) => !h)}
                    className="text-white/80 transition-colors hover:text-white"
                  >
                    <I_ecd2f32 className="size-[14px]" />
                  </button>
                </div>
              </div>
              <div className="flex w-full gap-1 md:gap-2">
                <button
                  type="button"
                  onClick={() => setFunds(true)}
                  className="flex items-center justify-center gap-[4px] rounded-[75px] bg-white p-[8px] px-4 text-primary transition-colors hover:bg-white/90"
                >
                  <I_423511c className="size-[16px] rotate-90 max-md:hidden" />
                  <span className="text-center font-satoshi text-[14px] font-medium whitespace-nowrap">Deposit</span>
                </button>
              </div>
            </div>
            <img
              src="/assets/wallet/wallet-illustration.png"
              alt="Wallet"
              width="110"
              height="110"
              className="ml-3 h-[72px] w-[72px] shrink-0 object-contain md:h-[110px] md:w-[110px]"
            />
          </div>

          <div className="flex w-full flex-wrap items-center gap-[14px] rounded-[16px] bg-card p-[12px] md:flex-nowrap">
            <StatCard
              label="Total funding"
              value={wallet ? formatMoney(wallet.total_funded) : "—"}
              note="All deposits"
              tone="in"
            />
            <div className="relative hidden h-[58px] w-0 shrink-0 border-r border-card-border md:block"></div>
            <StatCard
              label="Total spent"
              value={wallet ? formatMoney(wallet.total_spent) : "—"}
              note="After refunds"
              tone="out"
            />
            <div className="relative hidden h-[58px] w-0 shrink-0 border-r border-card-border md:block"></div>
            <StatCard
              label="Spent today"
              value={wallet ? formatMoney(wallet.spent_today) : "—"}
              note={
                wallet?.daily_limit && remaining
                  ? `${formatMoney(remaining)} left of ${formatMoney(wallet.daily_limit)}`
                  : "Since midnight"
              }
              tone="out"
            />
          </div>

          <div className="flex w-full flex-col items-center justify-center gap-[16px]">
            <div className="flex w-full items-center justify-between">
              <div className="no-scrollbar flex w-full items-center overflow-x-auto">
                {tabs.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`flex shrink-0 items-center justify-center border-b border-solid px-2 py-[10px] md:px-[10px] ${
                      tab === t ? "border-primary" : "border-transparent"
                    }`}
                  >
                    <span
                      className={`font-satoshi text-[13px] whitespace-nowrap md:text-[14px] ${
                        tab === t ? "font-bold text-primary" : "font-normal text-foreground"
                      }`}
                    >
                      {t}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  navigate("/account/support", {
                    state: { newTicket: { category: "deposit" } } satisfies SupportIntent,
                  })
                }
                className="hidden items-center justify-center rounded-lg bg-primary px-5 py-1.5 font-satoshi text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-primary/90 sm:flex"
              >
                Report Transaction
              </button>
            </div>

            {tab === "Earlier" ? (
              <EarlierHistoryList kinds={["funding"]} summary={earlier} />
            ) : (
              <>
            <div className="flex w-full flex-col items-start gap-[8px]">
              {list.error ? (
                <div className="flex w-full flex-col items-center gap-3 py-8 text-center font-satoshi text-sm text-muted-foreground">
                  <p>{list.error}</p>
                  <button type="button" className="appOutlineBtn" onClick={() => setVersion((v) => v + 1)}>
                    Try again
                  </button>
                </div>
              ) : !list.items ? (
                <div className="flex w-full justify-center py-8 text-primary">
                  <Spinner className="size-6" />
                </div>
              ) : list.items.length === 0 ? (
                <p className="w-full py-8 text-center font-satoshi text-sm text-muted-foreground">
                  {tab === "Deposits" ? "No deposits yet" : "No transactions yet"}
                </p>
              ) : tab === "Deposits" ? (
                (deposits.items ?? []).map((d) => (
                  <Row
                    key={d.uuid}
                    credit
                    title="Deposit"
                    subtitle={`${GATEWAY_LABEL[d.gateway] ?? d.gateway}${d.network ? ` · ${d.network}` : ""}`}
                    reference={d.uuid}
                    amount={d.credited ? signed(d.credited.amount) : formatMoney(d.requested)}
                    status={DEPOSIT_STATUS[d.status]}
                    date={longDate(d.created_at)}
                    onOpen={() => setReceipt(depositReceipt(d))}
                    action={
                      d.checkout_url && isOpen(d) ? (
                        <a
                          href={d.checkout_url}
                          onClick={(e) => {
                            e.stopPropagation()
                            if (d.gateway !== "bachs") return
                            e.preventDefault()
                            continuePayment(d)
                          }}
                          className="font-satoshi text-[11px] font-medium text-primary hover:underline"
                        >
                          Continue payment
                        </a>
                      ) : undefined
                    }
                  />
                ))
              ) : (
                (entries.items ?? []).map((e) => (
                  <Row
                    key={e.id}
                    credit={Number(e.amount.amount) > 0}
                    title={ENTRY_LABEL[e.type] ?? e.type}
                    subtitle={e.description ?? `Balance after: ${formatMoney(e.balance_after)}`}
                    reference={e.reference}
                    amount={signed(e.amount.amount)}
                    date={longDate(e.created_at)}
                    onOpen={() => setReceipt(entryReceipt(e))}
                  />
                ))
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
              </>
            )}
          </div>
        </div>
      </div>
      <AddFundsModal open={funds} onClose={() => setFunds(false)} />
      <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  )
}
