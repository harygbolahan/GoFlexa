import { Lock, Shield, User } from "lucide-react"

export function Features() {
  return (
    <section
      id="features"
      className="container mx-auto space-y-7.5 bg-white px-4 py-16 transition-colors duration-200 lg:space-y-15 lg:px-6 lg:py-24 dark:bg-RangoonGreen"
    >
      {/* Section Header */}
      <div className="mx-auto w-full max-w-165.25 space-y-4 px-1 text-center">
        <span className="mx-auto block w-fit rounded-[293px] bg-PortlandOrange px-4 py-1 text-center text-base font-medium text-white shadow-sm">
          Features
        </span>
        <h2 className="font-clash text-[2rem] font-bold tracking-[-2%] text-RangoonGreen dark:text-white lg:text-5xl">
          Buy &amp; Sell Verified Digital Products Securely
        </h2>
      </div>

      {/* Main Features Container */}
      <div className="space-y-6.5">
        {/* Top Split Feature Card */}
        <div className="flex min-h-[394.98px] flex-col gap-5 lg:min-h-111 lg:flex-row">
          {/* Left: Verified Digital Products Marketplace */}
          <div className="flex flex-1 flex-col justify-between overflow-hidden rounded-[27px] bg-DesertStorm px-5 py-8 transition-colors duration-200 lg:px-12 lg:py-12 dark:bg-Oil">
            <div className="space-y-4">
              <h3 className="font-clash text-2xl font-bold text-RangoonGreen dark:text-white lg:text-[1.75rem]">
                Verified Digital Products Marketplace
              </h3>
              <p className="text-base text-StormDust dark:text-gray-300 lg:text-lg">
                Buy and sell TikTok accounts, Telegram numbers, social media accounts, VPN accounts, email accounts, and websites from verified sellers on GoFlexa.
              </p>
            </div>

            {/* Interactive Card Mockups */}
            <div className="relative mt-8 h-40 w-full sm:h-48 lg:h-54">
              {/* Card 1 - Left */}
              <div className="absolute top-8 left-2 z-10 w-full max-w-[130px] space-y-2 rounded-[12px] bg-white p-2.5 shadow-[0px_4px_40.8px_0px_#E348101C] transition-transform hover:-translate-y-1 sm:max-w-[160px] lg:top-12 lg:left-4 lg:max-w-[190px] lg:space-y-3 lg:rounded-2xl lg:p-3.5 dark:bg-RangoonGreen dark:shadow-[0px_4px_40.8px_0px_#3E3A381C]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium lg:text-xs">Account</span>
                  <span className="rounded bg-PortlandOrange px-1.5 py-0.5 text-[8px] font-semibold text-white lg:text-[10px]">
                    Verified
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-white lg:size-7.5">
                    <User className="size-3.5 lg:size-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-14 rounded-full bg-WhiteSmoke dark:bg-Thunder lg:w-20" />
                    <div className="h-1.5 w-8 rounded-full bg-WhiteSmoke dark:bg-Thunder lg:w-12" />
                  </div>
                </div>
                <div className="flex h-4 items-center justify-center rounded bg-PeachSchnapps dark:bg-Oil/80 lg:h-6">
                  <div className="h-1 w-10 rounded-full bg-PeachyPink dark:bg-Thunder lg:h-1.5 lg:w-14" />
                </div>
              </div>

              {/* Card 2 - Center (Elevated) */}
              <div className="absolute top-0 left-24 z-20 w-full max-w-[130px] space-y-2 rounded-[12px] bg-white p-2.5 shadow-[0px_6px_45px_0px_#E3481024] transition-transform hover:-translate-y-1 sm:left-36 sm:max-w-[160px] lg:left-44 lg:max-w-[190px] lg:space-y-3 lg:rounded-2xl lg:p-3.5 dark:bg-RangoonGreen dark:shadow-[0px_4px_40.8px_0px_#3E3A381C]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium lg:text-xs">Account</span>
                  <span className="rounded bg-PortlandOrange px-1.5 py-0.5 text-[8px] font-semibold text-white lg:text-[10px]">
                    Verified
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-white lg:size-7.5">
                    <User className="size-3.5 lg:size-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-14 rounded-full bg-WhiteSmoke dark:bg-Thunder lg:w-20" />
                    <div className="h-1.5 w-8 rounded-full bg-WhiteSmoke dark:bg-Thunder lg:w-12" />
                  </div>
                </div>
                <div className="flex h-4 items-center justify-center rounded bg-PeachSchnapps dark:bg-Oil/80 lg:h-6">
                  <div className="h-1 w-10 rounded-full bg-PeachyPink dark:bg-Thunder lg:h-1.5 lg:w-14" />
                </div>
              </div>

              {/* Card 3 - Right */}
              <div className="absolute top-6 left-48 z-10 w-full max-w-[130px] space-y-2 rounded-[12px] bg-white p-2.5 shadow-[0px_4px_40.8px_0px_#E348101C] transition-transform hover:-translate-y-1 sm:left-72 sm:max-w-[160px] lg:left-88 lg:max-w-[190px] lg:space-y-3 lg:rounded-2xl lg:p-3.5 dark:bg-RangoonGreen dark:shadow-[0px_4px_40.8px_0px_#3E3A381C]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium lg:text-xs">Account</span>
                  <span className="rounded bg-PortlandOrange px-1.5 py-0.5 text-[8px] font-semibold text-white lg:text-[10px]">
                    Verified
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-white lg:size-7.5">
                    <User className="size-3.5 lg:size-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-14 rounded-full bg-WhiteSmoke dark:bg-Thunder lg:w-20" />
                    <div className="h-1.5 w-8 rounded-full bg-WhiteSmoke dark:bg-Thunder lg:w-12" />
                  </div>
                </div>
                <div className="flex h-4 items-center justify-center rounded bg-PeachSchnapps dark:bg-Oil/80 lg:h-6">
                  <div className="h-1 w-10 rounded-full bg-PeachyPink dark:bg-Thunder lg:h-1.5 lg:w-14" />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Black Woman Smartphone Image */}
          <div className="relative hidden w-[42.268%] overflow-hidden rounded-[27px] lg:block">
            <img
              alt="Black woman smiling using a smartphone"
              loading="lazy"
              className="size-full object-cover dark:hidden"
              src="/assets/black-woman-smiling-using-a-smartphone.370f7232.webp"
            />
            <img
              alt="Black woman smiling using a smartphone"
              loading="lazy"
              className="hidden size-full object-cover dark:block"
              src="/assets/black-woman-smiling-using-a-smartphone-2.d88f3dd2.webp"
            />
          </div>
        </div>

        {/* Bottom 3-Column Feature Cards */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Card 1: Secure Escrow Transactions */}
          <div className="flex flex-col justify-between space-y-7 rounded-[27px] bg-DesertStorm p-6 transition-colors duration-200 sm:p-8 dark:bg-Oil">
            <div className="space-y-4">
              <h3 className="font-clash text-2xl font-bold text-RangoonGreen dark:text-white lg:text-[1.75rem]">
                Secure Escrow Transactions
              </h3>
              <p className="text-base text-StormDust dark:text-gray-300 lg:text-lg">
                All purchases are protected through secure escrow payments, ensuring buyers receive their digital accounts before funds are released to sellers.
              </p>
            </div>

            {/* Escrow Graphic Mockup */}
            <div className="relative mx-auto mt-4 w-full max-w-67.25 rounded-[14px] bg-white p-4 shadow-[0px_4px_40.8px_0px_#E348101C] dark:bg-RangoonGreen dark:shadow-[0px_4px_40.8px_0px_#3E3A381C]">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-white/10">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-PortlandOrange">
                  <Shield className="size-4" />
                  <span>Escrow Safe</span>
                </div>
                <Lock className="size-4 text-gray-400" />
              </div>

              <div className="mt-3 space-y-2">
                <div className="h-5 w-full rounded bg-WhiteSmoke dark:bg-Thunder flex items-center px-2">
                  <div className="flex gap-1">
                    <span className="size-1.5 rounded-full bg-gray-400" />
                    <span className="size-1.5 rounded-full bg-gray-400" />
                    <span className="size-1.5 rounded-full bg-gray-400" />
                    <span className="size-1.5 rounded-full bg-gray-400" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="h-5 flex-1 rounded bg-WhiteSmoke dark:bg-Thunder" />
                  <div className="h-5 w-12 rounded bg-WhiteSmoke dark:bg-Thunder" />
                </div>
                <button
                  type="button"
                  className="mt-2 w-full rounded-lg bg-PortlandOrange py-2 text-center text-xs font-bold text-white shadow-sm"
                >
                  Pay Securely
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Chat With Sellers Before Buying */}
          <div className="flex flex-col justify-between space-y-7 rounded-[27px] bg-DesertStorm p-6 transition-colors duration-200 sm:p-8 dark:bg-Oil">
            <div className="space-y-4">
              <h3 className="font-clash text-2xl font-bold text-RangoonGreen dark:text-white lg:text-[1.75rem]">
                Chat With Sellers Before Buying
              </h3>
              <p className="text-base text-StormDust dark:text-gray-300 lg:text-lg">
                Message sellers directly to verify account details, ask questions, and confirm delivery before purchasing digital accounts.
              </p>
            </div>

            {/* Chat Bubble Mockup */}
            <div className="relative mx-auto mt-4 flex w-full max-w-67.25 flex-col gap-3 py-2">
              {/* Buyer message */}
              <div className="flex items-start gap-2 self-start rounded-2xl rounded-tl-sm bg-white p-3 shadow-[0px_4px_30px_0px_#E3481014] dark:bg-RangoonGreen">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-white">
                  <User className="size-3.5" />
                </div>
                <div className="space-y-1.5">
                  <div className="h-2 w-28 rounded-full bg-WhiteSmoke dark:bg-Thunder" />
                  <div className="h-2 w-16 rounded-full bg-WhiteSmoke dark:bg-Thunder" />
                </div>
              </div>

              {/* Seller message */}
              <div className="flex items-start gap-2 self-end rounded-2xl rounded-tr-sm bg-white p-3 shadow-[0px_4px_30px_0px_#E3481014] dark:bg-RangoonGreen">
                <div className="space-y-1.5 text-right">
                  <div className="h-2 w-32 rounded-full bg-WhiteSmoke dark:bg-Thunder" />
                  <div className="h-2 w-20 rounded-full bg-WhiteSmoke dark:bg-Thunder" />
                </div>
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-white">
                  <User className="size-3.5" />
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Buyer Reviews & Seller Ratings */}
          <div className="flex flex-col justify-between space-y-7 rounded-[27px] bg-DesertStorm p-6 transition-colors duration-200 sm:p-8 dark:bg-Oil">
            <div className="space-y-4">
              <h3 className="font-clash text-2xl font-bold text-RangoonGreen dark:text-white lg:text-[1.75rem]">
                Buyer Reviews &amp; Seller Ratings
              </h3>
              <p className="text-base text-StormDust dark:text-gray-300 lg:text-lg">
                View seller ratings, buyer reviews, and transaction history to safely buy verified digital accounts from trusted merchants.
              </p>
            </div>

            {/* Review Cards Mockup */}
            <div className="relative mx-auto mt-4 flex w-full max-w-67.25 flex-col gap-3 py-2">
              <div className="rounded-2xl bg-white p-3 shadow-[0px_4px_30px_0px_#E3481014] dark:bg-RangoonGreen">
                <div className="flex items-center gap-2">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-white">
                    <User className="size-3.5" />
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <img
                        key={i}
                        src="/assets/orange-star.c676df09.svg"
                        alt="star"
                        className="size-3.5"
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-2 space-y-1">
                  <div className="h-1.5 w-full rounded bg-WhiteSmoke dark:bg-Thunder" />
                  <div className="h-1.5 w-3/4 rounded bg-WhiteSmoke dark:bg-Thunder" />
                </div>
              </div>

              <div className="-mt-3 ml-6 rounded-2xl bg-white p-3 shadow-[0px_4px_35px_0px_#E3481018] dark:bg-RangoonGreen">
                <div className="flex items-center gap-2">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-white">
                    <User className="size-3.5" />
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <img
                        key={i}
                        src="/assets/orange-star.c676df09.svg"
                        alt="star"
                        className="size-3.5"
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-2 space-y-1">
                  <div className="h-1.5 w-full rounded bg-WhiteSmoke dark:bg-Thunder" />
                  <div className="h-1.5 w-2/3 rounded bg-WhiteSmoke dark:bg-Thunder" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
