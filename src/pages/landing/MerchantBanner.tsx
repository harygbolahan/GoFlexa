import { Link } from "react-router-dom"

export function MerchantBanner() {
  return (
    <>
      <section className="in-view min-h-190.5 bg-Linen bg-[url(/images/man-looking-at-his-phone.png)] bg-bottom bg-no-repeat lg:min-h-114.5 lg:bg-right dark:bg-Oil">
        <section className="container mx-auto px-4 py-[47.5px] lg:px-6 lg:py-[90.5px]">
          <div className="in-view w-full max-w-170.25 space-y-6 lg:space-y-9">
            <div className="space-y-4">
              <h2 className="text-[2rem] font-bold lg:text-5xl">
                Sell Digital Products on GoFlexa
              </h2>
              <p className="text-base font-medium text-StormDust lg:text-lg dark:text-white">
                List and sell digital products, virtual numbers, VPN services,
                software tools, subscriptions, gift cards, and other digital
                services to buyers worldwide. Reach thousands of users actively
                searching for trusted digital solutions.
              </p>
            </div>
            <Link
              className="group/button inline-flex h-[52px] w-35.75 shrink-0 items-center justify-center gap-1.5 rounded-[300px] border border-transparent bg-PortlandOrange bg-clip-padding px-2.5 py-3 text-base font-medium whitespace-nowrap text-white transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 lg:w-38.5 lg:text-lg dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [a]:hover:bg-PortlandOrange/80"
              to="/auth/sign-up"
            >
              {" "}
              Start Selling
            </Link>
          </div>
        </section>
      </section>
    </>
  )
}
