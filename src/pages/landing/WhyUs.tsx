import { Swiper, SwiperSlide, useSwiper } from "swiper/react"
import "swiper/css"
import { I_0227ed2, I_eaf8a59, I_f1519b9 } from "@/components/icons/gen"

function SlideButton({
  dir,
  className,
  children,
}: {
  dir: "prev" | "next"
  className: string
  children: React.ReactNode
}) {
  const swiper = useSwiper()
  return (
    <button
      type="button"
      aria-label={dir === "prev" ? "Previous review" : "Next review"}
      className={className}
      onClick={() => (dir === "prev" ? swiper.slidePrev() : swiper.slideNext())}
    >
      {children}
    </button>
  )
}

export function WhyUs() {
  return (
    <>
      <section
        id="why-us"
        className="container mx-auto flex flex-col gap-7.5 bg-white px-4 py-17.5 lg:flex-row lg:gap-10.25 lg:px-6 lg:py-25 dark:bg-RangoonGreen"
      >
        <Swiper
          className="mySwiper order-2 w-full flex-1 overflow-hidden lg:order-1"
          slidesPerView={1}
          speed={300}
        >
          <SwiperSlide>
            <div className="in-view space-y-17.75 rounded-[24px] bg-RangoonGreen px-4 py-6 lg:rounded-[32px] lg:px-10.25 lg:py-9.5">
              <div className="space-y-13.75 text-white">
                <div className="flex items-center gap-6.75">
                  <img
                    alt="Kwame Adjei"
                    width="97"
                    height="94"
                    className="h-12.5 w-12.5 lg:h-23.5 lg:w-24.25"
                    src="/assets/kwame-adjei.4894b827.svg"
                  />
                  <p className="text-2xl font-black lg:text-[2rem]">
                    Kwame Adjei
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                  </div>
                  <p className="text-base font-medium lg:text-2xl">
                    “GoFlexa made it really easy to find the account I
                    needed. The marketplace has many sellers and the purchase
                    process was smooth. Definitely one of the best platforms for
                    digital products.”
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-[12.38px] lg:gap-4">
                <SlideButton
                  dir="prev"
                  className="flex size-14.5 items-center justify-center rounded-full bg-PortlandOrange lg:size-19"
                >
                  <I_0227ed2 className="lucide lucide-arrow-left size-6.25 text-white lg:size-8" />
                </SlideButton>
                <SlideButton
                  dir="next"
                  className="flex size-14.5 items-center justify-center rounded-full bg-PortlandOrange lg:size-19"
                >
                  <I_eaf8a59 className="lucide lucide-arrow-right size-6.25 text-white lg:size-8" />
                </SlideButton>
              </div>
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className="space-y-17.75 rounded-[24px] bg-RangoonGreen px-4 py-6 lg:rounded-[32px] lg:px-10.25 lg:py-9.5">
              <div className="space-y-13.75 text-white">
                <div className="flex items-center gap-6.75">
                  <img
                    alt="Martin Arcand"
                    width="97"
                    height="94"
                    className="h-12.5 w-12.5 lg:h-23.5 lg:w-24.25"
                    src="/assets/martin-arcand.e64c9a72.svg"
                  />
                  <p className="text-2xl font-black lg:text-[2rem]">
                    Martin Arcand
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                  </div>
                  <p className="text-base font-medium lg:text-2xl">
                    “I’ve bought multiple accounts here and every transaction
                    has been straightforward. The platform is easy to navigate
                    and I always find good deals from verified sellers.”
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-[12.38px] lg:gap-4">
                <SlideButton
                  dir="prev"
                  className="flex size-14.5 items-center justify-center rounded-full bg-PortlandOrange lg:size-19"
                >
                  <I_0227ed2 className="lucide lucide-arrow-left size-6.25 text-white lg:size-8" />
                </SlideButton>
                <SlideButton
                  dir="next"
                  className="flex size-14.5 items-center justify-center rounded-full bg-PortlandOrange lg:size-19"
                >
                  <I_eaf8a59 className="lucide lucide-arrow-right size-6.25 text-white lg:size-8" />
                </SlideButton>
              </div>
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className="space-y-17.75 rounded-[24px] bg-RangoonGreen px-4 py-6 lg:rounded-[32px] lg:px-10.25 lg:py-9.5">
              <div className="space-y-13.75 text-white">
                <div className="flex items-center gap-6.75">
                  <img
                    alt="Joy Donin"
                    width="97"
                    height="94"
                    className="h-12.5 w-12.5 lg:h-23.5 lg:w-24.25"
                    src="/assets/joy-donin.f191e2b9.svg"
                  />
                  <p className="text-2xl font-black lg:text-[2rem]">
                    Joy Donin
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                  </div>
                  <p className="text-base font-medium lg:text-2xl">
                    “Very reliable marketplace. Payments were processed
                    instantly and I received the account details without any
                    delay. Highly recommend GoFlexa to anyone looking to buy
                    digital accounts.”
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-[12.38px] lg:gap-4">
                <SlideButton
                  dir="prev"
                  className="flex size-14.5 items-center justify-center rounded-full bg-PortlandOrange lg:size-19"
                >
                  <I_0227ed2 className="lucide lucide-arrow-left size-6.25 text-white lg:size-8" />
                </SlideButton>
                <SlideButton
                  dir="next"
                  className="flex size-14.5 items-center justify-center rounded-full bg-PortlandOrange lg:size-19"
                >
                  <I_eaf8a59 className="lucide lucide-arrow-right size-6.25 text-white lg:size-8" />
                </SlideButton>
              </div>
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className="space-y-17.75 rounded-[24px] bg-RangoonGreen px-4 py-6 lg:rounded-[32px] lg:px-10.25 lg:py-9.5">
              <div className="space-y-13.75 text-white">
                <div className="flex items-center gap-6.75">
                  <img
                    alt="Mary Levin"
                    width="97"
                    height="94"
                    className="h-12.5 w-12.5 lg:h-23.5 lg:w-24.25"
                    src="/assets/mary-levin.eb87ddb6.svg"
                  />
                  <p className="text-2xl font-black lg:text-[2rem]">
                    Mary Levin
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                    <img
                      alt="star"
                      width="24"
                      height="24"
                      src="/assets/star.0969a2cb.svg"
                    />
                  </div>
                  <p className="text-base font-medium lg:text-2xl">
                    “What I like most is the variety. You can find accounts from
                    many categories in one place. The experience was fast,
                    secure, and stress-free.”
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-[12.38px] lg:gap-4">
                <SlideButton
                  dir="prev"
                  className="flex size-14.5 items-center justify-center rounded-full bg-PortlandOrange lg:size-19"
                >
                  <I_0227ed2 className="lucide lucide-arrow-left size-6.25 text-white lg:size-8" />
                </SlideButton>
                <SlideButton
                  dir="next"
                  className="flex size-14.5 items-center justify-center rounded-full bg-PortlandOrange lg:size-19"
                >
                  <I_eaf8a59 className="lucide lucide-arrow-right size-6.25 text-white lg:size-8" />
                </SlideButton>
              </div>
            </div>
          </SwiperSlide>
        </Swiper>
        <div className="in-view order-1 flex flex-1 flex-col justify-between gap-10 lg:order-2">
          <div className="space-y-7.5">
            <h2 className="text-[2rem] font-bold lg:text-5xl">
              Why Choose GoFlexa
            </h2>
            <ul className="space-y-4 text-base text-StormDust lg:space-y-6 lg:text-lg dark:text-white">
              <li className="flex gap-2">
                <div className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-PortlandOrange">
                  <I_f1519b9 className="lucide lucide-check size-5 text-white" />
                </div>
                <p>
                  <span className="font-bold text-DarkJungleGreen dark:text-white">
                    Trusted Digital Accounts Marketplace:
                  </span>{" "}
                  Buy and sell TikTok accounts, Telegram numbers, email
                  accounts, VPN accounts, and other digital products from
                  verified sellers on GoFlexa.
                </p>
              </li>
              <li className="flex gap-2">
                <div className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-PortlandOrange">
                  <I_f1519b9 className="lucide lucide-check size-5 text-white" />
                </div>
                <p>
                  <span className="font-bold text-DarkJungleGreen dark:text-white">
                    Secure Escrow & Protected Transactions:
                  </span>{" "}
                  Every purchase is protected through secure escrow payments,
                  ensuring buyers receive their digital accounts before funds
                  are released to sellers.
                </p>
              </li>
              <li className="flex gap-2">
                <div className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-PortlandOrange">
                  <I_f1519b9 className="lucide lucide-check size-5 text-white" />
                </div>
                <p>
                  <span className="font-bold text-DarkJungleGreen dark:text-white">
                    Direct Access to Verified Sellers:
                  </span>{" "}
                  Communicate directly with sellers to verify account details,
                  negotiate prices, and ensure safe delivery before purchasing.
                </p>
              </li>
            </ul>
          </div>
          <div className="flex items-center justify-between gap-5 lg:gap-[29.5px]">
            <div className="space-y-4 text-center">
              <p className="text-[2rem] font-bold lg:text-5xl">$3M+</p>
              <p className="text-sm font-medium text-StormDust lg:text-lg dark:text-white">
                Total Digital Accounts Traded
              </p>
            </div>
            <span className="h-[65.5px] w-0.5 bg-Iron"></span>
            <div className="shrink-0 space-y-4 text-center">
              <p className="text-[2rem] font-bold lg:text-5xl">25K+</p>
              <p className="text-sm font-medium text-StormDust lg:text-lg dark:text-white">
                Active Listings
              </p>
            </div>
            <span className="h-[65.5px] w-0.5 bg-Iron"></span>
            <div className="space-y-4 text-center">
              <p className="text-[2rem] font-bold lg:text-5xl">99%</p>
              <p className="text-sm font-medium text-StormDust lg:text-lg dark:text-white">
                Success Rate
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
