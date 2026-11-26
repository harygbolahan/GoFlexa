import { BrandLogo } from "@/components/BrandLogo"
import { Dialog } from "radix-ui"
import { toast } from "react-toastify"
import { I_18edf81, I_b9be46a, I_e414c2b } from "@/components/icons/gen"
import { telegramHandle, usePublicConfig } from "@/lib/api/config"

/** What the receipt card shows; the wallet page builds it from a deposit or a transaction. */
export interface Receipt {
  /** Signed and formatted, e.g. "+$10.00". */
  amount: string
  /** Under the amount, e.g. "Wallet deposit". */
  subtitle: string
  rows: [string, string][]
  /** Used in the downloaded file's name. */
  reference: string
}

interface ReceiptModalProps {
  receipt: Receipt | null
  onClose: () => void
}

interface BrandConfig {
  name?: string
  support_email?: string | null
  support_telegram?: string | null
}

/** Branded receipt (orange card with dashed rows, Share / Download). */
export function ReceiptModal({ receipt, onClose }: ReceiptModalProps) {
  const config = usePublicConfig()
  if (!receipt) return null

  const brand = (config?.brand ?? {}) as BrandConfig
  const brandName = brand.name ?? "GoFlexa"
  const supportEmail = brand.support_email?.trim() || null
  const supportTelegram = telegramHandle(brand.support_telegram)
  const contacts = [supportEmail, supportTelegram && `Telegram ${supportTelegram}`].filter(Boolean) as string[]
  const { rows } = receipt

  const text =
    `${brandName} receipt\nAmount: ${receipt.amount}\n` +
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
              className="relative w-full overflow-hidden rounded-2xl bg-[#FE6303] bg-cover bg-center p-4"
              style={{ backgroundImage: 'url("/assets/receipt-bg.png")' }}
            >
              <div className="relative flex w-full flex-col items-center gap-3.5">
                <div className="flex items-center rounded-full bg-white px-3 py-1.5">
                  <BrandLogo variant="light" className="h-6" />
                </div>
                <div className="flex w-full flex-col items-center gap-5 rounded-2xl bg-white p-4">
                  <div className="flex w-full flex-col items-center gap-1">
                    <p className="text-[8px] font-medium tracking-wide text-[#747e8e] uppercase">
                      Amount
                    </p>
                    <div className="flex flex-col items-center gap-0.5">
                      <p className="text-xl font-bold text-[#1a1a1a]">{receipt.amount}</p>
                      <p className="text-[10px] font-medium text-[#1f2228]">{receipt.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex w-full flex-col gap-3">
                    {rows.map(([k, v], i) => (
                      <div key={k} className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-3 text-[10px]">
                          <span className="shrink-0 text-[#667085]">{k}</span>
                          <span className="text-right font-medium break-all text-[#1f2228]">{v}</span>
                        </div>
                        {i < rows.length - 1 && (
                          <div className="h-px w-full border-t border-dashed border-[#e5e7eb]"></div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                {contacts.length > 0 && (
                  <p className="w-[240px] text-center text-[9px] leading-snug font-medium text-white">
                    Issues with this transaction? Contact{" "}
                    <span className="underline">{contacts.join(" or ")}</span>
                  </p>
                )}
              </div>
            </div>
            <div className="flex w-full items-center gap-2.5">
              <button
                type="button"
                onClick={async () => {
                  if (navigator.share) {
                    await navigator.share({ title: `${brandName} receipt`, text }).catch(() => {})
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
                  a.download = `receipt-${receipt.reference.slice(0, 12)}.txt`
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
