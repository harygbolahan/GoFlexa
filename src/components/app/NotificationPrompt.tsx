import { Modal } from "@/components/app/Modal"

interface NotificationPromptProps {
  open: boolean
  onClose: () => void
  onEnable: () => void
}

export function NotificationPrompt({ open, onClose, onEnable }: NotificationPromptProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      width={420}
      contentStyle={{ border: "1px solid rgb(239, 236, 236)", background: "rgb(255, 255, 255)" }}
    >
      <div className="flex w-[95vw] flex-col items-center p-6 text-center sm:w-96 md:p-8">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <svg
            className="h-10 w-10 text-primary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>
        </div>
        <h2 className="mb-2 font-satoshi text-2xl font-bold text-foreground">
          Turn on notifications
        </h2>
        <p className="mb-6 max-w-[280px] font-satoshi text-sm leading-relaxed text-muted-foreground">
          Get instant alerts for your orders and messages
        </p>
        <div className="flex w-full gap-3">
          <button
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-[75px] border border-border bg-transparent py-3 text-center text-sm font-semibold text-foreground transition-colors hover:bg-muted dark:border-border/50 dark:hover:bg-white/5"
          >
            Not now
          </button>
          <button
            onClick={onEnable}
            className="flex-1 cursor-pointer rounded-[75px] bg-primary py-3 text-center text-sm font-semibold text-white shadow-md shadow-primary/20 transition-all hover:scale-[1.02] hover:opacity-90 active:scale-[0.98]"
          >
            Enable
          </button>
        </div>
      </div>
    </Modal>
  )
}
