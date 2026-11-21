import { Link } from "react-router-dom"
import {
  I_38e1d1c,
  I_49c6c98,
  I_7e738bb,
  I_bc93dab,
  I_be21583,
  I_c29eeea,
  I_c5c5e02,
  I_cf0579d,
  I_ddde54b,
  I_f23291c,
  I_fbbfe08,
} from "@/components/icons/gen"

export function bamRaw() {
  return (
    <>
      <main className="font-satoshi text-foreground">
        <div>
          <header className="fixed top-0 z-50 flex h-14 w-full items-center border-border bg-background backdrop-blur-sm md:border-b md:bg-background/50 md:backdrop-blur-xl lg:h-[72px]">
            <div className="flex w-full items-center justify-between px-4 sm:container 2xl:max-w-[1440px]">
              <div className="hidden items-center lg:flex">
                <div>
                  <Link
                    className="flex items-center gap-1 md:gap-0.5"
                    to="/home"
                  >
                    <img
                      alt="pc"
                      width="200"
                      height="200"
                      className="size-5 sm:size-7 md:size-7 xl:size-9"
                      src="/assets/logo-old.png"
                    />
                    <span className="text-[20px] font-semibold whitespace-nowrap text-foreground md:text-[14px] lg:text-xl xl:text-2xl">
                      GoFlexa
                    </span>
                  </Link>
                </div>
              </div>
              <div className="hidden items-center gap-5 lg:flex">
                <div className="flex items-center gap-4 lg:gap-6">
                  <button
                    type="button"
                    aria-label="Support"
                    className="relative lg:hidden"
                  >
                    <I_49c6c98 className="size-5 text-foreground" />
                  </button>
                  <div className="relative cursor-pointer">
                    <I_38e1d1c className="size-5 text-foreground lg:size-6" />
                  </div>
                  <div className="relative cursor-pointer">
                    <I_f23291c className="size-5 text-foreground lg:size-6" />
                  </div>
                </div>
                <div className="md:hidden">
                  <div className="relative">
                    <Link to="/seller/93f0757b-0970-47c1-b07f-d4fec8998f65">
                      <img
                        alt="avatar icon"
                        width="40"
                        height="40"
                        className="block aspect-square size-7 shrink-0 rounded-full object-cover md:size-9"
                        src="/assets/demo-user.png"
                      />
                    </Link>
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="flex cursor-pointer items-center md:gap-2">
                    <div className="">
                      <div className="relative">
                        <Link to="/seller/93f0757b-0970-47c1-b07f-d4fec8998f65">
                          <img
                            alt="avatar icon"
                            width="40"
                            height="40"
                            className="block aspect-square size-7 shrink-0 rounded-full object-cover md:size-9"
                            src="/assets/demo-user.png"
                          />
                        </Link>
                      </div>
                    </div>
                    <span style={{ transform: "none" }}>
                      <I_c29eeea className="text-xs text-foreground md:text-sm" />
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex w-full items-center justify-between gap-2 lg:hidden">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Open menu"
                    aria-haspopup="dialog"
                    aria-expanded="false"
                  >
                    <I_7e738bb className="svg-inline--fa fa-bars size-[18px] text-foreground" />
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-4 lg:gap-6">
                    <button
                      type="button"
                      aria-label="Support"
                      className="relative lg:hidden"
                    >
                      <I_49c6c98 className="size-5 text-foreground" />
                    </button>
                    <div className="relative cursor-pointer">
                      <I_38e1d1c className="size-5 text-foreground lg:size-6" />
                    </div>
                    <div className="relative cursor-pointer">
                      <I_f23291c className="size-5 text-foreground lg:size-6" />
                    </div>
                  </div>
                  <div className="md:hidden">
                    <div className="relative">
                      <Link to="/seller/93f0757b-0970-47c1-b07f-d4fec8998f65">
                        <img
                          alt="avatar icon"
                          width="40"
                          height="40"
                          className="block aspect-square size-7 shrink-0 rounded-full object-cover md:size-9"
                          src="/assets/demo-user.png"
                        />
                      </Link>
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <div className="flex cursor-pointer items-center md:gap-2">
                      <div className="">
                        <div className="relative">
                          <Link to="/seller/93f0757b-0970-47c1-b07f-d4fec8998f65">
                            <img
                              alt="avatar icon"
                              width="40"
                              height="40"
                              className="block aspect-square size-7 shrink-0 rounded-full object-cover md:size-9"
                              src="/assets/demo-user.png"
                            />
                          </Link>
                        </div>
                      </div>
                      <span style={{ transform: "none" }}>
                        <I_c29eeea className="text-xs text-foreground md:text-sm" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </header>
        </div>
        <main className="min-h-screen bg-background pt-14 lg:bg-secondary lg:pt-16">
          <div className="relative -mt-20 flex h-[80vh] lg:h-[120dvh] xl:h-[110dvh]">
            <img
              className="w-1/2"
              src="/assets/seller/shadowLeftBanner.png"
              alt=""
            />
            <img className="w-1/2" src="/assets/home/shadowRight.png" alt="" />
            <div className="absolute top-0 left-0 h-full w-full pt-20">
              <div className="aos-init aos-animate container mx-auto flex h-full w-full items-center justify-center px-4">
                <div className="text-center lg:mb-20">
                  <h2 className="max-w-80 pb-2 text-4xl font-bold lg:max-w-full lg:pb-0 lg:text-5xl lg:leading-relaxed 2xl:text-[54px]">
                    Join our Community of Merchants
                  </h2>
                  <p className="pb-6 text-lg leading-7 lg:pb-10 lg:text-xl lg:leading-[1.75rem]">
                    Turn your accounts into opportunities
                  </p>
                  <Link to="/auth/sign-up">
                    <button className="appBtn">Become a Merchant</button>
                  </Link>
                </div>
              </div>
            </div>
            <img
              className="absolute top-1/4 left-8 w-[88px] lg:w-[180px]"
              src="/assets/seller/banner1.png"
              alt=""
            />
            <img
              className="absolute top-[18%] right-8 w-[88px] lg:w-[180px]"
              src="/assets/seller/banner2.png"
              alt=""
            />
            <img
              className="absolute bottom-[5%] left-[5%] w-[100px] lg:left-[15%] lg:w-[220px]"
              src="/assets/seller/banner3.png"
              alt=""
            />
            <img
              className="absolute right-[3%] bottom-[3%] w-[100px] lg:right-[10%] lg:w-[220px]"
              src="/assets/seller/banner4.png"
              alt=""
            />
            <img
              className="absolute top-[10%] right-[18%] w-[43px] lg:top-[50%] lg:w-[78px]"
              src="/assets/seller/banner5.png"
              alt=""
            />
            <img
              className="top-[57%] left-[7%] hidden w-[40px] lg:absolute lg:w-[76px]"
              src="/assets/seller/banner6.png"
              alt=""
            />
            <img
              className="absolute bottom-[15%] left-[35%] w-[40px] lg:w-[76px]"
              src="/assets/seller/banner7.png"
              alt=""
            />
            <img
              className="absolute right-[32%] bottom-[3%] w-[40px] lg:right-[28%] lg:bottom-[7%] lg:w-[76px]"
              src="/assets/seller/banner8.png"
              alt=""
            />
            <img
              className="absolute top-[14%] left-[20%] w-[40px] lg:top-[20%] lg:w-[76px]"
              src="/assets/seller/banner9.png"
              alt=""
            />
            <img
              className="absolute top-[56%] left-[15%] w-[20px] lg:w-[36px]"
              src="/assets/seller/star1.png"
              alt=""
            />
            <img
              className="absolute top-[15%] right-8 w-[20px] lg:w-[36px]"
              src="/assets/seller/star1.png"
              alt=""
            />
            <img
              className="absolute bottom-[2%] left-[26%] w-[14px] lg:w-[26px]"
              src="/assets/seller/star2.png"
              alt=""
            />
            <img
              className="absolute right-[17%] bottom-[45%] w-[14px] lg:right-[27%] lg:bottom-[38%] lg:w-[26px]"
              src="/assets/seller/star2.png"
              alt=""
            />
          </div>
          <div className="bg-darkBg">
            <div className="relative container px-10 py-32 lg:px-20 lg:py-20">
              <img
                className="w-full lg:w-[90%]"
                src="/assets/seller/bg.png"
                alt=""
              />
              <div className="aos-init absolute top-0 left-0 flex h-full w-full items-center justify-center px-4">
                <h3 className="mx-auto text-center text-lg leading-7 font-medium text-white lg:max-w-3xl lg:text-3xl lg:leading-10 2xl:text-4xl 2xl:leading-[2.5rem]">
                  Welcome to GoFlexa, where sellers like you find a thriving
                  platform to connect with buyers. Whether you're an individual
                  seller or a small business owner, our P2P marketplace empowers
                  you to showcase your accounts to a diverse and engaged
                  audience.
                </h3>
              </div>
            </div>
          </div>
          <div className="container px-4 py-20 text-foreground">
            <div className="aos-init pb-16 text-center">
              <h4 className="pb-4 font-medium text-primary">Features</h4>
              <h2 className="headline">Unlock Your Selling Potential</h2>
            </div>
            <div className="aos-init grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="myShadow w-full rounded-sm">
                <div className="px-4 pt-9 pb-9 lg:px-8">
                  <h3 className="pb-3 text-2xl font-bold">
                    Reach a Global Audience
                  </h3>
                  <p className="leading-7">
                    Expand your reach beyond local markets and connect with
                    buyers worldwide.
                  </p>
                </div>
                <div className="flex justify-end">
                  <img
                    className="w-[220px] lg:w-[311px]"
                    src="/assets/seller/globe.png"
                    alt="Reach a Global Audience"
                  />
                </div>
              </div>
              <div className="myShadow w-full rounded-sm">
                <div className="px-4 pt-9 pb-9 lg:px-8">
                  <h3 className="pb-3 text-2xl font-bold">
                    Easy Listing Proces
                  </h3>
                  <p className="leading-7">
                    Quickly upload product details, images, and set your
                    preferred pricing. Simple and user-friendly interface for
                    effortless product listing.
                  </p>
                </div>
                <div className="flex justify-end">
                  <img
                    className="mt-auto w-[220px] lg:w-[311px]"
                    src="/assets/seller/social.png"
                    alt="Easy Listing Proces"
                  />
                </div>
              </div>
              <div className="myShadow w-full rounded-sm">
                <div className="px-4 pt-9 pb-9 lg:px-8">
                  <h3 className="pb-3 text-2xl font-bold">
                    Secure Transactions
                  </h3>
                  <p className="leading-7">
                    Built-in secure payment system to ensure smooth and safe
                    transactions. Gain trust from buyers with our reliable
                    payment processing.
                  </p>
                </div>
                <div className="flex justify-end">
                  <img
                    className="w-[220px] lg:w-[311px]"
                    src="/assets/home/lock.png"
                    alt="Secure Transactions"
                  />
                </div>
              </div>
              <div className="myShadow w-full rounded-sm">
                <div className="px-4 pt-9 pb-9 lg:px-8">
                  <h3 className="pb-3 text-2xl font-bold">
                    Real-time Analytics
                  </h3>
                  <p className="leading-7">
                    Understand customer behavior and tailor your strategy for
                    better results. Access detailed insights into your sales
                    performance.
                  </p>
                </div>
                <div className="flex justify-end">
                  <img
                    className="w-[220px] lg:w-[311px]"
                    src="/assets/seller/graph.png"
                    alt="Real-time Analytics"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="bg-darkBg text-white">
            <div className="aos-init container px-4 py-16 lg:py-20">
              <h2 className="headline pb-14 text-center">How it works</h2>
              <div className="grid grid-cols-1 gap-x-14 gap-y-12 lg:grid-cols-2">
                <div className="flex gap-4 text-white lg:gap-6">
                  <div className="text-2xl font-medium lg:text-4xl lg:font-bold">
                    1
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-lg font-medium lg:text-2xl lg:font-bold">
                      Sign up for Free
                    </h2>
                    <p className="leading-7 font-light lg:font-normal">
                      Joining GoFlexa is quick, and easy. Fill out a simple
                      registration form to create your seller account.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 text-white lg:gap-6">
                  <div className="text-2xl font-medium lg:text-4xl lg:font-bold">
                    2
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-lg font-medium lg:text-2xl lg:font-bold">
                      List Your Products
                    </h2>
                    <p className="leading-7 font-light lg:font-normal">
                      Provide clear product descriptions and links. Use our
                      intuitive product listing tools to showcase your goods.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 text-white lg:gap-6">
                  <div className="text-2xl font-medium lg:text-4xl lg:font-bold">
                    3
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-lg font-medium lg:text-2xl lg:font-bold">
                      Connect with Buyers
                    </h2>
                    <p className="leading-7 font-light lg:font-normal">
                      Engage with potential buyers through our messaging system.
                      Answer inquiries promptly and build customer
                      relationships.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 text-white lg:gap-6">
                  <div className="text-2xl font-medium lg:text-4xl lg:font-bold">
                    4
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-lg font-medium lg:text-2xl lg:font-bold">
                      Complete Transactions
                    </h2>
                    <p className="leading-7 font-light lg:font-normal">
                      Our secure payment system ensures hassle-free
                      transactions. Receive payments directly to your wallet.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-destructive/5">
            <div className="aos-init container px-4 py-16 lg:py-20">
              <div className="pb-6 lg:pb-20">
                <h2 className="headline pb-1 text-foreground">
                  What sellers have to say
                </h2>
                <p className="leading-7 text-muted-foreground">
                  Hear from some of our amazing sellers using our platform.
                </p>
              </div>
              <div className="flex flex-col-reverse gap-4 lg:flex-row">
                <div className="max-w-[99%] lg:max-w-[87%]">
                  <div className="swiper swiper-initialized swiper-horizontal swiper-backface-hidden">
                    <div className="swiper-wrapper">
                      <div className="swiper-slide h-full">
                        <div className="flex flex-col-reverse gap-16 lg:flex-row">
                          <img
                            className="mx-auto h-[336px] w-[316px] rounded-3xl border-2 border-black object-cover"
                            src="/assets/seller/person1.png"
                            alt="Tariq Abubakar"
                          />
                          <div className="flex max-w-3xl flex-col justify-between">
                            <h2 className="text-base leading-10 font-medium lg:text-lg lg:leading-[1.75rem] 2xl:text-xl 2xl:leading-[1.75rem]">
                              “GoFlexa has been a game-changer for me. As a
                              seller, I’ve been able to easily list my social
                              media and email accounts, reaching a wide audience
                              of interested buyers. The platform’s interface is
                              intuitive, and I’ve had great success selling my
                              accounts here.“
                            </h2>
                            <div className="mt-6 lg:mt-auto">
                              <h2 className="font-bold">Tariq Abubakar</h2>
                              <p className="text-muted-foreground"></p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="swiper-slide h-full">
                        <div className="flex flex-col-reverse gap-16 lg:flex-row">
                          <img
                            className="mx-auto h-[336px] w-[316px] rounded-3xl border-2 border-black object-cover"
                            src="/assets/seller/person2.png"
                            alt="Nala Mbeki"
                          />
                          <div className="flex max-w-3xl flex-col justify-between">
                            <h2 className="text-base leading-10 font-medium lg:text-lg lg:leading-[1.75rem] 2xl:text-xl 2xl:leading-[1.75rem]">
                              “GoFlexa provides a fantastic platform for
                              selling VPN accounts. I’ve been able to connect
                              with buyers who are looking for reliable VPN
                              services, and the process of listing my accounts
                              and managing sales has been effortless.Highly
                              recommended for anyone looking to monetize their
                              VPN subscriptions.“
                            </h2>
                            <div className="mt-6 lg:mt-auto">
                              <h2 className="font-bold">Nala Mbeki</h2>
                              <p className="text-muted-foreground"></p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="swiper-slide h-full">
                        <div className="flex flex-col-reverse gap-16 lg:flex-row">
                          <img
                            className="mx-auto h-[336px] w-[316px] rounded-3xl border-2 border-black object-cover"
                            src="/assets/seller/person3.png"
                            alt="Obi Eze"
                          />
                          <div className="flex max-w-3xl flex-col justify-between">
                            <h2 className="text-base leading-10 font-medium lg:text-lg lg:leading-[1.75rem] 2xl:text-xl 2xl:leading-[1.75rem]">
                              “GoFlexa has exceeded my expectations as a
                              platform for selling various types of
                              accounts.Whether it’s social media, emails, or
                              VPNs, I’ve been able to showcase my offerings to a
                              targeted audience of buyers.The support team is
                              also responsive and helpful, making my experience
                              as a seller enjoyable.“
                            </h2>
                            <div className="mt-6 lg:mt-auto">
                              <h2 className="font-bold">Obi Eze</h2>
                              <p className="text-muted-foreground"></p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-end justify-end gap-6 lg:mb-10 lg:justify-center">
                  <button className="swiper-testimonial-prev dropShadow h-11 w-11 cursor-pointer rounded-full bg-background">
                    <I_ddde54b className="svg-inline--fa fa-arrow-left text-muted-foreground" />
                  </button>
                  <button className="swiper-testimonial-next dropShadow h-11 w-11 cursor-pointer rounded-full bg-background">
                    <I_bc93dab className="svg-inline--fa fa-arrow-right text-muted-foreground" />
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="container px-4 py-16">
            <div className="bgGradient aos-init relative rounded-xl lg:rounded-3xl">
              <img
                className="h-[420px] w-full rounded-3xl lg:h-full"
                src="/assets/home/bg.png"
                alt=""
              />
              <div className="absolute top-0 left-0 flex h-full w-full flex-col items-center justify-center rounded-3xl px-4 text-center">
                <h2 className="headline pb-4 text-left lg:text-center">
                  Ready to Grow Your Business?
                </h2>
                <p className="max-w-2xl pb-8 leading-7">
                  Join GoFlexa today and experience the benefits of a vibrant
                  P2P selling community. Sign up now to start your journey
                  towards increased visibility, sales, and success.
                </p>
                <Link to="/auth/sign-up">
                  <button className="appBtn">Sign up now</button>
                </Link>
              </div>
            </div>
          </div>
        </main>
        <div className="fixed bottom-0 left-0 z-40 w-full md:hidden">
          <div className="flex items-center justify-between bg-background px-6 py-4 shadow-[0px_-2px_80.7px_0px_rgba(200,209,212,0.25)]">
            <Link
              className="flex flex-col items-center gap-1 font-medium text-muted-foreground"
              to="/home"
            >
              <I_be21583 className="h-5 w-5" />
              <span className="text-xs">Home</span>
            </Link>
            <Link
              className="flex flex-col items-center gap-1 font-medium text-muted-foreground"
              to="/marketplace"
            >
              <I_fbbfe08 className="h-5 w-5" />
              <span className="text-xs">Market</span>
            </Link>
            <Link
              className="flex flex-col items-center gap-1 font-medium text-muted-foreground"
              to="/my-purchase"
            >
              <I_c5c5e02 className="h-5 w-5" />
              <span className="text-xs">My Purchase</span>
            </Link>
            <Link
              className="flex flex-col items-center gap-1 font-medium text-muted-foreground"
              to="/account/wallet"
            >
              <I_cf0579d className="h-5 w-5" />
              <span className="text-xs">Wallet</span>
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}
