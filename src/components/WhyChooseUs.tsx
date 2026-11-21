import { useState } from "react"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"

const TESTIMONIALS = [
  {
    name: "Kwame Adjei",
    avatar: "/assets/kwame-adjei.4894b827.svg",
    quote:
      "“ GoFlexa made it really easy to find the account I needed. The marketplace has many sellers and the purchase process was smooth. Definitely one of the best platforms for digital products. ”",
  },
  {
    name: "Martin Arcand",
    avatar: "/assets/martin-arcand.e64c9a72.svg",
    quote:
      "“ I’ve bought multiple accounts here and every transaction has been straightforward. The platform is easy to navigate and I always find good deals from verified sellers. ”",
  },
  {
    name: "Joy Donin",
    avatar: "/assets/joy-donin.f191e2b9.svg",
    quote:
      "“ Very reliable marketplace. Payments were processed instantly and I received the account details without any delay. Highly recommend GoFlexa to anyone looking to buy digital accounts. ”",
  },
  {
    name: "Mary Levin",
    avatar: "/assets/mary-levin.eb87ddb6.svg",
    quote:
      "“ What I like most is the variety. You can find accounts from many categories in one place. The experience was fast, secure, and stress-free. ”",
  },
]

export function WhyChooseUs() {
  const [currentIndex, setCurrentIndex] = useState(0)

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === TESTIMONIALS.length - 1 ? 0 : prev + 1))
  }

  const current = TESTIMONIALS[currentIndex]

  return (
    <section
      id="why-us"
      className="container mx-auto flex flex-col gap-8 bg-white px-4 py-16 transition-colors duration-200 lg:flex-row lg:items-stretch lg:gap-12 lg:px-6 lg:py-24 dark:bg-RangoonGreen"
    >
      {/* Testimonial Card */}
      <div className="flex flex-1 flex-col justify-between rounded-[27px] bg-[#1b1818] p-7 text-white shadow-xl sm:p-10 dark:border dark:border-white/10 dark:bg-Oil">
        <div className="space-y-6">
          {/* User profile row */}
          <div className="flex items-center gap-4">
            <img
              src={current.avatar}
              alt={current.name}
              className="size-16 rounded-full object-cover sm:size-20"
            />
            <div>
              <h3 className="font-clash text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {current.name}
              </h3>
            </div>
          </div>

          {/* Stars */}
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <img
                key={i}
                src="/assets/orange-star.c676df09.svg"
                alt="rating star"
                className="size-5"
              />
            ))}
          </div>

          {/* Review Quote */}
          <p className="min-h-[100px] text-base font-normal leading-relaxed text-gray-200 sm:text-lg">
            {current.quote}
          </p>
        </div>

        {/* Carousel Prev/Next Buttons */}
        <div className="mt-8 flex items-center gap-3">
          <button
            onClick={handlePrev}
            className="flex size-11 items-center justify-center rounded-full bg-PortlandOrange text-white transition hover:bg-PortlandOrange/85 active:scale-95"
            aria-label="Previous testimonial"
          >
            <ArrowLeft className="size-5" />
          </button>
          <button
            onClick={handleNext}
            className="flex size-11 items-center justify-center rounded-full bg-PortlandOrange text-white transition hover:bg-PortlandOrange/85 active:scale-95"
            aria-label="Next testimonial"
          >
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>

      {/* Why Choose GoFlexa Content */}
      <div className="flex flex-1 flex-col justify-between gap-10">
        <div className="space-y-7.5">
          <h2 className="font-clash text-[2rem] font-bold text-RangoonGreen dark:text-white lg:text-5xl">
            Why Choose GoFlexa
          </h2>

          <ul className="space-y-5 text-base text-StormDust dark:text-gray-300 lg:space-y-6 lg:text-lg">
            <li className="flex items-start gap-3.5">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-white">
                <Check className="size-4 stroke-[3]" />
              </div>
              <p className="leading-snug">
                <strong className="font-bold text-RangoonGreen dark:text-white">
                  Trusted Digital Accounts Marketplace:
                </strong>{" "}
                Buy and sell TikTok accounts, Telegram numbers, email accounts, VPN accounts, and other digital products from verified sellers on GoFlexa.
              </p>
            </li>

            <li className="flex items-start gap-3.5">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-white">
                <Check className="size-4 stroke-[3]" />
              </div>
              <p className="leading-snug">
                <strong className="font-bold text-RangoonGreen dark:text-white">
                  Secure Escrow &amp; Protected Transactions:
                </strong>{" "}
                Every purchase is protected through secure escrow payments, ensuring buyers receive their digital accounts before funds are released to sellers.
              </p>
            </li>

            <li className="flex items-start gap-3.5">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-white">
                <Check className="size-4 stroke-[3]" />
              </div>
              <p className="leading-snug">
                <strong className="font-bold text-RangoonGreen dark:text-white">
                  Direct Access to Verified Sellers:
                </strong>{" "}
                Communicate directly with sellers to verify account details, negotiate prices, and ensure safe delivery before purchasing.
              </p>
            </li>
          </ul>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 divide-x divide-gray-200 pt-6 border-t border-gray-100 dark:divide-white/10 dark:border-white/10">
          <div className="pr-2 sm:pr-4">
            <div className="font-clash text-2xl font-bold text-RangoonGreen dark:text-white sm:text-4xl lg:text-[2.75rem]">
              $3M+
            </div>
            <p className="mt-1 text-xs font-medium text-StormDust dark:text-gray-400 sm:text-sm">
              Total Digital Accounts Traded
            </p>
          </div>

          <div className="px-2 sm:px-4">
            <div className="font-clash text-2xl font-bold text-RangoonGreen dark:text-white sm:text-4xl lg:text-[2.75rem]">
              25K+
            </div>
            <p className="mt-1 text-xs font-medium text-StormDust dark:text-gray-400 sm:text-sm">
              Active Listings
            </p>
          </div>

          <div className="pl-2 sm:pl-4">
            <div className="font-clash text-2xl font-bold text-RangoonGreen dark:text-white sm:text-4xl lg:text-[2.75rem]">
              99%
            </div>
            <p className="mt-1 text-xs font-medium text-StormDust dark:text-gray-400 sm:text-sm">
              Success Rate
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
