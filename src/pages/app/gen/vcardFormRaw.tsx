import { I_7926f34, I_bf47d0f } from "@/components/icons/gen"

export function vcardFormRaw() {
  return (
    <>
      <main className="min-w-0 flex-1 lg:pl-2">
        <div className="flex w-full flex-col gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Back button"
              className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:size-10 lg:size-12"
            >
              <I_7926f34 className="size-4 lg:size-5" />
            </button>
            <p className="font-satoshi text-lg font-bold text-foreground md:text-2xl lg:text-[32px]">
              Create Virtual USD Card
            </p>
          </div>
          <form className="flex w-full flex-col gap-6 rounded-3xl bg-background md:p-6 lg:flex-row lg:items-start lg:p-9">
            <div className="w-full lg:max-w-[380px]">
              <div className="relative flex aspect-[352.663/206] w-full flex-col justify-between overflow-hidden rounded-3xl bg-[#282828] p-5 text-white transition-opacity sm:px-6 sm:pb-4">
                <img
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
                  src="/_next/static/media/vcard-bg-gradient.e57f55c4.svg"
                />
                <div
                  className="pointer-events-none absolute inset-0 z-0 bg-cover opacity-80 mix-blend-screen"
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      'url("/_next/static/media/vcard-bg-noise.18a08183.png")',
                  }}
                ></div>
                <div
                  className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-t from-black/55 to-transparent"
                  aria-hidden="true"
                ></div>
                <div className="relative z-10 flex items-start justify-between drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]">
                  <img
                    alt="GoFlexa"
                    width="256"
                    height="290"
                    className="size-[30px]"
                    src="/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fvcard-logo.53156aae.png&w=640&q=75"
                  />
                </div>
                <div className="relative z-10 flex flex-col gap-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]"></div>
                <div className="relative z-10 flex items-end justify-between gap-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="truncate font-clash text-[15px] leading-none font-semibold text-white uppercase">
                      Mubarak Oyekanmi
                    </span>
                    <span className="font-clash text-[9px] leading-none font-semibold text-white/80">
                      Card Holder
                    </span>
                  </div>
                  <I_bf47d0f className="h-6 w-auto shrink-0 -translate-y-1 sm:h-7" />
                </div>
              </div>
            </div>
            <div className="flex w-full flex-1 flex-col gap-4">
              <div className="flex w-full flex-col gap-1.5">
                <label className="font-satoshi text-sm font-medium text-foreground">
                  NAME ON CARD
                </label>
                <input
                  maxLength={26}
                  placeholder="Example: Elon Martins"
                  className="w-full rounded-xl border border-border-light bg-background p-4 font-satoshi text-sm outline-none focus:border-primary"
                  defaultValue="Mubarak Oyekanmi"
                  style={{}}
                />
                <p className="font-satoshi text-[11px] text-muted-foreground"></p>
              </div>
              <div className="flex w-full flex-col gap-2"></div>
              <div className="flex w-full flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-satoshi text-sm font-medium text-foreground">
                    Email
                  </span>
                  <span className="flex items-center gap-2.5">
                    <span className="font-satoshi text-xs text-foreground">
                      Use current GoFlexa mail
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked="true"
                      className="relative h-5 w-11 shrink-0 rounded-full bg-primary transition-colors"
                    >
                      <span className="absolute top-0.5 left-[calc(100%-18px)] size-4 rounded-full bg-white shadow transition-all"></span>
                    </button>
                  </span>
                </div>
                <div className="w-full rounded-xl border border-border-light bg-background p-4 font-satoshi text-sm text-foreground">
                  harygbolahan@gmail.com
                </div>
                <p className="font-satoshi text-[10px] text-info">
                  NB: email is for notification and receipts
                </p>
              </div>
              <div className="flex w-full flex-col gap-2">
                <div className="flex items-center justify-between text-sm font-medium">
                  <label className="font-satoshi font-medium text-foreground">
                    Fund your card
                  </label>
                  <span className="font-satoshi font-medium text-primary">
                    Balance: $0.00
                  </span>
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-border-light p-4 font-satoshi text-sm text-foreground">
                  <span>$</span>
                  <input
                    type="number"
                    min="1"
                    className="w-full bg-background outline-none"
                    defaultValue="10"
                    style={{}}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="rounded-full border border-primary bg-destructive-surface px-3 py-2 font-satoshi text-sm text-primary"
                  >
                    $10
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-border-light px-3 py-2 font-satoshi text-sm text-foreground"
                  >
                    $50
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-border-light px-3 py-2 font-satoshi text-sm text-foreground"
                  >
                    $100
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-border-light px-3 py-2 font-satoshi text-sm text-foreground"
                  >
                    $500
                  </button>
                </div>
              </div>
              <div className="flex w-full flex-col gap-3 rounded-2xl bg-secondary p-4">
                <div className="flex items-center justify-between gap-2 font-satoshi text-sm">
                  <span className="text-muted-foreground">
                    Couldn't calculate fees
                  </span>
                  <button type="button" className="font-medium text-primary">
                    Retry
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled
                className="flex h-[50px] w-full items-center justify-center rounded-[64px] bg-primary px-6 py-3 font-satoshi text-sm text-white disabled:opacity-60"
              >
                Create card
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  )
}
