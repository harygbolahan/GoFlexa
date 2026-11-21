import { Link } from "react-router-dom"
import { useEffect, useState } from "react"
import {
  I_07e8ad2,
  I_4399347,
  I_49ace69,
  I_d66af4a,
  I_e0bb835,
  I_f792829,
} from "@/components/icons/gen"

const WORDS = [
  "Apple Pay",
  "Google Pay",
  "Subscriptions",
  "Payments",
  "Shopping",
  "Freelancers",
  "Travel",
  "Streaming",
  "Online Apps",
  "Agencies",
  "Digital Ads",
  "Giftcards",
]

function RotatingWord() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % WORDS.length), 2200)
    return () => clearInterval(t)
  }, [])
  return (
    <span key={i} className="block animate-hero-word">
      {WORDS[i]}
    </span>
  )
}

export function Hero({ onOpenApp }: { onOpenApp: () => void }) {
  return (
    <>
      <section className="relative overflow-hidden bg-Porcelain bg-[url(/images/hero-bg.webp)] bg-cover bg-no-repeat pt-36 pb-[103vw] sm:pt-48 lg:pt-56 lg:pb-24 dark:bg-Zeus dark:bg-[url(/images/hero-bg-dark.webp)]">
        <section className="relative z-10 container mx-auto px-4 lg:px-6">
          <div
            className="mx-auto mb-8 hidden w-fit items-center gap-1.5 rounded-[293px] bg-RangoonGreen px-4 py-2 text-sm font-medium text-white lg:mb-10 lg:flex dark:bg-white/10"
            style={{ opacity: "1", transform: "none" }}
          >
            <I_f792829 className="lucide lucide-sparkles size-3.5 text-[#FFD700]" />
            Trusted by 300,000+ users
          </div>
          <div className="text-center lg:mr-6 lg:ml-auto lg:max-w-137.5 lg:pr-4 lg:text-right">
            <h1
              className="font-clash tracking-normal lg:tracking-[-2%]"
              style={{ opacity: "1", transform: "none" }}
            >
              <span className="block text-[46px] leading-[119%] font-medium sm:text-5xl md:text-6xl lg:text-[70px]">
                Instant Virtual
              </span>
              <span className="block text-[46px] leading-[119%] font-medium sm:text-5xl md:text-6xl lg:text-[70px]">
                Cards for
              </span>
              <span className="block text-5xl leading-[119%] font-bold whitespace-nowrap text-PortlandOrange sm:text-6xl md:text-7xl lg:text-[80px]">
                <RotatingWord />
              </span>
            </h1>
            <p
              className="mx-auto mt-6 max-w-125 text-base leading-7 font-medium lg:mt-7 lg:mr-0 lg:ml-auto lg:text-lg"
              style={{ opacity: "1", transform: "none" }}
            >
              Get access to payment services and buy digital products like gift
              cards, eSIMs, SIMs, Account and more, all from trusted sellers
              with secure transactions and fast delivery.
            </p>
            <div
              className="mt-8 flex flex-wrap justify-center gap-3 lg:mt-9 lg:justify-end"
              style={{ opacity: "1", transform: "none" }}
            >
              <Link
                className="group/button inline-flex h-[52px] shrink-0 items-center justify-center gap-1.5 rounded-[300px] border border-transparent bg-PortlandOrange bg-clip-padding px-7 py-3 text-base font-medium whitespace-nowrap text-white transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 lg:text-lg dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [a]:hover:bg-PortlandOrange/80"
                to="/home"
              >
                <I_e0bb835 className="lucide lucide-store size-4.5" />
                Browse Marketplace
              </Link>
              <button
                className="group/button inline-flex h-[52px] shrink-0 items-center justify-center gap-1.5 rounded-[300px] border border-RangoonGreen/10 bg-white bg-clip-padding px-7 py-3 text-base font-medium whitespace-nowrap text-RangoonGreen transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 lg:text-lg dark:border-white/10 dark:bg-RangoonGreen dark:text-white dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [a]:hover:bg-white/80"
                type="button"
                onClick={onOpenApp}
                aria-haspopup="dialog"
                aria-expanded="false"
                aria-controls="radix-_R_ae9pbt5tjb_"
              >
                <I_49ace69 className="lucide lucide-smartphone size-4.5" />
                Mobile App
              </button>
            </div>
            <div
              className="scrollbar-hide mt-6 flex flex-nowrap items-center justify-center gap-x-3 overflow-x-auto px-4 text-[11px] font-medium whitespace-nowrap sm:gap-x-5 sm:text-sm lg:mt-9 lg:justify-end lg:px-0"
              style={{ opacity: "1", transform: "none" }}
            >
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-RangoonGreen text-white sm:size-8 dark:bg-white/10">
                  <I_d66af4a className="lucide lucide-star size-3 sm:size-4" />
                </span>
                Custom Name
              </div>
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-RangoonGreen text-white sm:size-8 dark:bg-white/10">
                  <I_07e8ad2 className="lucide lucide-shield-check size-3 sm:size-4" />
                </span>
                No Credit Check
              </div>
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-RangoonGreen text-white sm:size-8 dark:bg-white/10">
                  <I_4399347 className="lucide lucide-search size-3 sm:size-4" />
                </span>
                190+ Countries
              </div>
            </div>
          </div>
        </section>
        <div
          className="absolute right-0 bottom-0 left-0 lg:top-0 lg:right-auto lg:flex lg:items-end"
          style={{ opacity: "1", transform: "none" }}
        >
          <img
            alt="GoFlexa virtual card in hand"
            width="1676"
            height="1510"
            className="h-auto w-[105%] max-w-none lg:h-[62%] lg:max-h-137.5 lg:w-auto xl:h-[74%] xl:max-h-162.5"
            src="/assets/hero-card.055e52a9.png"
          />
        </div>
      </section>
    </>
  )
}
