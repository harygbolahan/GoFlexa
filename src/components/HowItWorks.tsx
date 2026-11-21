export function HowItWorks() {
  const steps = [
    {
      num: "01",
      iconSrc: "/assets/search-rounded.0408d589.svg",
      iconAlt: "search icon",
      title: "Browse Digital Accounts Marketplace",
      description:
        "Search and explore TikTok accounts, Telegram numbers, email accounts, VPN accounts, and other digital products listed by verified sellers on GoFlexa",
    },
    {
      num: "02",
      iconSrc: "/assets/secured.9c5d8bed.svg",
      iconAlt: "secured icon",
      title: "Secure Payment & Escrow Protection",
      description:
        "Buy safely using our secure checkout system. Payments are protected through escrow until the digital account is successfully delivered.",
    },
    {
      num: "03",
      iconSrc: "/assets/outline-star.f426b722.svg",
      iconAlt: "star icon",
      title: "Receive Your Digital Product Instantly",
      description:
        "Get your TikTok account, Telegram number, VPN access, or other digital product delivered instantly or within the seller’s delivery time.",
    },
  ]

  return (
    <section id="how-it-works" className="bg-Linen transition-colors duration-200 dark:bg-Zeus">
      <div className="container mx-auto space-y-14 px-4 py-16 lg:px-6 lg:py-24">
        {/* Header */}
        <div className="mx-auto w-full max-w-165.25 space-y-4 px-1 text-center">
          <span className="mx-auto block w-fit rounded-[293px] bg-PortlandOrange px-4 py-1 text-center text-base font-medium text-white shadow-sm">
            How It Works
          </span>
          <h2 className="font-clash text-[2rem] font-bold tracking-[-2%] text-RangoonGreen dark:text-white lg:text-5xl">
            Buy &amp; Sell Digital Products in 3 Simple Steps
          </h2>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="grid gap-x-12 gap-y-12 lg:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.num}
              className="relative space-y-8 rounded-[27px] bg-white px-6 pt-14 pb-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:bg-Oil"
            >
              {/* Step Number Badge */}
              <div className="absolute top-0 left-6 flex h-11 w-17 -translate-y-1/2 items-center justify-center rounded-[293px] border-2 border-PortlandOrange bg-Linen text-lg font-bold text-RangoonGreen shadow-sm dark:bg-Oil dark:text-white">
                {step.num}
              </div>

              {/* Step Icon */}
              <div className="flex size-20 items-center justify-center rounded-2xl bg-PortlandOrange shadow-md lg:size-23">
                <img
                  src={step.iconSrc}
                  alt={step.iconAlt}
                  className="size-11 object-contain"
                />
              </div>

              {/* Step Text */}
              <div className="space-y-4">
                <h3 className="font-clash text-2xl font-bold text-RangoonGreen dark:text-white lg:text-[1.75rem]">
                  {step.title}
                </h3>
                <p className="text-base leading-relaxed text-StormDust dark:text-gray-300 lg:text-lg">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
