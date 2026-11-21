import {
  I_75d5547,
  I_9f947d0,
  I_d4f7a3e,
  I_ef774d3,
} from "@/components/icons/gen"

export function vcardRaw() {
  return (
    <>
      <main className="min-w-0 flex-1 lg:pl-2">
        <div className="flex w-full flex-col gap-4">
          <div className="flex items-center gap-2">
            <p className="font-satoshi text-lg font-bold text-foreground md:text-2xl lg:text-[32px]">
              Virtual USD Card
            </p>
          </div>
          <div className="flex w-full flex-col items-center gap-8 rounded-3xl bg-background py-4 md:px-6 md:py-8 lg:flex-row lg:gap-6 lg:px-10 lg:py-9">
            <div className="relative h-[180px] w-[236px] shrink-0 lg:h-[256px] lg:w-[337px]">
              <img
                alt="Virtual card illustration"
                className="relative object-contain"
                src="/_next/static/media/card-stack.a4b1347f.png"
              />
            </div>
            <div className="flex w-full flex-1 flex-col items-start gap-6">
              <div className="flex w-full flex-col items-start gap-4">
                <div className="flex w-full flex-col gap-2 lg:gap-4">
                  <div className="flex items-start gap-2">
                    <span className="flex size-[46px] shrink-0 items-center justify-center rounded-[40px] bg-destructive-surface text-primary">
                      <I_ef774d3 className="size-5" />
                    </span>
                    <span className="flex flex-1 flex-col gap-1.5">
                      <span className="font-satoshi text-sm font-medium text-secondary-foreground">
                        Creation fee
                      </span>
                      <span className="font-satoshi text-[11px] text-muted-foreground">
                        A one time issuance Fee of $15.00 will be charged
                      </span>
                    </span>
                  </div>
                  <div className="h-px w-full bg-border-light"></div>
                </div>
                <div className="flex w-full flex-col gap-2 lg:gap-4">
                  <div className="flex items-start gap-2">
                    <span className="flex size-[46px] shrink-0 items-center justify-center rounded-[40px] bg-destructive-surface text-primary">
                      <I_d4f7a3e className="size-5" />
                    </span>
                    <span className="flex flex-1 flex-col gap-1.5">
                      <span className="font-satoshi text-sm font-medium text-secondary-foreground">
                        Limitless global spending
                      </span>
                      <span className="font-satoshi text-[11px] text-muted-foreground">
                        Spend globally online without limits
                      </span>
                    </span>
                  </div>
                  <div className="h-px w-full bg-border-light"></div>
                </div>
                <div className="flex w-full flex-col gap-2 lg:gap-4">
                  <div className="flex items-start gap-2">
                    <span className="flex size-[46px] shrink-0 items-center justify-center rounded-[40px] bg-destructive-surface text-primary">
                      <I_9f947d0 className="size-5" />
                    </span>
                    <span className="flex flex-1 flex-col gap-1.5">
                      <span className="font-satoshi text-sm font-medium text-secondary-foreground">
                        Card Funding
                      </span>
                      <span className="font-satoshi text-[11px] text-muted-foreground">
                        You can fund your card by adding funds to your wallet
                        via crypto or local currency
                      </span>
                    </span>
                  </div>
                  <div className="h-px w-full bg-border-light"></div>
                </div>
                <div className="flex w-full flex-col gap-2 lg:gap-4">
                  <div className="flex items-start gap-2">
                    <span className="flex size-[46px] shrink-0 items-center justify-center rounded-[40px] bg-destructive-surface text-primary">
                      <I_75d5547 className="size-5" />
                    </span>
                    <span className="flex flex-1 flex-col gap-1.5">
                      <span className="font-satoshi text-sm font-medium text-secondary-foreground">
                        Card limits
                      </span>
                      <span className="font-satoshi text-[11px] text-muted-foreground">
                        There’s no limit to how much you can spend on your card.
                      </span>
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="flex h-[50px] w-full items-center justify-center rounded-[64px] bg-primary px-6 py-3 font-satoshi text-sm text-white"
              >
                Get card
              </button>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
