import { Link } from "react-router-dom"
import { I_3ac8853, I_506a6de, I_62b828b } from "@/components/icons/gen"

export function adsRaw() {
  return (
    <>
      <main className="min-w-0 flex-1 lg:pl-2">
        <div>
          <div>
            <div className="flex justify-between gap-4 max-md:flex-col">
              <div className="flex items-start justify-between gap-1 md:justify-start">
                <div className="flex gap-1">
                  <button
                    className="-ml-2 flex shrink-0 items-center justify-center p-2 text-foreground transition-opacity hover:opacity-80 md:hidden dark:text-white"
                    aria-label="Go back"
                  >
                    <I_506a6de className="size-5 sm:size-6 md:h-7 md:w-7" />
                  </button>
                  <div className="gap-0.5">
                    <h2 className="font-satoshi text-sm leading-normal font-bold text-foreground md:text-[28px] dark:text-white">
                      My Ads
                    </h2>
                    <p className="font-satoshi text-xs leading-normal font-normal text-muted-foreground md:text-base md:leading-[1.5rem] dark:text-muted-foreground">
                      All of your product ads shows here
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center md:w-1/3">
                <div className="flex w-full items-center gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-full border-border bg-gray20 px-3 py-3.5 shadow-[0px_4px_2px_rgba(0,0,0,0.05)] md:border md:shadow-none">
                    <I_62b828b className="h-5 w-5 text-secondary-foreground" />
                    <input
                      type="text"
                      placeholder="Search"
                      className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-zinc"
                      defaultValue=""
                    />
                  </div>
                </div>
                <div className="ml-2">
                  <Link
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary p-1"
                    to="/account/sell-your-account"
                  >
                    <span className="bg-orange flex items-center justify-center text-white">
                      <I_3ac8853 className="h-3 w-3" />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
            <div className="w-full rounded-2xl bg-background pt-4 md:mt-4 md:p-6 lg:mt-5 2xl:mt-6 2xl:p-8">
              <div className="no-scrollbar flex justify-stretch gap-1 overflow-x-auto border-b-border sm:gap-2 md:gap-8">
                <button
                  className="relative w-full px-4 py-2 text-xs font-medium text-primary transition md:text-sm"
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  <span
                    className="absolute inset-0 z-10 border-b border-b-primary md:border-b-2"
                    style={{ opacity: "1" }}
                  ></span>
                  All
                </button>
                <button
                  className="relative w-full px-4 py-2 text-xs font-medium text-muted-foreground transition hover:text-primary md:text-sm"
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  Active
                </button>
                <button
                  className="relative w-full px-4 py-2 text-xs font-medium text-muted-foreground transition hover:text-primary md:text-sm"
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  Pending
                </button>
                <button
                  className="relative w-full px-4 py-2 text-xs font-medium text-muted-foreground transition hover:text-primary md:text-sm"
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  Denied
                </button>
                <button
                  className="relative w-full px-4 py-2 text-xs font-medium text-muted-foreground transition hover:text-primary md:text-sm"
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  Removed
                </button>
              </div>
              <div className="flex min-h-[60vh] w-full flex-col items-center justify-center rounded-2xl bg-background">
                <img
                  alt="order image"
                  width="120"
                  height="120"
                  src="/assets/myAds/no-ads.png"
                />
                <h3 className="subTitle pt-5">No Ads</h3>
                <p className="pt-1 text-muted-foreground">
                  Add products for customers to buy from you
                </p>
                <div className="flex items-center gap-4 pt-6 2xl:gap-5">
                  <Link to="/account/sell-your-account">
                    <button className="appBtn">Start selling</button>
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
