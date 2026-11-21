import { Swiper, SwiperSlide } from "swiper/react"
import { Autoplay, Pagination } from "swiper/modules"
import "swiper/css"
import "swiper/css/pagination"
import { I_869c209 } from "@/components/icons/gen"

export interface PromoSlide {
  title: string
  description: string
}

/** Yellow announcement carousel above the quick links. */
export function PromoSlider({ slides }: { slides: PromoSlide[] }) {
  return (
    <div className="promotional-slider mb-4 overflow-hidden rounded-lg bg-[#ffd000] text-[#141413]">
      <Swiper
        modules={[Autoplay, Pagination]}
        autoHeight
        rewind
        autoplay={{ delay: 2500, disableOnInteraction: false }}
        pagination={{ clickable: true }}
      >
        {slides.map((s) => (
          <SwiperSlide key={s.title}>
            <div className="flex h-full items-start gap-[7px] py-3 pr-4 pb-0 pl-2.5">
              <span className="relative mt-px flex size-[23px] shrink-0 items-center justify-center">
                <I_869c209 className="absolute inset-0" />
                <span className="relative font-serif text-sm leading-none font-black text-[#ffd000] italic">
                  i
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-[1.4] font-semibold">{s.title}</p>
                <p className="text-[11px] leading-[1.4] tracking-[-0.22px] break-words whitespace-pre-line">
                  {s.description}
                </p>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  )
}
