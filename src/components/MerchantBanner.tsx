export function MerchantBanner() {
  return (
    <section className="relative overflow-hidden bg-Linen transition-colors duration-200 dark:bg-Zeus">
      <div className="container mx-auto flex flex-col items-center justify-between gap-8 px-4 pt-12 sm:px-6 lg:flex-row lg:pt-0 lg:pb-0">
        {/* Left Content */}
        <div className="max-w-xl space-y-6 text-center lg:py-16 lg:text-left">
          <div className="space-y-4">
            <h2 className="font-clash text-[2rem] font-bold text-RangoonGreen dark:text-white lg:text-5xl">
              Sell Digital Products on GoFlexa
            </h2>
            <p className="text-base font-medium leading-relaxed text-StormDust dark:text-gray-300 lg:text-lg">
              List and sell digital products, virtual numbers, VPN services, software tools, subscriptions, gift cards, and other digital services to buyers worldwide. Reach thousands of users actively searching for trusted digital solutions.
            </p>
          </div>

          <div>
            <a
              href="https://app.goflexa.co/merchant"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[52px] items-center justify-center rounded-[293px] bg-PortlandOrange px-8 text-base font-medium text-white shadow-md transition hover:bg-PortlandOrange/90 active:scale-98"
            >
              Start Selling
            </a>
          </div>
        </div>

        {/* Right Photo */}
        <div className="flex justify-center self-end lg:w-1/2">
          <img
            src="/images/man-looking-at-his-phone.png"
            alt="Excited user looking at smartphone"
            loading="lazy"
            className="h-auto max-h-[340px] object-contain sm:max-h-[420px] lg:max-h-[480px]"
          />
        </div>
      </div>
    </section>
  )
}
