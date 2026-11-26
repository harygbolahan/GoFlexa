import type { ComponentType } from "react"
import { Link } from "react-router-dom"
import { Gift, Globe, KeyRound, MessageSquareText, Radio, Smartphone, TrendingUp } from "lucide-react"
import { serviceState, usePublicConfig, type PublicConfig, type ServiceState } from "@/lib/api/config"

interface Service {
  title: string
  text: string
  Icon: ComponentType<{ className?: string }>
  /** Admin switch in `features` (and a coming-soon switch for the last three). */
  key: keyof NonNullable<PublicConfig["features"]>
  soon?: "esim" | "proxy" | "giftcards"
}

const SERVICES: Service[] = [
  {
    title: "Verified Social Media Accounts",
    text: "Ready-made verified social media accounts, with credentials delivered to your orders as soon as you pay.",
    Icon: KeyRound,
    key: "logs",
  },
  {
    title: "SMS verification numbers",
    text: "Receive codes for apps and websites on numbers from many countries. If no code arrives, you're refunded automatically.",
    Icon: MessageSquareText,
    key: "numbers",
  },
  {
    title: "Social media boosting",
    text: "Followers, likes, views and more for the major platforms, with progress tracked from your dashboard.",
    Icon: TrendingUp,
    key: "boosting",
  },
  {
    title: "Data & airtime",
    text: "Top up mobile data and airtime for your own line or for friends and family, delivered in moments.",
    Icon: Smartphone,
    key: "data",
  },
  {
    title: "eSIM",
    text: "Travel data plans delivered as a QR code. Scan it and you're connected.",
    Icon: Globe,
    key: "esim",
    soon: "esim",
  },
  {
    title: "Proxies",
    text: "Residential, datacenter and mobile proxies in the country you choose.",
    Icon: Radio,
    key: "proxy",
    soon: "proxy",
  },
  {
    title: "Gift cards",
    text: "Digital gift cards for popular stores, games and streaming platforms.",
    Icon: Gift,
    key: "giftcards",
    soon: "giftcards",
  },
]

function stateOf(config: PublicConfig | null, s: Service): ServiceState {
  if (s.soon) return serviceState(config, s.soon)
  return config?.features?.[s.key] === false ? "off" : "live"
}

export function Features() {
  const config = usePublicConfig()
  const visible = SERVICES.map((s) => ({ s, state: stateOf(config, s) })).filter((x) => x.state !== "off")

  return (
    <section id="features" className="scroll-mt-24 bg-white dark:bg-RangoonGreen">
      <div className="container mx-auto px-4 py-16 lg:px-6 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold tracking-widest text-PortlandOrange uppercase">Services</p>
          <h2 className="mt-3 font-clash text-3xl font-semibold lg:text-5xl">Everything you need, in one place</h2>
          <p className="mt-4 text-base text-StormDust lg:text-lg dark:text-white/70">
            Browse live services, pay from your wallet, and track every order from the dashboard.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map(({ s, state }) => (
            <div
              key={s.title}
              className="group relative flex flex-col rounded-3xl border border-black/5 bg-Linen/60 p-6 transition hover:-translate-y-1 hover:border-PortlandOrange/40 dark:border-white/10 dark:bg-Zeus"
            >
              {state === "soon" && (
                <span className="absolute top-5 right-5 rounded-full bg-RangoonGreen px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-white/15">
                  Coming soon
                </span>
              )}
              <span className="flex size-12 items-center justify-center rounded-2xl bg-PortlandOrange text-white">
                <s.Icon className="size-6" />
              </span>
              <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-StormDust dark:text-white/70">{s.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/auth/sign-up" className="font-semibold text-PortlandOrange hover:underline">
            Create an account to see live prices →
          </Link>
        </div>
      </div>
    </section>
  )
}
