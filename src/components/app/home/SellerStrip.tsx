import { useState } from "react"
import { Link } from "react-router-dom"
import { Swiper, SwiperSlide } from "swiper/react"
import type { Swiper as SwiperType } from "swiper"
import { FreeMode } from "swiper/modules"
import "swiper/css"
import "swiper/css/free-mode"
import { I_16b24c0, I_7926f34, I_7df7ca6 } from "@/components/icons/gen"
import type { Seller } from "@/mock/marketplace"

/** Horizontally scrolling "Active Sellers" strip with story rings. */
export function SellerStrip({ sellers }: { sellers: Seller[] }) {
  const [swiper, setSwiper] = useState<SwiperType | null>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const sync = (s: SwiperType) => {
    setAtStart(s.isBeginning)
    setAtEnd(s.isEnd)
  }

  return (
    <div className="group relative">
      <Swiper
        modules={[FreeMode]}
        freeMode
        slidesPerView="auto"
        spaceBetween={20}
        onSwiper={(s) => {
          setSwiper(s)
          sync(s)
        }}
        onSlideChange={sync}
        onReachBeginning={sync}
        onReachEnd={sync}
        onFromEdge={sync}
        className="md:pb-2!"
      >
        {sellers.map((s) => (
          <SwiperSlide key={s.id} className="w-auto!">
            <Link
              className="flex min-w-[64px] cursor-pointer flex-col items-center gap-1 md:min-w-[80px]"
              to={`/seller/${s.id}`}
            >
              <div
                className={`rounded-full p-0.5 ${s.story ? "relative cursor-pointer bg-primary" : "bg-background"}`}
                title={s.story ? "View stories" : undefined}
              >
                <div className="rounded-full bg-background p-0.5">
                  <div className="relative size-10 overflow-hidden rounded-full bg-muted md:size-[46px]">
                    <img
                      alt={s.name}
                      className="absolute inset-0 size-full object-cover"
                      src={s.image}
                    />
                  </div>
                </div>
              </div>
              <div className="flex max-w-10 flex-col items-center gap-0.5 md:max-w-[46px]">
                <span className="w-full truncate text-center text-xs font-medium text-foreground md:text-sm">
                  {s.name}
                </span>
                <div className="flex items-center gap-0.5">
                  <span className="text-[9px] leading-none text-muted-foreground md:text-[10px]">
                    {s.rating}
                  </span>
                  <I_16b24c0 className="h-1.5 w-1.5 shrink-0 text-warning md:h-2 md:w-2" />
                  <span className="truncate text-[9px] leading-none text-muted-foreground md:text-[10px]">
                    {s.sales} sales
                  </span>
                </div>
              </div>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
      <button
        aria-label="Previous merchants"
        disabled={atStart}
        onClick={() => swiper?.slidePrev()}
        className="absolute top-1/2 left-0 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-primary opacity-0 shadow-md transition-opacity group-hover:opacity-100 disabled:opacity-0 md:flex"
      >
        <I_7926f34 className="h-3 w-3" />
      </button>
      <button
        aria-label="Next merchants"
        disabled={atEnd}
        onClick={() => swiper?.slideNext()}
        className="absolute top-1/2 right-0 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-primary opacity-0 shadow-md transition-opacity group-hover:opacity-100 disabled:opacity-0 md:flex"
      >
        <I_7df7ca6 className="h-3 w-3" />
      </button>
    </div>
  )
}
