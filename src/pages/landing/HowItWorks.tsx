import { Wallet, MousePointerClick, PackageCheck } from "lucide-react"

const STEPS = [
  {
    Icon: Wallet,
    title: "Create an account and fund your wallet",
    text: "Sign up in a minute, then add money with any of the payment methods shown in the wallet. Your balance is ready for every service.",
  },
  {
    Icon: MousePointerClick,
    title: "Choose a service",
    text: "Pick a social media account, a number, a boost, or a data or airtime top-up. The price is shown up front and taken from your wallet when you confirm.",
  },
  {
    Icon: PackageCheck,
    title: "Get it delivered, or get your money back",
    text: "Most orders arrive instantly. When one can't be completed, the refund goes straight back to your wallet.",
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-Linen dark:bg-Zeus">
      <div className="container mx-auto px-4 py-16 lg:px-6 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold tracking-widest text-PortlandOrange uppercase">How it works</p>
          <h2 className="mt-3 font-clash text-3xl font-semibold lg:text-5xl">Up and running in three steps</h2>
        </div>
        <ol className="mt-12 grid gap-6 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-3xl bg-white p-7 dark:bg-Oil">
              <div className="flex items-center justify-between">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-PortlandOrange text-white">
                  <step.Icon className="size-7" />
                </span>
                <span className="font-clash text-5xl font-semibold text-PortlandOrange/25">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-bold">{step.title}</h3>
              <p className="mt-3 text-base leading-7 text-StormDust dark:text-white/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
