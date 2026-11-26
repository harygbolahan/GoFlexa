import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  I_034b401,
  I_0f2345a,
  I_423511c,
  I_8fec7fc,
  I_c5efb18,
  I_ecd2f32,
} from "@/components/icons/gen"
import { LogsIcon } from "@/components/app/navIcons"
import { PromoSlider, type PromoSlide } from "@/components/app/home/PromoSlider"
import { AddFundsModal } from "@/components/app/wallet/AddFundsModal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import {
  serviceState,
  telegramHandle,
  telegramLink,
  usePublicConfig,
  type PublicConfig,
  type SoonService,
} from "@/lib/api/config"
import { SOON_CONTENT } from "@/pages/app/soon/services"
import { AnnouncementPopup } from "@/components/app/AnnouncementPopup"
import { ordersApi, ORDER_STATUS_LABEL, VERTICAL_LABEL, type Order } from "@/lib/api/orders"
import { formatMoney } from "@/lib/api/wallet"
import { shortDate } from "@/mock/helpers"

type Feature = keyof NonNullable<PublicConfig["features"]>

const SERVICES: {
  to: string
  title: string
  text: string
  feature: Feature
  Icon: React.ComponentType<{ className?: string }>
}[] = [
  {
    to: "/logs",
    title: "Verified Social Media Accounts",
    text: "Ready-made verified social media accounts",
    feature: "logs",
    Icon: LogsIcon,
  },
  {
    to: "/sms-service",
    title: "SMS numbers",
    text: "Receive verification codes on a foreign number",
    feature: "numbers",
    Icon: I_034b401,
  },
  {
    to: "/boost",
    title: "Boost",
    text: "Followers, likes and views for your socials",
    feature: "boosting",
    Icon: I_c5efb18,
  },
  {
    to: "/sim",
    title: "Data",
    text: "Data bundles for Nigerian numbers",
    feature: "data",
    Icon: I_0f2345a,
  },
]

/** Services with a coming-soon switch, shown after the live ones. */
const SOON_TILES: SoonService[] = ["esim", "proxy", "giftcards"]
const SOON_PATH: Record<SoonService, string> = { esim: "/esim", proxy: "/proxy", giftcards: "/giftcards" }

const STATUS_COLOR: Record<Order["status"], string> = {
  pending: "text-warning",
  active: "text-warning",
  completed: "text-success",
  cancelled: "text-destructive",
  refunded: "text-info",
  failed: "text-destructive",
  needs_review: "text-warning",
}

function SectionTitle({ title, to }: { title: string; to?: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-semibold text-foreground sm:text-base">{title}</h2>
      {to && (
        <Link className="flex items-center gap-1 text-sm font-medium text-primary hover:underline" to={to}>
          View all
          <I_8fec7fc />
        </Link>
      )}
    </div>
  )
}

export function HomePage() {
  const { user, wallet } = useApp()
  const config = usePublicConfig()
  const [funds, setFunds] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [orders, setOrders] = useState<Order[] | null>(null)

  useEffect(() => {
    let live = true
    ordersApi.list({ perPage: 20 }).then(
      (page) => live && setOrders(page.data),
      () => live && setOrders([])
    )
    return () => {
      live = false
    }
  }, [])

  const firstName = user.full_name.split(" ")[0] || user.username
  // Until /config loads, show everything rather than flash an empty grid.
  const services = [
    ...SERVICES.filter((s) => config?.features?.[s.feature] !== false).map((s) => ({ ...s, soon: false })),
    ...SOON_TILES.flatMap((service) => {
      const state = serviceState(config, service)
      if (state === "off") return []
      const c = SOON_CONTENT[service]
      return [{ to: SOON_PATH[service], title: c.navLabel, text: c.tileText, Icon: c.Icon, soon: state === "soon" }]
    }),
  ]
  const waiting = (orders ?? []).filter((o) => o.vertical === "numbers" && (o.status === "active" || o.status === "pending"))
  const recent = (orders ?? []).slice(0, 5)

  const telegram = telegramLink(config?.brand?.support_telegram)
  const email = config?.brand?.support_email
  const brandName = config?.brand?.name ?? "GoFlexa"
  const notices: PromoSlide[] = telegram
    ? [
        {
          title: "Official support",
          description: `Our only official Telegram support account is ${telegramHandle(telegram)}. Anyone else claiming to represent ${brandName} is fake.`,
        },
      ]
    : []

  return (
    <div className="flex flex-col gap-6">
      <AnnouncementPopup />
      <div className="flex flex-col gap-1">
        <h1 className="text-xl leading-tight font-semibold text-foreground md:text-[28px] lg:text-3xl lg:leading-9">
          Welcome back{firstName ? `, ${firstName}` : ""} 👋
        </h1>
        <p className="text-xs text-muted-foreground md:text-sm">What would you like to do today?</p>
      </div>

      <div
        className="flex items-center justify-between gap-4 overflow-hidden rounded-[17px] p-4 md:px-6 md:py-5"
        style={{ backgroundImage: "linear-gradient(51.92deg, rgb(254, 99, 3) 50.625%, rgb(255, 178, 136) 136.22%)" }}
      >
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-satoshi text-xs text-balanceLabel">Wallet balance</p>
          <div className="flex items-center gap-1.5">
            <p className="font-satoshi text-2xl font-bold tracking-[-1px] whitespace-nowrap text-white md:text-[28px]">
              {!wallet ? <Spinner /> : hidden ? "••••" : formatMoney(wallet.balance)}
            </p>
            <button
              type="button"
              aria-label={hidden ? "Show balance" : "Hide balance"}
              onClick={() => setHidden((h) => !h)}
              className="text-white/80 hover:text-white"
            >
              <I_ecd2f32 className="size-3.5" />
            </button>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => setFunds(true)}
            className="flex items-center justify-center gap-1 rounded-full bg-white px-4 py-2 font-satoshi text-sm font-medium text-primary hover:bg-white/90"
          >
            <I_423511c className="size-4 rotate-90" />
            Deposit
          </button>
          <Link
            to="/account/wallet"
            className="flex items-center justify-center rounded-full border border-white/70 px-4 py-2 font-satoshi text-sm font-medium text-white hover:bg-white/10"
          >
            Wallet
          </Link>
        </div>
      </div>

      {waiting.length > 0 && (
        <Link
          to="/sms-service"
          className="flex items-center justify-between gap-3 rounded-xl border border-warning/40 bg-warning-surface px-4 py-3 text-sm text-foreground"
        >
          <span>
            <span className="font-semibold">
              {waiting.length} number{waiting.length > 1 ? "s" : ""}
            </span>{" "}
            waiting for an SMS
          </span>
          <span className="flex items-center gap-1 font-medium text-primary">
            Open
            <I_8fec7fc />
          </span>
        </Link>
      )}

      <div className="flex flex-col gap-3">
        <SectionTitle title="Services" />
        {services.length === 0 ? (
          <p className="rounded-xl border border-card-border p-6 text-center text-sm text-muted-foreground">
            No services are available right now. Please check back later.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {services.map(({ to, title, text, Icon, soon }) => (
              <Link
                key={to}
                to={to}
                className="relative flex flex-col items-center gap-2 rounded-2xl border border-card-border bg-background px-2 py-4 text-center shadow-[0px_4px_51.2px_0px_rgba(169,174,177,0.2)] transition-colors hover:border-primary/50 sm:items-start sm:p-4 sm:text-left"
              >
                {soon && (
                  <span className="absolute top-2 right-2 rounded-full bg-primary/10 px-1.5 py-0.5 font-satoshi text-[9px] leading-none font-bold tracking-wide text-primary uppercase sm:top-3 sm:right-3 sm:text-[10px]">
                    Soon
                  </span>
                )}
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent sm:size-11">
                  <Icon className="size-5 text-primary" />
                </span>
                <span className="font-satoshi text-xs font-semibold text-foreground sm:text-[15px]">{title}</span>
                <span className="hidden text-xs text-muted-foreground sm:block">{text}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <SectionTitle title="Recent orders" to="/my-purchase" />
        {orders === null ? (
          <div className="flex justify-center py-8 text-primary">
            <Spinner className="size-6" />
          </div>
        ) : recent.length === 0 ? (
          <p className="rounded-xl border border-card-border p-6 text-center text-sm text-muted-foreground">
            No orders yet. Pick a service above to get started.
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-card-border rounded-2xl border border-card-border bg-background">
            {recent.map((o) => (
              <div key={o.uuid} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="truncate text-sm font-medium text-foreground">{o.description ?? VERTICAL_LABEL[o.vertical]}</p>
                  <p className="text-xs text-muted-foreground">
                    {VERTICAL_LABEL[o.vertical] ?? o.vertical} · {shortDate(o.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-0.5">
                  <p className="text-sm font-semibold text-foreground">{formatMoney(o.total_price)}</p>
                  <p className={`text-xs font-medium ${STATUS_COLOR[o.status]}`}>{ORDER_STATUS_LABEL[o.status]}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {notices.length > 0 && <PromoSlider slides={notices} />}

      {(telegram || email) && (
        <div className="flex flex-col gap-2 rounded-2xl bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <p className="text-sm font-semibold text-foreground">Need help?</p>
            <p className="text-xs text-muted-foreground">Questions about an order or a deposit? Contact our support team.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {telegram && (
              <a
                href={telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-primary px-4 py-2 text-xs font-medium text-white hover:bg-primary/90"
              >
                Chat on Telegram
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="rounded-full border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-muted"
              >
                Email support
              </a>
            )}
          </div>
        </div>
      )}

      <AddFundsModal open={funds} onClose={() => setFunds(false)} />
    </div>
  )
}
