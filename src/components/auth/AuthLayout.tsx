import { useState } from "react"
import { Link } from "react-router-dom"
import { Swiper, SwiperSlide } from "swiper/react"
import { Autoplay } from "swiper/modules"
import "swiper/css"

const SLIDES = [
  {
    image: "/assets/auth/carousel/slide-1.jpg",
    title: "Buy & Sell Digital Products",
    description:
      "Buy and sell premium accounts, VPNs, software, tools, and more in just a few taps.",
  },
  {
    image: "/assets/auth/carousel/slide-2.jpg",
    title: "Make Payments Easily",
    description:
      "Get a customizable Virtual Card for your online shopping, subscriptions and payments",
  },
  {
    image: "/assets/auth/carousel/slide-3.jpg",
    title: "Instant SMS & eSIM",
    description:
      "Receive SMS online and activate global eSIMs quickly for seamless connectivity.",
  },
  {
    image: "/assets/auth/carousel/slide-4.jpg",
    title: "Make Money as a Seller",
    description:
      "On GoFlexa you can make money selling your digital products to a global Audience",
  },
]

const BLUR_LAYERS = [
  { blur: 6, mask: "linear-gradient(transparent 0%, black 20%)" },
  { blur: 14, mask: "linear-gradient(transparent 15%, black 40%)" },
  { blur: 22, mask: "linear-gradient(transparent 35%, black 65%)" },
  { blur: 32, mask: "linear-gradient(transparent 55%, black 85%)" },
]

export function AuthLogo({ className = "pt-2" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div>
        <Link to="/home" className="flex items-center gap-1 md:gap-0.5">
          <img
            alt="pc"
            className="size-5 sm:size-7 md:size-7 xl:size-9"
            src="/assets/logo-old.png"
          />
          <span className="whitespace-nowrap text-[20px] font-semibold text-foreground md:text-[14px] lg:text-xl xl:text-2xl">
            GoFlexa
          </span>
        </Link>
      </div>
    </div>
  )
}

function AuthCarousel() {
  const [active, setActive] = useState(0)

  return (
    <div className="relative h-full w-full overflow-hidden">
      <Swiper
        modules={[Autoplay]}
        loop
        speed={300}
        autoplay={{ delay: 3500, disableOnInteraction: false }}
        onRealIndexChange={(s) => setActive(s.realIndex)}
        className="h-full w-full"
      >
        {SLIDES.map((slide) => (
          <SwiperSlide key={slide.image} className="relative">
            <img
              alt={slide.title}
              className="absolute inset-0 size-full object-cover object-top"
              src={slide.image}
            />
          </SwiperSlide>
        ))}
      </Swiper>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
        style={{ top: "68%" }}
      >
        {BLUR_LAYERS.map((l) => (
          <div
            key={l.blur}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${l.blur}px)`,
              maskImage: l.mask,
              WebkitMaskImage: l.mask,
            }}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[45%] bg-gradient-to-t from-black/60 to-transparent" />

      <div
        className="absolute inset-x-0 z-10 flex flex-col items-center gap-4 px-10"
        style={{ top: "73%" }}
      >
        <div className="flex items-center gap-1.5">
          {SLIDES.map((s, i) => (
            <span
              key={s.image}
              className={`rounded-full transition-all duration-300 ${
                i === active ? "h-6 w-1.5 bg-primary" : "size-2 bg-white"
              }`}
            />
          ))}
        </div>
        <div className="flex max-w-[380px] flex-col gap-2">
          <h2 className="text-center font-satoshi text-[24px] font-bold leading-none tracking-normal text-white">
            {SLIDES[active].title}
          </h2>
          <p className="text-center font-satoshi text-sm font-normal leading-none tracking-normal text-white/85">
            {SLIDES[active].description}
          </p>
        </div>
      </div>
    </div>
  )
}

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="font-satoshi text-foreground">
      <div className="flex bg-background lg:h-screen">
        <div className="block h-screen w-full overflow-auto px-4 py-8 lg:h-full lg:w-1/2 lg:px-0">
          <div className="flex min-h-full w-full flex-col items-center justify-center">
            <div className="w-full md:w-[380px] xl:w-[400px]">{children}</div>
          </div>
        </div>
        <div className="hidden lg:block lg:h-full lg:w-1/2">
          <AuthCarousel />
        </div>
      </div>
    </main>
  )
}
