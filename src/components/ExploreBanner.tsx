export function ExploreBanner() {
  return (
    <section className="container mx-auto px-4 py-12 lg:px-6 lg:py-16">
      <div className="relative overflow-hidden rounded-[27px] bg-PortlandOrange px-6 py-14 text-center text-white shadow-xl sm:px-12 lg:py-20">
        {/* Background Wave Graphic Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay pointer-events-none"
          style={{ backgroundImage: "url('/assets/spiral-bg.801a7b43.png')" }}
        />

        <div className="relative z-10 mx-auto max-w-3xl space-y-4">
          <h2 className="font-clash text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Explore Verified Digital Products Today
          </h2>

          <p className="mx-auto max-w-2xl text-base font-medium leading-relaxed text-white/90 sm:text-lg">
            Browse the GoFlexa marketplace to access TikTok tools, Telegram numbers, VPN services, digital subscriptions, and other digital products from trusted sellers with secure payments and fast delivery.
          </p>

          <div className="pt-4">
            <a
              href="https://app.goflexa.co"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[52px] items-center justify-center rounded-[300px] bg-white px-8 text-base font-semibold text-RangoonGreen shadow-lg transition-all hover:bg-white/90 active:scale-98"
            >
              Explore Digital Accounts
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
