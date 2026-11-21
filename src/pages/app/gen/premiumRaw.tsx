import {
  I_34f1f0c,
  I_4235ee4,
  I_7926f34,
  I_976044a,
  I_a3a0a03,
  I_f219f2d,
} from "@/components/icons/gen"

export function premiumRaw() {
  return (
    <>
      <main className="min-w-0 flex-1 lg:pl-2">
        <div className="flex w-full flex-col gap-4">
          <div className="flex w-full flex-col gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Back button"
                className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden md:size-10 lg:size-12"
              >
                <I_7926f34 className="size-4 lg:size-5" />
              </button>
              <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
                Premium Subscription
              </p>
              <button
                type="button"
                aria-label="Purchase history"
                className="ml-auto flex items-center justify-center gap-1 rounded-full bg-card px-4 py-1 text-foreground hover:bg-background"
              >
                <I_a3a0a03 className="size-4 lg:size-5" /> History
              </button>
            </div>
            <div className="flex w-full flex-col gap-5">
              <a
                href="https://youtu.be/8DiMi-s4kS0?si=Ye95YwTpBbg1wiGT"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
              >
                <I_4235ee4 className="size-4 shrink-0 text-destructive" />
                <p className="flex-1 text-xs font-medium text-foreground">
                  Watch tutorial on how to use Premium Subscription
                </p>
                <I_f219f2d className="size-5 shrink-0 text-primary" />
              </a>
              <div className="flex w-full flex-col gap-4">
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-xl border border-border-light bg-background px-3.5 py-4 text-left"
                >
                  <span className="flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray20">
                    <I_34f1f0c className="size-9" />
                  </span>
                  <div className="flex flex-1 flex-col gap-1">
                    <p className="text-[15px] font-medium text-foreground">
                      Telegram Premium
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Starting at $19.99 (delivered directly via Telegram)
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-xl border border-border-light bg-background px-3.5 py-4 text-left"
                >
                  <I_976044a className="size-11 shrink-0 overflow-hidden rounded-full" />
                  <div className="flex flex-1 flex-col gap-1">
                    <p className="text-[15px] font-medium text-foreground">
                      Snapchat +
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Starting at $9.99 (delivered as a gift via Snapchat DM)
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
