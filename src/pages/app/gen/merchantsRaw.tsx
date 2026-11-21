import { Link } from "react-router-dom"
import {
  I_0d12e52,
  I_506a6de,
  I_96265d4,
  I_fafc7c4,
} from "@/components/icons/gen"

export function merchantsRaw() {
  return (
    <>
      <main className="min-h-screen bg-background md:pt-14 lg:bg-secondary lg:pt-16">
        <div className="acct-wrap mx-auto flex min-h-screen max-w-[1200px] flex-col items-center py-6 sm:py-8 md:pt-10 md:pb-14">
          <div className="flex w-full max-w-[1025px] justify-start">
            <div className="mb-5 flex w-full max-w-[676px] items-center gap-2 md:mb-6">
              <button
                className="-ml-2 flex shrink-0 items-center justify-center p-2 text-foreground transition-opacity hover:opacity-80 dark:text-white"
                aria-label="Go back"
              >
                <I_506a6de className="size-5 sm:size-6 md:h-7 md:w-7" />
              </button>
              <div className="flex flex-1 flex-col items-start justify-center gap-0.5">
                <h1 className="font-satoshi text-sm leading-normal font-bold text-foreground md:text-[28px] dark:text-white">
                  Active Sellers
                </h1>
                <p className="font-satoshi text-xs leading-normal font-normal text-muted-foreground md:text-base md:leading-[1.5rem] dark:text-muted-foreground">
                  Active sellers with proven track record and excellent service
                </p>
              </div>
            </div>
          </div>
          <div className="flex w-full max-w-[1025px] flex-col gap-6">
            <div className="sticky top-0 z-50 -my-2 flex w-full flex-col gap-4 bg-background py-2 md:top-16 lg:bg-secondary">
              <div className="flex w-full items-center gap-2">
                <div className="flex flex-1 items-center gap-2 rounded-full border border-border bg-gray20 px-4 py-2.5 transition-colors focus-within:border-primary md:py-3.5">
                  <I_96265d4 className="h-5 w-5 shrink-0 text-zinc" />
                  <input
                    type="text"
                    placeholder="Search merchants"
                    className="w-full border-none bg-transparent font-satoshi text-sm font-medium text-foreground placeholder-muted-foreground outline-none md:text-base dark:text-white"
                    defaultValue=""
                  />
                </div>
              </div>
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
                <button className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-[16px] py-[8px] font-satoshi text-xs font-bold text-white transition-colors">
                  All
                </button>
                <button className="flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-[16px] py-[8px] font-satoshi text-xs font-normal text-muted-foreground transition-colors hover:bg-muted-hover">
                  Most sales
                </button>
                <button className="flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-[16px] py-[8px] font-satoshi text-xs font-normal text-muted-foreground transition-colors hover:bg-muted-hover">
                  Top rated
                </button>
                <button className="flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-[16px] py-[8px] font-satoshi text-xs font-normal text-muted-foreground transition-colors hover:bg-muted-hover">
                  Most sales & Top rated
                </button>
              </div>
            </div>
            <div className="grid w-full gap-4">
              <div className="flex w-full flex-col gap-4 rounded-[16px] border border-card-border bg-background p-[14px] transition-shadow hover:shadow-md">
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="rounded-full bg-background p-1">
                      <div className="rounded-full bg-background p-1">
                        <div className="relative h-[46px] w-[46px] overflow-hidden rounded-full bg-muted">
                          <img
                            src="/assets/demo-user.png"
                            alt="OlaMore"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col justify-center gap-0.5">
                      <p className="font-satoshi text-sm leading-normal font-bold text-foreground">
                        OlaMore
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center">
                    <div className="flex items-center gap-1">
                      <I_0d12e52 className="h-3 w-3 text-primary" />
                      <p className="font-satoshi text-xs leading-none font-medium text-foreground dark:text-white">
                        5.0
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex w-full items-center justify-between pt-1">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col gap-0.5">
                      <p className="font-satoshi text-sm leading-none font-bold text-foreground dark:text-white">
                        24
                      </p>
                      <p className="font-satoshi text-[10px] leading-none font-normal text-muted-foreground dark:text-muted-foreground">
                        Sales
                      </p>
                    </div>
                    <div className="h-7 w-px bg-card-border"></div>
                    <div className="flex flex-col gap-0.5">
                      <p className="font-satoshi text-sm leading-none font-bold text-foreground dark:text-white">
                        100%
                      </p>
                      <p className="font-satoshi text-[10px] leading-none font-normal text-muted-foreground dark:text-muted-foreground">
                        Success Rate
                      </p>
                    </div>
                  </div>
                  <Link
                    className="flex shrink-0 items-center justify-center gap-0.5 rounded-full bg-destructive-surface px-3 py-1.5 transition-opacity hover:opacity-90"
                    to="/seller/3de78179-fc17-4ae5-b01c-3855bf2e00df"
                  >
                    <span className="font-satoshi text-xs leading-none font-medium text-primary">
                      View store
                    </span>
                    <I_fafc7c4 className="h-4 w-4 text-primary" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
