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
  const many = slides.length > 1
  return (
    <div className="promotional-slider mb-4 overflow-hidden rounded-lg bg-[#ffd000] text-[#141413]">
      <Swiper
        modules={[Autoplay, Pagination]}
        autoHeight
        rewind
        autoplay={many ? { delay: 4000, disableOnInteraction: false } : false}
        pagination={many ? { clickable: true } : false}
      >
        {slides.map((s) => (
          <SwiperSlide key={s.title}>
            <div className={`flex h-full items-start gap-2.5 py-3.5 pr-4 pl-3${many ? " pb-6" : ""}`}>
              <span className="relative mt-px flex size-[23px] shrink-0 items-center justify-center">
                <I_869c209 className="absolute inset-0" />
                <span className="relative font-serif text-sm leading-none font-black text-[#ffd000] italic">
                  i
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-[1.4] font-semibold">{s.title}</p>
                <p className="mt-0.5 text-xs leading-[1.45] break-words whitespace-pre-line">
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
