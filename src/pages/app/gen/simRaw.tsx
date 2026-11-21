import {
  I_06cfdc1,
  I_1daae43,
  I_4235ee4,
  I_7926f34,
  I_dbd8e5e,
  I_f219f2d,
} from "@/components/icons/gen"

export function simRaw() {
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
                Global Recharge
              </p>
            </div>
            <button
              type="button"
              aria-label="Airtime history"
              className="flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-xs font-medium text-foreground hover:bg-background lg:px-4 lg:py-3 lg:text-sm"
            >
              <I_06cfdc1 className="size-4 lg:size-5" />
              History
            </button>
          </div>
          <div className="flex w-full flex-col gap-5 rounded-3xl py-2 md:bg-background md:p-6">
            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
            >
              <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
              <span className="flex-1 text-xs font-medium text-foreground">
                Watch tutorial on how to buy airtime
              </span>
              <I_f219f2d className="size-5 shrink-0 text-primary" />
            </a>
            <div className="flex w-full flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">
                  Number
                </label>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center rounded-lg border border-border-light bg-background">
                    <button
                      type="button"
                      className="flex shrink-0 items-center gap-1.5 border-r border-border-light py-3.5 pr-3 pl-4 text-sm text-foreground disabled:opacity-50"
                    >
                      <span className="text-muted-foreground">Country</span>
                      <I_dbd8e5e className="size-4 text-muted-foreground" />
                    </button>
                    <input
                      type="tel"
                      autoComplete="tel-national"
                      placeholder="Phone number"
                      className="w-full flex-1 bg-transparent px-3 py-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                      defaultValue=""
                    />
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">
                  Select network
                </label>
                <p className="rounded-lg border border-dashed border-border-light px-4 py-6 text-center text-xs text-muted-foreground">
                  Pick a country to see the available networks.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">
                    Amount
                  </label>
                  <span className="text-xs text-muted-foreground">
                    Balance: $0.00
                  </span>
                </div>
                <div className="flex items-center gap-1.5 rounded-lg border border-border-light bg-background px-4 py-3.5">
                  <span className="text-sm font-medium text-foreground">$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    disabled
                    placeholder="0.00"
                    className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
                    defaultValue=""
                  />
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-lg border border-warning bg-warning-surface p-3.5">
                <I_1daae43 className="size-[18px] shrink-0 text-warning" />
                <p className="text-xs text-warning">
                  Buying airtime is ONLY for users who already own real numbers
                  / SIM cards / eSIM that are rechargeable and want to top up.
                  Users who purchased rented numbers or eSIM on the app CANNOT
                  use this feature.
                </p>
              </div>
              <button
                type="button"
                disabled
                className="flex h-[50px] w-full items-center justify-center rounded-lg bg-primary px-6 font-satoshi text-sm text-white disabled:opacity-50"
              >
                Proceed
              </button>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
