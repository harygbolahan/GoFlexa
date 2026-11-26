import { Link } from "react-router-dom"
import { Smartphone } from "lucide-react"
import { BrandLogo } from "@/components/BrandLogo"
import { devApiEnabled, useBrand, usePublicConfig } from "@/lib/api/config"

const COLUMN = "space-y-3 text-base"
const LINK = "transition hover:text-PortlandOrange"

export function LandingFooter({ onOpenApp }: { onOpenApp: () => void }) {
  const brand = useBrand()
  const config = usePublicConfig()

  const socials = [
    { label: "Instagram", href: brand.instagram, icon: "/assets/instagram.b18737fc.svg" },
    { label: "X", href: brand.x, icon: "/assets/x.66fda3d9.svg" },
    { label: "Telegram", href: brand.telegram, icon: "/assets/telegram.e752be8a.svg" },
    { label: "TikTok", href: brand.tiktok, icon: "/assets/tiktok.cf60ca59.svg" },
  ].filter((s) => s.href)

  return (
    <footer className="bg-Linen dark:bg-Zeus">
      <div className="container mx-auto space-y-10 px-4 py-14 lg:px-6">
        <div className="grid gap-10 font-medium md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          <div className="space-y-5">
            <Link to="/" aria-label="Home" className="inline-block">
              <BrandLogo className="h-8 lg:h-10" />
            </Link>
            <p className="max-w-sm text-base text-StormDust dark:text-white/70">
              {brand.footerText ??
                `${brand.name} lets you buy verified social media accounts, verification numbers, social media boosts, and data and airtime from one wallet, with automatic refunds when an order can't be delivered.`}
            </p>
            {socials.length > 0 && (
              <div className="flex items-center gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href!}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="flex size-9 items-center justify-center rounded-full bg-PortlandOrange"
                  >
                    <img alt="" width="16" height="16" src={s.icon} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className={COLUMN}>
            <h2 className="text-lg font-bold">Product</h2>
            <ul className="space-y-2.5">
              <li><a className={LINK} href="/#features">Services</a></li>
              <li><a className={LINK} href="/#how-it-works">How it works</a></li>
              <li><a className={LINK} href="/#why-us">Why us</a></li>
              {devApiEnabled(config) && (
                <li><Link className={LINK} to="/developers">Developer API</Link></li>
              )}
            </ul>
          </div>

          <div className={COLUMN}>
            <h2 className="text-lg font-bold">Legal</h2>
            <ul className="space-y-2.5">
              <li><Link className={LINK} to="/terms-and-condition">Terms &amp; Conditions</Link></li>
              <li><Link className={LINK} to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link className={LINK} to="/refund-policy">Refund Policy</Link></li>
            </ul>
          </div>

          <div className={COLUMN}>
            <h2 className="text-lg font-bold">Contact</h2>
            <ul className="space-y-2.5">
              {brand.email && (
                <li><a className={LINK} href={`mailto:${brand.email}`}>{brand.email}</a></li>
              )}
              {brand.telegram && (
                <li>
                  <a className={LINK} href={brand.telegram} target="_blank" rel="noreferrer">
                    Telegram{brand.telegramHandle ? `: ${brand.telegramHandle}` : ""}
                  </a>
                </li>
              )}
              {brand.whatsapp && (
                <li><a className={LINK} href={brand.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a></li>
              )}
              {!brand.email && !brand.telegram && !brand.whatsapp && (
                <li><Link className={LINK} to="/auth/sign-in">Sign in to open a support ticket</Link></li>
              )}
            </ul>
          </div>

          <div className={COLUMN}>
            <h2 className="text-lg font-bold">Get the app</h2>
            <button
              type="button"
              onClick={onOpenApp}
              className="flex w-fit items-center gap-2 rounded-full bg-PortlandOrange px-6 py-3 text-base font-semibold text-white"
            >
              <Smartphone className="size-5" /> Install app
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-5 text-sm dark:border-white/10">
          <p>© {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
          <p className="flex gap-4">
            <Link className={LINK} to="/terms-and-condition">Terms</Link>
            <Link className={LINK} to="/privacy-policy">Privacy</Link>
            <Link className={LINK} to="/refund-policy">Refunds</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
