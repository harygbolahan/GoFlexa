import { Dialog } from "radix-ui"
import { toast } from "react-toastify"
import { I_18edf81, I_b9be46a, I_e414c2b } from "@/components/icons/gen"
import type { WalletTx } from "@/context/AppContext"
import { shortDate } from "@/mock/helpers"

interface ReceiptModalProps {
  tx: WalletTx | null
  onClose: () => void
}

/** Branded deposit receipt (orange card with dashed rows, Share / Download). */
export function ReceiptModal({ tx, onClose }: ReceiptModalProps) {
  if (!tx) return null

  const rows: [string, string][] = [
    ["Deposited to", "USD wallet"],
    ["Method", tx.method],
    ["Status", tx.status[0].toUpperCase() + tx.status.slice(1)],
    ["Date", shortDate(tx.createdAt)],
    ["Transaction ID", tx.txid],
  ]

  const text =
    `GoFlexa receipt\nAmount: +$${tx.amount.toFixed(2)}\n` +
    rows.map(([k, v]) => `${k}: ${v}`).join("\n")

  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-overlay-show data-[state=closed]:animate-overlay-hide" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[393px] -translate-x-1/2 -translate-y-1/2 rounded-none border border-none border-border-light bg-transparent p-0 text-foreground shadow-none focus:outline-none data-[state=open]:animate-content-show data-[state=closed]:animate-content-hide"
        >
          <Dialog.Title className="sr-only">Transaction receipt</Dialog.Title>
          <div className="relative flex w-full flex-col gap-4">
            <Dialog.Close
              aria-label="Close"
              className="absolute -top-1 -right-1 z-10 flex size-8 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm"
            >
              <I_b9be46a className="size-5" />
            </Dialog.Close>
            <div
              className="relative w-full overflow-hidden rounded-2xl bg-[#ff5b2e] bg-cover bg-center p-4"
              style={{ backgroundImage: 'url("/assets/receipt-bg.png")' }}
            >
              <div className="relative flex w-full flex-col items-center gap-3.5">
                <div className="flex items-center gap-1">
                  <img src="/assets/logo-old.png" alt="GoFlexa" className="size-7" />
                  <span className="text-2xl font-semibold whitespace-nowrap text-white">
                    GoFlexa
                  </span>
                </div>
                <div className="flex w-full flex-col items-center gap-5 rounded-2xl bg-white p-4">
                  <div className="flex w-full flex-col items-center gap-1">
                    <p className="text-[8px] font-medium tracking-wide text-[#747e8e] uppercase">
                      Amount
                    </p>
                    <div className="flex flex-col items-center gap-0.5">
                      <p className="text-xl font-bold text-[#1a1a1a]">+${tx.amount.toFixed(2)}</p>
                      <p className="text-[10px] font-medium text-[#1f2228]">Wallet deposit</p>
                    </div>
                  </div>
                  <div className="flex w-full flex-col gap-3">
                    {rows.map(([k, v], i) => (
                      <div key={k} className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-3 text-[10px]">
                          <span className="text-[#667085]">{k}</span>
                          <span className="text-right font-medium text-[#1f2228]">{v}</span>
                        </div>
                        {i < rows.length - 1 && (
                          <div className="h-px w-full border-t border-dashed border-[#e5e7eb]"></div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                <p className="w-[240px] text-center text-[9px] leading-snug font-medium text-white">
                  Issues with this transaction? Contact{" "}
                  <span className="underline">help@goflexa.co</span> or Telegram @goflexa
                </p>
              </div>
            </div>
            <div className="flex w-full items-center gap-2.5">
              <button
                type="button"
                onClick={async () => {
                  if (navigator.share) {
                    await navigator.share({ title: "GoFlexa receipt", text }).catch(() => {})
                  } else {
                    await navigator.clipboard?.writeText(text)
                    toast.success("Receipt copied to clipboard")
                  }
                }}
                className="flex h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl border border-border bg-background px-6 py-3 font-satoshi text-sm font-medium text-foreground disabled:opacity-70"
              >
                <I_e414c2b className="size-[18px]" />
                Share
              </button>
              <button
                type="button"
                onClick={() => {
                  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }))
                  const a = document.createElement("a")
                  a.href = url
                  a.download = `receipt-${tx.txid.slice(0, 8)}.txt`
                  a.click()
                  URL.revokeObjectURL(url)
                }}
                className="flex h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 font-satoshi text-sm font-medium text-white disabled:opacity-70"
              >
                <I_18edf81 className="size-[18px]" />
                Download
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
