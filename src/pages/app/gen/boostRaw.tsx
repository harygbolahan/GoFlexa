import {
  I_39bf426,
  I_4235ee4,
  I_7926f34,
  I_f219f2d,
} from "@/components/icons/gen"

export function boostRaw() {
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
                Boost Service
              </p>
            </div>
            <button
              type="button"
              className="flex h-9 shrink-0 items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-xs text-white lg:h-[50px] lg:px-12 lg:text-sm"
            >
              Boost Service
            </button>
          </div>
          <div className="flex w-full flex-col gap-5">
            <a
              href="https://youtu.be/gRisMI-7V_E?si=dBe0KeBAJweHsGep"
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
            >
              <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
              <span className="flex-1 text-xs font-medium text-foreground">
                Watch how to boost your social media services
              </span>
              <I_f219f2d className="size-5 shrink-0 text-primary" />
            </a>
            <div className="flex w-full flex-col items-center rounded-[32px] py-6 md:bg-background md:px-4">
              <div className="flex w-full flex-col items-center gap-5 py-16">
                <div className="flex size-16 items-center justify-center rounded-full bg-gray20">
                  <I_39bf426 className="size-6 text-muted-foreground" />
                </div>
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <p className="text-[15px] font-medium text-foreground">
                    No boosted services
                  </p>
                  <p className="text-xs text-muted-foreground">
                    All boosted service will show here
                  </p>
                </div>
                <button
                  type="button"
                  className="flex h-[50px] w-full max-w-[354px] items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white"
                >
                  Boost Service
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
