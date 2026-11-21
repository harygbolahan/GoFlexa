import { Link } from "react-router-dom"
import { I_49ace69, I_cdf9d4e } from "@/components/icons/gen"

export function LandingFooter({ onOpenApp }: { onOpenApp: () => void }) {
  return (
    <>
      <footer className="bg-Linen dark:bg-Zeus">
        <section className="in-view container mx-auto space-y-11 px-4 py-12.5 lg:px-6 lg:py-15.25">
          <div className="flex flex-col justify-between gap-7 font-medium lg:flex-row">
            <div className="w-full space-y-8 lg:max-w-98">
              <div className="space-y-4">
                <Link
                  className="flex items-center gap-0.5"
                  id="mobile-logo"
                  to="/"
                >
                  <img
                    alt="GoFlexa logo"
                    width="36"
                    height="36"
                    className="size-[26.35px] lg:size-9"
                    src="/assets/goflexa-logo.svg"
                  />
                  <span className="text-sm font-bold lg:text-[1.23125rem]">
                    GoFlexa
                  </span>
                </Link>
                <p className="text-lg">
                  GoFlexa is a global marketplace for digital products and
                  services. Browse virtual numbers, VPN services, subscriptions,
                  gift cards, software tools, and other digital solutions from
                  verified merchants. Trade securely with escrow protection,
                  fast delivery, and dedicated customer support.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex size-[34.74px] items-center justify-center rounded-full bg-PortlandOrange">
                  <a target="_blank" href="https://instagram.com/goflexa">
                    <img
                      alt="Instagram"
                      width="15"
                      height="15"
                      src="/assets/instagram.b18737fc.svg"
                    />
                  </a>
                </div>
                <a
                  target="_blank"
                  className="flex size-[34.74px] items-center justify-center rounded-full bg-PortlandOrange"
                  href="http://x.com/goflexa"
                >
                  <img
                    alt="X/Twitter"
                    width="15"
                    height="15"
                    src="/assets/x.66fda3d9.svg"
                  />
                </a>
                <a
                  target="_blank"
                  className="flex size-[34.74px] items-center justify-center rounded-full bg-PortlandOrange"
                  href="http://t.me/goflexa"
                >
                  <img
                    alt="Telegram"
                    width="20"
                    height="20"
                    src="/assets/telegram.e752be8a.svg"
                  />
                </a>
                <a
                  target="_blank"
                  className="flex size-[34.74px] items-center justify-center rounded-full bg-PortlandOrange"
                  href="https://tiktok.com/@goflexa"
                >
                  <img
                    alt="TikTok"
                    width="16"
                    height="16"
                    src="/assets/tiktok.cf60ca59.svg"
                  />
                </a>
              </div>
            </div>
            <div className="space-y-3.75 text-base">
              <h2 className="text-xl font-bold">Quick Links</h2>
              <ul className="space-y-2 text-base">
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <a href="/#features">Features</a>
                </li>
                <li>
                  <a href="/#how-it-works">How it Works</a>
                </li>
                <li>
                  <a href="/#why-us">Why Us</a>
                </li>
                <li>
                  <Link to="/become-a-merchant">Become a Merchant</Link>
                </li>
              </ul>
            </div>
            <div className="space-y-3.75 text-base">
              <h2 className="text-xl font-bold">Contact Us</h2>
              <ul className="space-y-2">
                <li>
                  <a target="_blank" href="mailto:help@goflexa.co">
                    help@goflexa.co
                  </a>
                </li>
                <li>
                  <a target="_blank" href="https://t.me/goflexa">
                    Telegram: @goflexa
                  </a>
                </li>
              </ul>
            </div>
            <div className="space-y-3.75 text-base">
              <h2 className="text-xl font-bold">Get App </h2>
              <button
                className="mx-0 flex w-fit items-center gap-2 rounded-[293px] bg-PortlandOrange px-6 py-3 text-base font-medium text-white"
                type="button"
                onClick={onOpenApp}
                aria-haspopup="dialog"
                aria-expanded="false"
                aria-controls="radix-_R_kf5tjb_"
              >
                <I_49ace69 className="lucide lucide-smartphone size-5" />
                Download App
              </button>
              <a
                target="_blank"
                className="mx-0 flex w-fit items-center gap-2 rounded-[293px] bg-PortlandOrange px-6 py-3 text-base font-medium text-white"
                href="https://t.me/goflexa"
              >
                <I_cdf9d4e className="lucide lucide-send size-5" />
                Join Groupchat
              </a>
            </div>
          </div>
          <div className="flex flex-wrap justify-between border-t border-GreyGoose pt-4.25">
            <p className="text-sm">
              Copyright © 2025 GoFlexa. All rights reserved !
            </p>
            <Link className="text-base font-medium" to="/privacy-policy">
              Privacy Policy
            </Link>
          </div>
        </section>
      </footer>
    </>
  )
}
