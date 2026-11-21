import {
  I_126d8fe,
  I_2f996e6,
  I_34f1f0c,
  I_5e353e2,
  I_92c22dc,
  I_9d10732,
  I_c0eb742,
  I_c1faaa3,
} from "@/components/icons/gen"

export function supportRaw() {
  return (
    <>
      <main className="min-h-screen bg-background pt-14 lg:bg-secondary lg:pt-16">
        <div>
          <div className="layout 2xl:max-w-6xl">
            <div className="flex flex-col gap-4 md:gap-6">
              <div className="flex justify-between gap-2 md:gap-4">
                <div className="flex flex-col gap-2 md:gap-3">
                  <h1 className="text-lg leading-tight font-bold text-foreground sm:text-2xl sm:leading-[2rem] md:text-[32px]">
                    Support Center
                  </h1>
                  <p className="text-xs text-muted-foreground md:text-base">
                    Need help? Our team is ready to assist you. Choose your
                    preferred channel below.
                  </p>
                </div>
                <div className="shrink-0 self-start md:self-auto">
                  <img
                    src="/assets/support/support-illustration.png"
                    alt="Support illustration"
                    width="119"
                    height="109"
                    className="h-[89px] w-[97px] md:h-[109px] md:w-[119px]"
                  />
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive-surface p-2 md:gap-4 md:rounded-2xl md:px-5 md:py-3.5">
                <I_2f996e6 className="mt-0.5 shrink-0 text-base text-destructive md:text-xl" />
                <p className="text-xs leading-relaxed text-destructive md:text-sm md:leading-[1.25rem]">
                  Please use one channel only per issue. Do not send the same
                  message across WhatsApp, Telegram, and email simultaneously.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-12">
                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 max-md:justify-between md:gap-4">
                    <h2 className="text-sm font-semibold text-foreground md:text-lg dark:text-white">
                      Contact channels
                    </h2>
                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1">
                      <I_c0eb742 className="text-xs text-success" />
                      <span className="text-[10px] font-medium text-success md:text-xs">
                        Fast response usually in minutes
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 md:gap-4">
                    <button
                      type="button"
                      className="relative flex w-full cursor-not-allowed flex-col items-center justify-center gap-2 rounded-2xl border border-card-border bg-card px-3 py-2.5 opacity-50 transition-all duration-200 md:gap-3 md:px-4 md:py-6"
                      aria-disabled="true"
                    >
                      <div className="flex h-[73px] w-[73px] items-center justify-center rounded-full md:h-[73px] md:w-[73px]">
                        <div className="flex h-[57px] w-[57px] items-center justify-center rounded-full bg-success-surface grayscale">
                          <span className="flex h-[30px] w-[30px] items-center justify-center md:h-9 md:w-9">
                            <I_92c22dc className="h-8 w-8 md:h-9 md:w-9" />
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-foreground md:text-base">
                        Whatsapp
                      </span>
                      <span className="-mt-1 text-[10px] font-medium text-muted-foreground">
                        Unavailable
                      </span>
                    </button>
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-card-border bg-card px-3 py-2.5 transition-all duration-200 hover:border-primary/30 hover:shadow-md md:gap-3 md:px-4 md:py-6 dark:hover:border-primary/40"
                      href="https://t.me/goflexa"
                    >
                      <div className="flex h-[73px] w-[73px] items-center justify-center rounded-full md:h-[73px] md:w-[73px]">
                        <div className="flex h-[57px] w-[57px] items-center justify-center rounded-full bg-info-surface">
                          <span className="flex h-[30px] w-[30px] items-center justify-center md:h-9 md:w-9">
                            <I_34f1f0c className="h-8 w-8 md:h-9 md:w-9" />
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-foreground md:text-base">
                        Telegram
                      </span>
                    </a>
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-card-border bg-card px-3 py-2.5 transition-all duration-200 hover:border-primary/30 hover:shadow-md md:gap-3 md:px-4 md:py-6 dark:hover:border-primary/40"
                      href="mailto:help@goflexa.co"
                    >
                      <div className="flex h-[73px] w-[73px] items-center justify-center rounded-full md:h-[73px] md:w-[73px]">
                        <div className="flex h-[57px] w-[57px] items-center justify-center rounded-full bg-accent">
                          <span className="flex h-[30px] w-[30px] items-center justify-center md:h-9 md:w-9">
                            <I_126d8fe className="h-8 w-8 md:h-9 md:w-9" />
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-foreground md:text-base">
                        Email
                      </span>
                    </a>
                  </div>
                </section>
                <section className="flex flex-col gap-2 md:gap-4">
                  <h2 className="text-base font-semibold text-foreground md:text-lg dark:text-white">
                    Before you reach out
                  </h2>
                  <div className="flex flex-col gap-3 md:gap-4">
                    <div className="flex items-start gap-2 rounded-2xl border border-card-border bg-card px-3 py-3.5 md:gap-4 md:p-5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <I_9d10732 className="text-lg md:text-xl" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="text-sm font-semibold text-foreground md:text-base">
                          Response Time
                        </h3>
                        <p className="text-xs leading-relaxed text-muted-foreground md:text-sm md:leading-[1.25rem]">
                          Our team typically replies within a few minutes to a
                          few hours depending on volume.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 rounded-2xl border border-card-border bg-card px-3 py-3.5 md:gap-4 md:p-5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <I_c1faaa3 className="text-lg md:text-xl" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="text-sm font-semibold text-foreground md:text-base">
                          What to Include
                        </h3>
                        <p className="text-xs leading-relaxed text-muted-foreground md:text-sm md:leading-[1.25rem]">
                          Share your registered email, order details, and a
                          clear description of your issue to help us resolve it
                          faster.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 rounded-2xl border border-card-border bg-card px-3 py-3.5 md:gap-4 md:p-5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <I_5e353e2 className="text-lg md:text-xl" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="text-sm font-semibold text-foreground md:text-base">
                          Safe & Secure
                        </h3>
                        <p className="text-xs leading-relaxed text-muted-foreground md:text-sm md:leading-[1.25rem]">
                          Never share your password with anyone, including our
                          support team. We will never ask for it.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
