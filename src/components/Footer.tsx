import { Smartphone, Send } from "lucide-react"

interface FooterProps {
  onOpenMobileAppModal: () => void
}

export function Footer({ onOpenMobileAppModal }: FooterProps) {
  return (
    <footer className="border-t border-gray-200/80 bg-Porcelain pt-16 pb-12 transition-colors duration-200 dark:border-white/10 dark:bg-Zeus">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Main Footer Columns */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
          {/* Brand Info & Mission (Spans 2 columns on lg) */}
          <div className="space-y-6 lg:col-span-2">
            <a className="flex items-center gap-0.5" href="/">
              <img
                alt="GoFlexa logo"
                className="size-7 lg:size-8"
                src="/assets/goflexa-logo.svg"
              />
              <span className="font-clash text-lg font-bold text-RangoonGreen dark:text-white lg:text-xl">
                GoFlexa
              </span>
            </a>

            <p className="max-w-md text-sm leading-relaxed text-StormDust dark:text-gray-300">
              GoFlexa is a global marketplace for digital products and services. Browse virtual numbers, VPN services, subscriptions, gift cards, software tools, and other digital solutions from verified merchants. Trade securely with escrow protection, fast delivery, and dedicated customer support.
            </p>

            {/* Social Media Links */}
            <div className="flex items-center gap-3">
              <a
                href="https://instagram.com/goflexa"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-full bg-PortlandOrange text-white transition hover:scale-110 active:scale-95"
                aria-label="Instagram"
              >
                <img
                  src="/assets/instagram.b18737fc.svg"
                  alt="Instagram"
                  className="size-4 invert brightness-0"
                />
              </a>

              <a
                href="https://x.com/goflexa"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-full bg-PortlandOrange text-white transition hover:scale-110 active:scale-95"
                aria-label="X (Twitter)"
              >
                <img
                  src="/assets/x.66fda3d9.svg"
                  alt="X"
                  className="size-3.5 invert brightness-0"
                />
              </a>

              <a
                href="https://t.me/goflexa"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-full bg-PortlandOrange text-white transition hover:scale-110 active:scale-95"
                aria-label="Telegram"
              >
                <img
                  src="/assets/telegram.e752be8a.svg"
                  alt="Telegram"
                  className="size-4 invert brightness-0"
                />
              </a>

              <a
                href="https://tiktok.com/@goflexa"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-full bg-PortlandOrange text-white transition hover:scale-110 active:scale-95"
                aria-label="TikTok"
              >
                <img
                  src="/assets/tiktok.cf60ca59.svg"
                  alt="TikTok"
                  className="size-4 invert brightness-0"
                />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-4 text-base">
            <h3 className="font-clash text-lg font-bold text-RangoonGreen dark:text-white">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-StormDust dark:text-gray-300">
              <li>
                <a href="/" className="transition hover:text-PortlandOrange">
                  Home
                </a>
              </li>
              <li>
                <a href="#features" className="transition hover:text-PortlandOrange">
                  Features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="transition hover:text-PortlandOrange">
                  How it Works
                </a>
              </li>
              <li>
                <a href="#why-us" className="transition hover:text-PortlandOrange">
                  Why Us
                </a>
              </li>
              <li>
                <a href="/become-a-merchant" className="transition hover:text-PortlandOrange">
                  Become a Merchant
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Us */}
          <div className="space-y-4 text-base">
            <h3 className="font-clash text-lg font-bold text-RangoonGreen dark:text-white">
              Contact Us
            </h3>
            <ul className="space-y-2.5 text-sm text-StormDust dark:text-gray-300">
              <li>
                <a
                  href="mailto:help@goflexa.co"
                  className="transition hover:text-PortlandOrange"
                >
                  help@goflexa.co
                </a>
              </li>
              <li>
                <a
                  href="https://t.me/goflexa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-PortlandOrange"
                >
                  Telegram: @goflexa
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Get App */}
          <div className="space-y-4 text-base">
            <h3 className="font-clash text-lg font-bold text-RangoonGreen dark:text-white">
              Get App
            </h3>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={onOpenMobileAppModal}
                className="flex w-fit items-center gap-2 rounded-[293px] bg-PortlandOrange px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-PortlandOrange/90 active:scale-95"
              >
                <Smartphone className="size-4.5" />
                <span>Download App</span>
              </button>

              <a
                href="https://t.me/goflexa"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-fit items-center gap-2 rounded-[293px] bg-PortlandOrange px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-PortlandOrange/90 active:scale-95"
              >
                <Send className="size-4" />
                <span>Join Groupchat</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-gray-200/80 pt-8 text-xs text-StormDust sm:flex-row dark:border-white/10 dark:text-gray-400">
          <p>Copyright © 2025 GoFlexa. All rights reserved !</p>
          <a
            href="/privacy-policy"
            className="transition hover:text-PortlandOrange"
          >
            Privacy Policy
          </a>
        </div>
      </div>
    </footer>
  )
}
