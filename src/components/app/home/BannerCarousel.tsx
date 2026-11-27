import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Swiper, SwiperSlide } from "swiper/react"
import type { Swiper as SwiperType } from "swiper"
import "swiper/css"
import { bannersApi, type Banner } from "@/lib/api/banners"

/** How long each banner stays; the active dot fills over the same time. */
const SLIDE_MS = 5000

function BannerCard({ banner, onLoad }: { banner: Banner; onLoad: () => void }) {
  const { title, link_url: link, image_url: image } = banner
  const internal = !!link && link.startsWith("/")

  // The whole picture at its own shape: nothing is cropped.
  const body = (
    <img
      src={image}
      alt={title}
      draggable={false}
      onLoad={onLoad}
      className="block h-auto w-full rounded-[22px] bg-card select-none"
    />
  )

  if (!link) return body
  return internal ? (
    <Link to={link} className="block">
      {body}
    </Link>
  ) : (
    <a href={link} target="_blank" rel="noopener noreferrer" className="block">
      {body}
    </a>
  )
}

/**
 * The sliding banners at the top of the dashboard: a picture with an optional
 * link, managed by admins. Moves on every few seconds, shown by the active dot
 * filling up like a timer. Renders nothing while there are none, or if they
 * can't be loaded.
 */
export function BannerCarousel() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [active, setActive] = useState(0)
  const [swiper, setSwiper] = useState<SwiperType | null>(null)
  const count = banners.length

  useEffect(() => {
    let live = true
    bannersApi.list().then(
      (list) => live && setBanners(list),
      () => {}
    )
    return () => {
      live = false
    }
  }, [])

  // One timer drives both the slide and the dot, restarted whenever the active
  // banner changes (by itself, by a swipe or by tapping a dot).
  useEffect(() => {
    if (!swiper || count < 2) return
    const timer = window.setTimeout(() => swiper.slideTo((active + 1) % count), SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [swiper, active, count])

  if (count === 0) return null
  const many = count > 1

  return (
    <div className="flex flex-col gap-2.5">
      <Swiper
        onSwiper={setSwiper}
        onSlideChange={(s) => setActive(s.realIndex)}
        autoHeight
        spaceBetween={12}
        slidesPerView={many ? 1.08 : 1}
        className="w-full"
      >
        {banners.map((b) => (
          <SwiperSlide key={b.id}>
            <BannerCard banner={b} onLoad={() => swiper?.updateAutoHeight(0)} />
          </SwiperSlide>
        ))}
      </Swiper>
      {many && (
        <div className="flex items-center justify-center gap-1.5">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              aria-label={`Show banner ${i + 1}`}
              aria-current={i === active}
              onClick={() => swiper?.slideTo(i)}
              className={`relative h-1.5 overflow-hidden rounded-full bg-foreground/20 transition-all duration-300 ${i === active ? "w-8" : "w-1.5"}`}
            >
              {i === active && (
                <span key={active} className="absolute inset-0 origin-left animate-dot-fill rounded-full bg-foreground" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
