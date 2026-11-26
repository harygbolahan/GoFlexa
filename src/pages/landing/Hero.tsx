import { Link } from "react-router-dom"
import { ArrowRight, Check, MessageSquareText, Smartphone, TrendingUp, Wallet } from "lucide-react"
import { useBrand } from "@/lib/api/config"

const POINTS = ["Pay from one wallet", "Instant delivery", "Automatic refunds"]

/** Static illustration of the dashboard; nothing here is live data. */
function DashboardPreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-6 -z-10 rounded-[40px] bg-PortlandOrange/15 blur-3xl" />
      <div className="rounded-3xl bg-PortlandOrange p-5 text-white shadow-2xl shadow-PortlandOrange/30">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-white/80">Wallet balance</p>
            <p className="mt-1 font-clash text-4xl font-semibold">$120.00</p>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-2 text-xs font-semibold">
            <Wallet className="size-3.5" /> Fund wallet
          </span>
        </div>
      </div>
      <div className="-mt-3 space-y-3 rounded-3xl bg-white p-4 pt-7 shadow-xl dark:bg-RangoonGreen">
        {[
          { icon: MessageSquareText, title: "SMS number", sub: "Code received", tone: "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10" },
          { icon: TrendingUp, title: "Boost order", sub: "In progress", tone: "text-PortlandOrange bg-Linen dark:bg-PortlandOrange/10" },
          { icon: Smartphone, title: "Data top-up", sub: "Delivered", tone: "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10" },
        ].map((row) => (
          <div key={row.title} className="flex items-center gap-3 rounded-2xl border border-black/5 p-3 dark:border-white/10">
            <span className={`flex size-10 items-center justify-center rounded-xl ${row.tone}`}>
              <row.icon className="size-5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-bold">{row.title}</p>
              <p className="text-xs text-StormDust dark:text-white/60">{row.sub}</p>
            </div>
            <Check className="size-4 text-emerald-600" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function Hero({ onOpenApp }: { onOpenApp: () => void }) {
  const brand = useBrand()
  return (
    <section className="relative overflow-hidden bg-Linen pt-32 pb-16 sm:pt-36 lg:pt-44 lg:pb-24 dark:bg-Zeus">
      <div className="pointer-events-none absolute -top-32 -left-24 size-96 rounded-full bg-PortlandOrange/10 blur-3xl" />
      <div className="relative container mx-auto grid grid-cols-1 items-center gap-14 px-4 lg:grid-cols-2 lg:px-6">
        <div className="text-center lg:text-left">
          <span className="mx-auto inline-flex rounded-full border border-PortlandOrange/30 bg-white px-4 py-1.5 text-sm font-medium text-PortlandOrange lg:mx-0 dark:bg-white/5">
            Social accounts · Numbers · Boosting · Data &amp; airtime
          </span>
          <h1 className="mt-6 font-clash text-[42px] leading-[1.1] font-semibold tracking-tight sm:text-5xl lg:text-[64px]">
            One wallet for the digital services you use every day
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 font-medium text-StormDust lg:mx-0 lg:text-lg dark:text-white/80">
            Buy verified social media accounts, get verification numbers, grow your socials, and top up data and airtime. Fund your {brand.name}{" "}
            wallet once, pay for everything from it, and get refunded automatically when an order can't be delivered.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link
              to="/auth/sign-up"
              className="inline-flex h-13 items-center gap-2 rounded-full bg-PortlandOrange px-7 text-base font-semibold text-white transition hover:bg-PortlandOrange/90"
            >
              Create free account <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={onOpenApp}
              className="inline-flex h-13 items-center gap-2 rounded-full border border-RangoonGreen/15 bg-white px-7 text-base font-semibold text-RangoonGreen transition hover:bg-white/80 dark:border-white/15 dark:bg-RangoonGreen dark:text-white"
            >
              <Smartphone className="size-4" /> Get the app
            </button>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium lg:justify-start">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-PortlandOrange text-white">
                  <Check className="size-3" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <DashboardPreview />
      </div>
    </section>
  )
}
