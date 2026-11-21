import { Link } from "react-router-dom"

export function ExploreBanner() {
  return (
    <>
      <section className="bg-white px-4 py-17.5 lg:py-25 dark:bg-RangoonGreen">
        <section className="linear-gradient-1 rounded-3xls in-view relative container mx-auto flex min-h-139.75 items-center justify-center px-4 text-white lg:min-h-109.25 lg:rounded-[56px] lg:px-6">
          <img
            alt="spiral background"
            style={{
              position: "absolute",
              height: "100%",
              width: "100%",
              left: 0,
              top: 0,
              right: 0,
              bottom: 0,
            }}
            src="/assets/spiral-bg.801a7b43.png"
          />
          <div className="relative mx-auto w-full max-w-164.5 space-y-6 text-center">
            <div className="space-y-4">
              <h2 className="text-4xl font-bold lg:text-5xl">
                Explore Verified Digital Products Today
              </h2>
              <p className="mx-auto max-w-146.75 text-base font-medium lg:text-lg">
                Browse the GoFlexa marketplace to access TikTok tools,
                Telegram numbers, VPN services, digital subscriptions, and other
                digital products from trusted sellers with secure payments and
                fast delivery.
              </p>
            </div>
            <Link
              className="group/button mx-auto inline-flex h-[52px] shrink-0 items-center justify-center gap-1.5 rounded-[300px] border border-transparent bg-white bg-clip-padding px-7 py-3 text-base font-medium whitespace-nowrap text-RangoonGreen transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 lg:text-lg dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [a]:hover:bg-white/80"
              to="/auth/sign-in"
            >
              Explore Digital Accounts
            </Link>
          </div>
        </section>
      </section>
    </>
  )
}
