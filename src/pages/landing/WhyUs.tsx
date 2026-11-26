import { Link } from "react-router-dom"
import { BadgePercent, LifeBuoy, RefreshCcw, ShieldCheck, Wallet, Zap } from "lucide-react"

const REASONS = [
  {
    Icon: Wallet,
    title: "One wallet",
    text: "Fund once and pay for accounts, numbers, boosts and top-ups from the same balance.",
  },
  {
    Icon: RefreshCcw,
    title: "Automatic refunds",
    text: "If a number gets no code or an order is cancelled, the money returns to your wallet without you asking.",
  },
  {
    Icon: Zap,
    title: "Fast delivery",
    text: "Orders are placed the moment you pay, with live status on every order.",
  },
  {
    Icon: BadgePercent,
    title: "Discounts as you spend",
    text: "Reach higher spend levels and unlock a lower price on everything you buy.",
  },
  {
    Icon: ShieldCheck,
    title: "Secure account",
    text: "Email verification and optional two-factor sign-in keep your balance protected.",
  },
  {
    Icon: LifeBuoy,
    title: "Real support",
    text: "Open a ticket from your dashboard and follow the reply in the same thread.",
  },
]

export function WhyUs() {
  return (
    <section id="why-us" className="scroll-mt-24 bg-white dark:bg-RangoonGreen">
      <div className="container mx-auto grid grid-cols-1 gap-12 px-4 py-16 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:px-6 lg:py-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-sm font-bold tracking-widest text-PortlandOrange uppercase">Why us</p>
          <h2 className="mt-3 font-clash text-3xl font-semibold lg:text-5xl">Built so you never have to chase an order</h2>
          <p className="mt-5 text-base leading-7 text-StormDust lg:text-lg dark:text-white/70">
            Every service runs through the same simple flow: pay from your wallet, follow the order, and get paid back
            if it fails. Our refund rules are written out plainly so you always know where you stand.
          </p>
          <Link to="/refund-policy" className="mt-6 inline-block font-semibold text-PortlandOrange hover:underline">
            Read the refund policy →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {REASONS.map((r) => (
            <div key={r.title} className="rounded-3xl border border-black/5 bg-Linen/60 p-6 dark:border-white/10 dark:bg-Zeus">
              <span className="flex size-11 items-center justify-center rounded-xl bg-PortlandOrange/15 text-PortlandOrange">
                <r.Icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold">{r.title}</h3>
              <p className="mt-2 text-sm leading-6 text-StormDust dark:text-white/70">{r.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
