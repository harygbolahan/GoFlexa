import { useState, useEffect } from "react"
import { Sparkles, Store, Smartphone, Star, ShieldCheck, Search } from "lucide-react"

const ROTATING_WORDS = [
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

interface HeroProps {
  onOpenMobileAppModal: () => void
}

export function Hero({ onOpenMobileAppModal }: HeroProps) {
  const [wordIndex, setWordIndex] = useState(0)
  const [animating, setAnimating] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimating(true)
      setTimeout(() => {
        setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length)
        setAnimating(false)
      }, 300)
    }, 2400)

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="relative overflow-hidden bg-Porcelain bg-[url(/images/hero-bg.webp)] bg-cover bg-no-repeat pt-36 pb-[95vw] transition-colors duration-200 sm:pt-48 sm:pb-[75vw] lg:pt-56 lg:pb-28 dark:bg-Zeus dark:bg-[url(/images/hero-bg-dark.webp)]">
      <div className="container relative z-10 mx-auto px-4 lg:px-6">
        {/* Top "Trusted by" pill badge */}
        <div className="mx-auto mb-8 hidden w-fit items-center gap-1.5 rounded-[293px] bg-RangoonGreen px-4 py-2 text-sm font-medium text-white transition-transform hover:scale-105 lg:mb-10 lg:flex dark:bg-white/10">
          <Sparkles className="size-3.5 text-[#FFD700]" />
          <span>Trusted by 300,000+ users</span>
        </div>

        {/* Hero Content Right-aligned on desktop */}
        <div className="text-center lg:mr-6 lg:ml-auto lg:max-w-137.5 lg:pr-4 lg:text-right">
          <h1 className="font-clash tracking-normal lg:tracking-[-2%]">
            <span className="block text-[44px] font-medium leading-[115%] sm:text-5xl md:text-6xl lg:text-[70px]">
              Instant Virtual
            </span>
            <span className="block text-[44px] font-medium leading-[115%] sm:text-5xl md:text-6xl lg:text-[70px]">
              Cards for
            </span>
            <span className="block h-[58px] sm:h-[72px] md:h-[84px] lg:h-[96px] whitespace-nowrap text-5xl font-bold leading-[119%] text-PortlandOrange sm:text-6xl md:text-7xl lg:text-[80px]">
              <span
                className={`inline-block transition-all duration-300 transform ${
                  animating
                    ? "translate-y-3 opacity-0"
                    : "translate-y-0 opacity-100"
                }`}
              >
                {ROTATING_WORDS[wordIndex]}
              </span>
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-125 text-base font-medium leading-7 text-StormDust dark:text-gray-300 lg:mr-0 lg:ml-auto lg:mt-7 lg:text-lg">
            Get access to payment services and buy digital products like gift cards, eSIMs, SIMs, Account and more, all from trusted sellers with secure transactions and fast delivery.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:mt-9 lg:justify-end">
            <a
              href="https://app.goflexa.co"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-[300px] bg-PortlandOrange px-7 py-3 text-base font-medium text-white shadow-md transition-all hover:bg-PortlandOrange/90 active:scale-98 lg:text-lg"
            >
              <Store className="size-4.5" />
              <span>Browse Marketplace</span>
            </a>

            <button
              type="button"
              onClick={onOpenMobileAppModal}
              className="inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-[300px] border border-RangoonGreen/10 bg-white px-7 py-3 text-base font-medium text-RangoonGreen shadow-sm transition-all hover:bg-white/85 active:scale-98 dark:border-white/10 dark:bg-RangoonGreen dark:text-white dark:hover:bg-RangoonGreen/85 lg:text-lg"
            >
              <Smartphone className="size-4.5" />
              <span>Mobile App</span>
            </button>
          </div>

          {/* Feature Badges Row */}
          <div className="scrollbar-hide mt-6 flex flex-nowrap items-center justify-center gap-x-3 overflow-x-auto px-4 text-[11px] font-medium whitespace-nowrap sm:gap-x-5 sm:text-sm lg:mt-9 lg:justify-end lg:px-0">
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-RangoonGreen text-white sm:size-8 dark:bg-white/10">
                <Star className="size-3 sm:size-4" />
              </span>
              <span>Custom Name</span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-RangoonGreen text-white sm:size-8 dark:bg-white/10">
                <ShieldCheck className="size-3 sm:size-4" />
              </span>
              <span>No Credit Check</span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-RangoonGreen text-white sm:size-8 dark:bg-white/10">
                <Search className="size-3 sm:size-4" />
              </span>
              <span>190+ Countries</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hand holding Visa Card Graphic (bottom on mobile, left on desktop) */}
      <div className="pointer-events-none absolute right-0 bottom-0 left-0 flex justify-center lg:top-0 lg:right-auto lg:bottom-0 lg:left-0 lg:items-end lg:justify-start">
        <img
          alt="GoFlexa virtual card in hand"
          loading="eager"
          className="h-auto w-[105%] max-w-none transition-transform duration-500 lg:h-[70%] lg:w-auto lg:max-h-[640px] xl:h-[78%] xl:max-h-[720px]"
          src="/assets/hero-card.055e52a9.png"
        />
      </div>
    </section>
  )
}
