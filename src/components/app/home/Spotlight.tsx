import { Link } from "react-router-dom"
import {
  I_13c66a2,
  I_1521dc7,
  I_2139083,
  I_f293307,
  I_fafc7c4,
} from "@/components/icons/gen"
import { Swiper, SwiperSlide } from "swiper/react"
import { Pagination } from "swiper/modules"
import "swiper/css"
import "swiper/css/pagination"

export function Spotlight() {
  return (
    <div className="w-full">
      <Swiper
        modules={[Pagination]}
        pagination={{ clickable: true }}
        spaceBetween={16}
        slidesPerView={1}
        breakpoints={{ 1024: { slidesPerView: 3 } }}
        className="merchant-spotlight-swiper"
      >
        <SwiperSlide>
          <a
            href="https://t.me/goflexa"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block h-20 rounded-xl"
            style={{
              backgroundImage:
                'url("/marketplace/spotlight/become-merchant-spotlight.png")',
              backgroundSize: "cover",
              backgroundPosition: "center center",
              backgroundColor: "rgb(16, 4, 1)",
            }}
          >
            <div className="absolute top-[10px] left-[16px] z-10 flex flex-col gap-2.5">
              <p className="max-w-[155px] font-satoshi text-[12px] leading-[1.218] font-bold text-white">
                Need help? Talk to our support team
              </p>
              <div className="flex items-center gap-1.5">
                <div className="flex -space-x-1.5">
                  <div className="relative h-[19.5px] w-[19.5px] overflow-hidden rounded-full border border-[#100401] p-[1.5px]">
                    <img
                      alt="Merchant"
                      className="object-cover"
                      src="/marketplace/users/user-1.png"
                    />
                  </div>
                  <div className="relative h-[19.5px] w-[19.5px] overflow-hidden rounded-full border border-[#100401] p-[1.5px]">
                    <img
                      alt="Merchant"
                      className="object-cover"
                      src="/marketplace/users/user-2.png"
                    />
                  </div>
                  <div className="relative h-[19.5px] w-[19.5px] overflow-hidden rounded-full border border-[#100401] p-[1.5px]">
                    <img
                      alt="Merchant"
                      className="object-cover"
                      src="/marketplace/users/user-3.png"
                    />
                  </div>
                  <div className="relative h-[19.5px] w-[19.5px] overflow-hidden rounded-full border border-[#100401] p-[1.5px]">
                    <img
                      alt="Merchant"
                      className="object-cover"
                      src="/marketplace/users/user-1.png"
                    />
                  </div>
                  <div className="relative h-[19.5px] w-[19.5px] overflow-hidden rounded-full border border-[#100401] p-[1.5px]">
                    <img
                      alt="Merchant"
                      className="object-cover"
                      src="/marketplace/users/user-2.png"
                    />
                  </div>
                </div>
                <button className="z-10 flex items-center gap-1 rounded-full bg-white px-2 py-1 text-black transition-all duration-300 group-hover:bg-primary group-hover:text-white">
                  <span className="font-satoshi text-[9px] font-medium whitespace-nowrap">
                    Contact support
                  </span>
                  <I_f293307 className="h-[5px] w-[3px] text-primary group-hover:text-white" />
                </button>
              </div>
            </div>
          </a>
        </SwiperSlide>
        <SwiperSlide>
          <Link
            className="group relative flex h-20 items-center justify-center overflow-hidden rounded-xl transition-all duration-300 hover:brightness-110 active:scale-[0.99]"
            to="/virtual-card"
            style={{
              backgroundImage: 'url("/marketplace/spotlight/virtual_card.png")',
              backgroundSize: "cover",
              backgroundPosition: "center center",
              backgroundColor: "rgb(16, 4, 1)",
            }}
          >
            <div className="flex flex-col space-y-1 pl-[35%]">
              <div className="flex items-center justify-end gap-3">
                <div className="leading-[normal]">
                  <p className="font-clash text-[18px] leading-[normal] font-semibold whitespace-nowrap text-white uppercase">
                    Payments
                  </p>
                  <p className="font-clash text-[18px] leading-[normal] font-medium whitespace-nowrap text-[#f2460d] uppercase">
                    Made easy
                  </p>
                </div>
                <span className="flex shrink-0 items-center rounded-full bg-white px-2 py-1 whitespace-nowrap text-[#1a1a1a] transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                  <span className="font-satoshi text-[8px] leading-[normal] font-medium">
                    Get Card
                  </span>
                  <I_fafc7c4 className="size-3 shrink-0 text-primary group-hover:text-white" />
                </span>
              </div>
              <div className="flex items-center justify-start gap-0.5 text-[8px] font-medium text-white">
                <span>NO KYC</span>
                <span className="size-0.5 bg-white"></span>
                <span>NO FEES</span>
                <span className="size-0.5 bg-white"></span>
                <span>FULLY CUSTOMIZABLE</span>
              </div>
            </div>
          </Link>
        </SwiperSlide>
        <SwiperSlide>
          <Link
            className="group relative flex h-20 items-center overflow-hidden rounded-xl transition-all duration-300 hover:brightness-110 active:scale-[0.99]"
            to="/proxy"
            style={{
              backgroundImage: 'url("/marketplace/spotlight/proxy.png")',
              backgroundSize: "cover",
              backgroundPosition: "center center",
            }}
          >
            <div className="flex items-center gap-3 pr-[32%] pl-2">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1">
                  <I_1521dc7 className="size-[15px] shrink-0 text-primary" />
                  <span className="font-satoshi text-[8px] leading-[8px] whitespace-nowrap text-[#fffefe]">
                    Anonymous
                    <br />& Secured
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <I_2139083 className="size-[15px] shrink-0 text-primary" />
                  <span className="font-satoshi text-[8px] leading-[8px] whitespace-nowrap text-[#fffefe]">
                    Stable &<br />
                    Reliable
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <I_13c66a2 className="size-[15px] shrink-0 text-primary" />
                  <span className="font-satoshi text-[8px] leading-[8px] whitespace-nowrap text-[#fffefe]">
                    Global
                    <br />
                    Locations
                  </span>
                </div>
              </div>
              <div className="space-y-0">
                <div className="uppercase">
                  <p className="font-clash text-[18px] leading-[18px] font-semibold text-white lg:text-[15px] lg:leading-[15px]">
                    Go boderless
                  </p>
                  <span className="flex gap-0.5 font-clash text-[#fff2ee]">
                    <span className="text-[12px] font-medium lg:text-[10px]">
                      With{" "}
                    </span>
                    <span className="text-[26px] leading-[26px] font-medium lg:text-[22px] lg:leading-[22px]">
                      Proxies
                    </span>
                  </span>
                </div>
                <span className="flex w-fit shrink-0 items-center gap-1 rounded-full bg-white px-2 py-1 whitespace-nowrap text-[#1a1a1a] transition-colors duration-300 group-hover:bg-black group-hover:text-white lg:px-1.5 lg:py-0.5">
                  <span className="font-satoshi text-[8px] leading-[normal] font-medium">
                    Connect
                  </span>
                  <I_fafc7c4 className="size-3 shrink-0 text-primary group-hover:text-white" />
                </span>
              </div>
            </div>
          </Link>
        </SwiperSlide>
      </Swiper>
    </div>
  )
}
