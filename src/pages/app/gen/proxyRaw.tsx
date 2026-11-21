import {
  I_00f32b3,
  I_06cfdc1,
  I_18a6e45,
  I_21fa58d,
  I_4235ee4,
  I_7926f34,
  I_d4d4075,
  I_f7f7bc5,
} from "@/components/icons/gen"

export function proxyRaw() {
  return (
    <>
      <main className="min-w-0 flex-1 lg:pl-2">
        <div className="flex w-full flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Back button"
                className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden md:size-10 lg:size-12"
              >
                <I_7926f34 className="size-4 lg:size-5" />
              </button>
              <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
                Proxy
              </p>
            </div>
            <button
              type="button"
              aria-label="Proxy history"
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-background px-3 py-2 text-xs font-medium text-foreground lg:px-4 lg:py-3 lg:text-sm"
            >
              <I_06cfdc1 className="size-[18px] lg:size-6" />
              History
            </button>
          </div>
          <div className="flex w-full flex-col gap-5">
            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
            >
              <I_4235ee4 className="size-4 shrink-0 text-destructive" />
              <span className="flex-1 font-satoshi text-xs text-foreground">
                Watch tutorial on how to purchase proxy
              </span>
              <I_00f32b3 className="size-5 shrink-0 text-foreground" />
            </a>
            <div className="flex w-full flex-col gap-[18px] rounded-3xl py-[18px] md:bg-background md:px-6">
              <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-lg border border-primary bg-secondary px-4 py-3 text-left"
                >
                  <span className="flex size-[31px] shrink-0 items-center justify-center rounded-lg bg-accent">
                    <I_21fa58d className="size-4 text-primary" />
                  </span>
                  <span className="flex flex-col items-start">
                    <span className="flex items-center gap-2 font-satoshi text-sm font-medium text-foreground">
                      Data Center
                    </span>
                    <span className="font-satoshi text-[10px] text-muted-foreground">
                      High speed server IPs
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-lg border border-transparent bg-secondary px-4 py-3 text-left"
                >
                  <span className="flex size-[31px] shrink-0 items-center justify-center rounded-lg bg-info-surface">
                    <I_d4d4075 className="size-4 text-info" />
                  </span>
                  <span className="flex flex-col items-start">
                    <span className="flex items-center gap-2 font-satoshi text-sm font-medium text-foreground">
                      Residential
                    </span>
                    <span className="font-satoshi text-[10px] text-muted-foreground">
                      High speed server IPs
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-lg border border-transparent bg-secondary px-4 py-3 text-left"
                >
                  <span className="flex size-[31px] shrink-0 items-center justify-center rounded-lg bg-success-surface">
                    <I_f7f7bc5 className="size-4 text-success" />
                  </span>
                  <span className="flex flex-col items-start">
                    <span className="flex items-center gap-2 font-satoshi text-sm font-medium text-foreground">
                      Mobile
                    </span>
                    <span className="font-satoshi text-[10px] text-muted-foreground">
                      High speed server IPs
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-lg border border-transparent bg-secondary px-4 py-3 text-left"
                >
                  <span className="flex size-[31px] shrink-0 items-center justify-center rounded-lg bg-destructive-surface">
                    <I_d4d4075 className="size-4 text-destructive" />
                  </span>
                  <span className="flex flex-col items-start">
                    <span className="flex items-center gap-2 font-satoshi text-sm font-medium text-foreground">
                      Static Residential
                      <span className="rounded-full bg-destructive-surface px-2 py-0.5 font-satoshi text-[10px] font-semibold text-destructive">
                        Premium
                      </span>
                    </span>
                    <span className="font-satoshi text-[10px] text-muted-foreground">
                      High speed server IPs
                    </span>
                  </span>
                </button>
              </div>
              <div className="flex w-full flex-col gap-4">
                <div className="flex w-full flex-col gap-4 px-2">
                  <div className="flex w-full flex-col gap-1.5">
                    <p className="font-satoshi text-sm font-medium text-foreground">
                      Gate
                    </p>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-lg border border-border-light px-4 py-3.5 text-left disabled:opacity-60"
                    >
                      <span className="flex flex-1 items-center gap-1.5 font-satoshi text-sm text-foreground">
                        <span className="line-clamp-1">
                          PREMIUM STATIC DATACENTER (GATE #0)
                        </span>
                      </span>
                      <span className="shrink-0 font-satoshi text-xs font-medium text-success">
                        start from $1.90
                      </span>
                      <I_18a6e45 className="size-5 shrink-0 text-muted-foreground" />
                    </button>
                  </div>
                  <div className="flex w-full flex-col gap-1.5">
                    <p className="font-satoshi text-sm font-medium text-foreground">
                      Country
                    </p>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-lg border border-border-light px-4 py-3.5 text-left disabled:opacity-60"
                    >
                      <span className="flex flex-1 items-center gap-1.5 font-satoshi text-sm text-foreground">
                        <span className="line-clamp-1">🇦🇫 Afghanistan</span>
                      </span>
                      <I_18a6e45 className="size-5 shrink-0 text-muted-foreground" />
                    </button>
                  </div>
                  <div className="flex w-full flex-col gap-1.5">
                    <p className="font-satoshi text-sm font-medium text-foreground">
                      Period
                    </p>
                    <button
                      type="button"
                      disabled
                      className="flex w-full items-center gap-2 rounded-lg border border-border-light px-4 py-3.5 text-left disabled:opacity-60"
                    >
                      <span className="flex flex-1 items-center gap-1.5 font-satoshi text-sm text-foreground">
                        <span className="line-clamp-1">
                          No periods in stock for this country
                        </span>
                      </span>
                      <I_18a6e45 className="size-5 shrink-0 text-muted-foreground" />
                    </button>
                  </div>
                  <div className="flex w-full flex-col gap-1.5">
                    <p className="font-satoshi text-sm font-medium text-foreground">
                      Quantity
                    </p>
                    <input
                      type="number"
                      min="1"
                      max="1"
                      className="w-full rounded-lg border border-border-light bg-transparent px-4 py-3.5 font-satoshi text-sm text-foreground outline-none"
                      defaultValue="1"
                    />
                    <p className="font-satoshi text-xs text-muted-foreground">
                      Nothing in stock for this country and period
                    </p>
                  </div>
                  <div className="flex w-full flex-col gap-3.5 rounded-lg bg-gray20 px-2 py-3">
                    <div className="flex w-full items-center justify-between font-satoshi text-sm text-foreground">
                      <span>Total Price</span>
                      <span>$0.00</span>
                    </div>
                    <button
                      type="button"
                      disabled
                      className="flex w-full items-center justify-center rounded-full bg-primary px-12 py-3 font-satoshi text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Purchase now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
