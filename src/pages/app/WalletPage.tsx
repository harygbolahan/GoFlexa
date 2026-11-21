import { useState } from "react"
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
import { AddFundsModal } from "@/components/app/wallet/AddFundsModal"
import { ReceiptModal } from "@/components/app/wallet/ReceiptModal"
import { useApp, type WalletTx } from "@/context/AppContext"
import { longDate, money } from "@/mock/helpers"

const TABS = ["Deposit History", "Withdrawal History", "Security"] as const
type Tab = (typeof TABS)[number]

const STATUS: Record<WalletTx["status"], { label: string; color: string }> = {
  pending: { label: "Pending", color: "rgb(247, 144, 9)" },
  completed: { label: "Completed", color: "rgb(18, 183, 106)" },
  failed: { label: "Failed", color: "rgb(240, 68, 56)" },
}

const PREVIEW = 3

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="rounded-md transition-colors duration-200 hover:bg-whiteGrey focus:ring-2 focus:ring-ring focus:outline-none"
      title="Copy to clipboard"
      onClick={(e) => {
        e.stopPropagation()
        navigator.clipboard?.writeText(text)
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

export function WalletPage() {
  const navigate = useNavigate()
  const { user, deposits, withdrawals } = useApp()
  const [tab, setTab] = useState<Tab>("Deposit History")
  const [hidden, setHidden] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [funds, setFunds] = useState(false)
  const [receipt, setReceipt] = useState<WalletTx | null>(null)

  const totalDeposit = deposits
    .filter((d) => d.status === "completed")
    .reduce((s, d) => s + d.amount, 0)
  const totalWithdrawal = withdrawals
    .filter((d) => d.status === "completed")
    .reduce((s, d) => s + d.amount, 0)

  const list =
    tab === "Deposit History"
      ? deposits
      : tab === "Withdrawal History"
        ? withdrawals
        : []
  const shown = showAll ? list : list.slice(0, PREVIEW)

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
              backgroundImage:
                "linear-gradient(51.92deg, rgb(255, 90, 53) 50.625%, rgb(221, 131, 123) 136.22%)",
            }}
          >
            <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
              <div className="flex flex-col items-start gap-[4px]">
                <div className="flex flex-wrap items-center gap-[6px]">
                  <p className="font-satoshi text-[12px] whitespace-nowrap text-balanceLabel">
                    Account balance
                  </p>
                </div>
                <div className="flex w-full items-center gap-[5px]">
                  <p className="font-satoshi text-[20px] font-bold tracking-[-1px] whitespace-nowrap text-white md:text-[24px]">
                    {hidden ? "••••" : money(user.balance)}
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
                <div>
                  <button
                    type="button"
                    onClick={() => setFunds(true)}
                    className="flex w-full items-center justify-center gap-[4px] rounded-[75px] bg-white p-[8px] px-4 text-primary transition-colors hover:bg-white/90"
                  >
                    <I_423511c className="size-[16px] rotate-90 max-md:hidden" />
                    <span className="text-center font-satoshi text-[14px] font-medium whitespace-nowrap md:w-[49px]">
                      Deposit
                    </span>
                  </button>
                </div>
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
            <div className="flex min-w-0 flex-1 basis-[calc(50%-7px)] flex-col items-start justify-center rounded-[16px] md:flex-[1_0_0] md:basis-0">
              <div className="flex w-full items-start gap-3 md:gap-[16px]">
                <div className="flex size-[40px] shrink-0 items-center justify-center overflow-hidden rounded-[59px] bg-success-surface md:size-[47px]">
                  <I_423511c className="size-[14px] rotate-90 text-success md:size-[16px]" />
                </div>
                <div className="flex min-w-0 flex-col items-start justify-center leading-normal text-foreground not-italic">
                  <p className="font-satoshi text-[11px] whitespace-nowrap md:text-xs">
                    Total Deposit
                  </p>
                  <p className="font-satoshi text-[13px] font-bold md:text-sm">
                    {money(totalDeposit)}
                  </p>
                  <p className="h-[17px] font-satoshi text-[11px] md:text-[12px]">
                    All time
                  </p>
                </div>
              </div>
            </div>
            <div className="relative hidden h-[58px] w-0 shrink-0 border-r border-card-border md:block"></div>
            <div className="flex min-w-0 flex-1 basis-[calc(50%-7px)] flex-col items-start justify-center rounded-[16px] md:flex-[1_0_0] md:basis-0">
              <div className="flex w-full items-start gap-3 md:gap-[16px]">
                <div className="flex size-[40px] shrink-0 items-center justify-center overflow-hidden rounded-[59px] bg-destructive-surface md:size-[47px]">
                  <I_2b824e3 className="size-[14px] -rotate-90 text-primary md:size-[16px]" />
                </div>
                <div className="flex min-w-0 flex-col items-start justify-center leading-normal text-foreground not-italic">
                  <p className="font-satoshi text-[11px] whitespace-nowrap md:text-xs">
                    Total Withdrawal
                  </p>
                  <p className="font-satoshi text-[13px] font-bold md:text-sm">
                    {money(totalWithdrawal)}
                  </p>
                  <p className="h-[17px] font-satoshi text-[11px] md:text-[12px]">
                    All time
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col items-center justify-center gap-[16px]">
            <div className="flex w-full items-center justify-between">
              <div className="no-scrollbar flex w-full items-center overflow-x-auto">
                {TABS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTab(t)
                      setShowAll(false)
                    }}
                    className={`flex shrink-0 items-center justify-center border-b border-solid px-2 py-[10px] md:px-[10px] ${
                      tab === t ? "border-primary" : "border-transparent"
                    }`}
                  >
                    <span
                      className={`font-satoshi text-[13px] whitespace-nowrap md:text-[14px] ${
                        tab === t
                          ? "font-bold text-primary"
                          : "font-normal text-foreground"
                      }`}
                    >
                      {t}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate("/account/support")}
                className="hidden items-center justify-center rounded-lg bg-primary px-5 py-1.5 font-satoshi text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-primary/90 sm:flex"
              >
                Report Transaction
              </button>
            </div>

            <div className="flex w-full flex-col items-start gap-[8px]">
              {tab === "Security" ? (
                <p className="w-full py-8 text-center font-satoshi text-sm text-muted-foreground">
                  No security wallet transactions yet
                </p>
              ) : list.length === 0 ? (
                <p className="w-full py-8 text-center font-satoshi text-sm text-muted-foreground">
                  No {tab === "Deposit History" ? "deposit" : "withdrawal"}{" "}
                  transactions yet
                </p>
              ) : (
                shown.map((tx) => {
                  const st = STATUS[tx.status]
                  const isDeposit = tab === "Deposit History"
                  return (
                    <div
                      key={tx.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${isDeposit ? "Deposit" : "Withdrawal"} +$${tx.amount.toFixed(2)} — view receipt`}
                      onClick={() => setReceipt(tx)}
                      onKeyDown={(e) => e.key === "Enter" && setReceipt(tx)}
                      className="flex w-full shrink-0 cursor-pointer items-center justify-between rounded-[16px] border border-card-border p-[8px] shadow-[0px_4px_51.2px_0px_rgba(169,174,177,0.2)] transition-colors hover:bg-gray20/50"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-[8px]">
                        <div className="flex size-[35px] shrink-0 items-center justify-center overflow-hidden rounded-[30px] bg-success-surface">
                          <I_423511c className="size-[16px] rotate-90 text-success" />
                        </div>
                        <div className="flex min-w-0 flex-col items-start gap-[4px] leading-normal not-italic">
                          <p className="w-full truncate font-satoshi text-[13px] font-medium text-foreground">
                            {isDeposit ? "Deposit" : "Withdrawal"}
                          </p>
                          <p className="-mb-0.5 w-full truncate font-satoshi text-[11px] text-muted-foreground">
                            {tx.method}
                          </p>
                          <span>
                            <div className="flex items-center gap-2">
                              <span>
                                <span
                                  className="font-satoshi text-[10px] whitespace-nowrap text-muted-foreground"
                                  title={tx.txid}
                                >
                                  TXID: {tx.txid.slice(0, 11)}...
                                </span>
                              </span>
                              <CopyButton text={tx.txid} />
                            </div>
                          </span>
                        </div>
                      </div>
                      <div className="ml-2 flex flex-col items-end justify-center gap-[5px]">
                        <p className="min-w-full text-right font-satoshi text-[14px] font-bold text-success">
                          +${tx.amount.toFixed(2)}
                        </p>
                        <div className="flex w-full items-center justify-end gap-[4px]">
                          <span
                            className="size-[6px] shrink-0 rounded-full"
                            style={{ backgroundColor: st.color }}
                          ></span>
                          <p
                            className="font-satoshi text-[10px] font-medium whitespace-nowrap"
                            style={{ color: st.color }}
                          >
                            {st.label}
                          </p>
                        </div>
                        <p className="font-satoshi text-[10px] whitespace-nowrap text-muted-foreground">
                          {longDate(tx.createdAt)}
                        </p>
                        <span className="flex items-center gap-0.5 font-satoshi text-[10px] font-medium text-primary">
                          Receipt
                          <I_fafc7c4 className="size-3" />
                        </span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
            {list.length > PREVIEW && tab !== "Security" && (
              <button
                type="button"
                onClick={() => setShowAll((s) => !s)}
                className="flex items-center gap-[4px] text-primary transition-opacity hover:opacity-80"
              >
                <span className="font-satoshi text-[12px] font-medium whitespace-nowrap">
                  {showAll ? "Show less" : "View all transaction"}
                </span>
                <I_dbd8e5e
                  className={`size-[16px] transition-transform ${showAll ? "rotate-180" : ""}`}
                />
              </button>
            )}
          </div>
        </div>
      </div>
      <AddFundsModal open={funds} onClose={() => setFunds(false)} />
      <ReceiptModal tx={receipt} onClose={() => setReceipt(null)} />
    </div>
  )
}
