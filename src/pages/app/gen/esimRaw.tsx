import { Link } from "react-router-dom"
import {
  I_39bf426,
  I_7926f34,
  I_daf980b,
  I_fafc7c4,
} from "@/components/icons/gen"

export function esimRaw() {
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
                Data only eSIM
              </p>
            </div>
            <button
              type="button"
              className="flex h-9 items-center justify-center rounded-full bg-primary px-4 py-3 font-satoshi text-sm text-white lg:h-[50px] lg:px-12"
            >
              Purchase eSIM
            </button>
          </div>
          <div className="flex w-full flex-col gap-5">
            <Link
              className="flex w-full items-center gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
              to="/esim/compatibility"
            >
              <I_daf980b className="size-4 shrink-0 text-primary" />
              <span className="flex-1 text-xs font-medium text-foreground">
                Click to check phone compatibility
              </span>
              <I_fafc7c4 className="size-4 shrink-0 text-primary" />
            </Link>
            <div className="flex w-full flex-col items-center rounded-[32px] bg-background px-4 py-6">
              <div className="flex w-full flex-col items-center gap-5 py-16">
                <div className="flex size-16 items-center justify-center rounded-full bg-gray20">
                  <I_39bf426 className="size-6 text-muted-foreground" />
                </div>
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <p className="text-[15px] font-medium text-foreground">
                    No active eSIM
                  </p>
                  <p className="text-xs text-muted-foreground">
                    All active eSIMs will show here
                  </p>
                </div>
                <button
                  type="button"
                  className="flex h-[50px] w-full max-w-[354px] items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white"
                >
                  Purchase eSIM
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
