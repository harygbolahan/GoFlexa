import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowDown,
  BadgeCheck,
  CalendarClock,
  ChevronRight,
  Gift,
  Globe,
  LayoutGrid,
  MessageSquareText,
  Rocket,
  Smartphone,
  Wallet,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react"
import { Dialog } from "radix-ui"
import {
  I_034b401,
  I_0f2345a,
  I_8fec7fc,
  I_c5efb18,
  I_ecd2f32,
} from "@/components/icons/gen"
import { LogsIcon } from "@/components/app/navIcons"
import { BannerCarousel } from "@/components/app/home/BannerCarousel"
import { LevelProgress } from "@/components/app/home/LevelProgress"
import { AddFundsModal } from "@/components/app/wallet/AddFundsModal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import {
  rentalsEnabled,
  serviceState,
  usePublicConfig,
  type PublicConfig,
  type SoonService,
} from "@/lib/api/config"
import { SOON_CONTENT } from "@/pages/app/soon/services"
import { DashboardPopup } from "@/components/app/DashboardPopup"
import { kindOf } from "@/pages/app/sms/NumberOrderCard"
import { ordersApi, ORDER_STATUS_LABEL, VERTICAL_LABEL, type Order } from "@/lib/api/orders"
import { formatMoney } from "@/lib/api/wallet"
import { shortDate } from "@/mock/helpers"

type Feature = keyof NonNullable<PublicConfig["features"]>

const SERVICES: {
  to: string
  title: string
  short: string
  text: string
  feature: Feature
  Icon: React.ComponentType<{ className?: string }>
  /** A further condition on top of the feature switch. */
  when?: (c: PublicConfig | null) => boolean
}[] = [
  {
    to: "/logs",
    title: "Social Media Accounts",
    // Non-breaking space: "Social Media" stays on one line, "Accounts" goes below.
    short: "Social Media\nAccounts",
    text: "Ready-made verified social media accounts",
    feature: "logs",
    Icon: LogsIcon,
  },
  {
    to: "/sms-service",
    title: "SMS Numbers",
    short: "SMS Numbers",
    text: "Receive verification codes on a foreign number",
    feature: "numbers",
    Icon: I_034b401,
  },
  {
    to: "/rentals",
    title: "Number Rentals",
    short: "Number Rentals",
    text: "Keep a foreign number for days",
    feature: "numbers",
    Icon: CalendarClock,
    when: rentalsEnabled,
  },
  {
    to: "/boost",
    title: "Boost Socials",
    short: "Boost Socials",
    text: "Followers, likes and views for your socials",
    feature: "boosting",
    Icon: I_c5efb18,
  },
  {
    to: "/sim",
    title: "Data",
    short: "Data",
    text: "Data bundles for Nigerian numbers",
    feature: "data",
    Icon: I_0f2345a,
  },
]

/** One clear icon per service, drawn the same way so the row and the drawer match. */
const SERVICE_ICON: Record<string, LucideIcon> = {
  "/logs": BadgeCheck,
  "/sms-service": MessageSquareText,
  "/rentals": CalendarClock,
  "/boost": Rocket,
  "/sim": Wifi,
  "/esim": Smartphone,
  "/proxy": Globe,
  "/giftcards": Gift,
}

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
  const { wallet } = useApp()
  const config = usePublicConfig()
  const [funds, setFunds] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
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

  // Until /config loads, show everything rather than flash an empty grid.
  const services = [
    ...SERVICES.filter((s) => config?.features?.[s.feature] !== false && (s.when?.(config) ?? true)).map((s) => ({
      ...s,
      soon: false,
    })),
    ...SOON_TILES.flatMap((service) => {
      const state = serviceState(config, service)
      if (state === "off") return []
      const c = SOON_CONTENT[service]
      return [{ to: SOON_PATH[service], title: c.navLabel, short: c.navLabel, text: c.tileText, Icon: c.Icon, soon: state === "soon" }]
    }),
  ]
  const live = services.filter((x) => !x.soon)
  const soonList = services.filter((x) => x.soon)
  // Three shortcuts plus "More" for the rest; with four or fewer there is nothing to hide.
  const hasMore = services.length > 4
  const quick = hasMore ? services.slice(0, 3) : services
  const brandName = config?.brand?.name ?? "GoFlexa"
  const openNumbers = (orders ?? []).filter((o) => o.vertical === "numbers" && (o.status === "active" || o.status === "pending"))
  const waiting = openNumbers.filter((o) => kindOf(o) === "verification")
  const rented = openNumbers.filter((o) => kindOf(o) === "rental")
  const recent = (orders ?? []).slice(0, 5)

  return (
    <div className="flex flex-col gap-3.5 md:gap-6">
      <DashboardPopup />
      <div
        className="relative flex flex-col gap-5 overflow-hidden rounded-[18px] bg-[rgb(7,5,10)] p-4 shadow-[0px_18px_40px_-14px_rgba(234,88,12,0.45)] min-[375px]:p-5 md:p-6"
        style={{
          // Dark card lit by orange glows (top, bottom-left, left), drawn in CSS so nothing extra loads.
          backgroundImage:
            "radial-gradient(ellipse 48% 42% at 55% 0%, rgba(234,88,12,0.75) 0%, rgba(234,88,12,0) 100%), radial-gradient(ellipse 42% 48% at 0% 100%, rgba(234,88,12,0.8) 0%, rgba(234,88,12,0) 100%), radial-gradient(ellipse 28% 38% at 0% 50%, rgba(234,88,12,0.3) 0%, rgba(234,88,12,0) 100%), radial-gradient(ellipse 30% 30% at 100% 100%, rgba(160,50,10,0.25) 0%, rgba(160,50,10,0) 100%)",
        }}
      >
        {/* Thin orange arcs that fade out along their length */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-[62%] left-[22%] aspect-square w-[72%] rounded-full border-[1.5px] border-[rgb(255,110,30)]"
          style={{
            maskImage: "linear-gradient(90deg, rgba(0,0,0,0.55) 0%, transparent 35%, transparent 62%, #000 100%)",
            WebkitMaskImage: "linear-gradient(90deg, rgba(0,0,0,0.55) 0%, transparent 35%, transparent 62%, #000 100%)",
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-[12%] -left-[22%] aspect-square w-[42%] rounded-full border-[1.5px] border-[rgb(255,110,30)]"
          style={{
            maskImage: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.35) 40%, #000 100%)",
            WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.35) 40%, #000 100%)",
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-[8%] -bottom-[55%] aspect-square w-[34%] rounded-full border border-[rgba(255,110,30,0.35)]"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex items-center gap-1.5">
              <p className="font-satoshi text-sm text-white/85">Wallet balance</p>
              <button
                type="button"
                aria-label={hidden ? "Show balance" : "Hide balance"}
                onClick={() => setHidden((h) => !h)}
                className="text-white/80 hover:text-white"
              >
                <I_ecd2f32 className="size-3.5" />
              </button>
            </div>
            <p className="font-satoshi text-4xl font-bold tracking-[-1px] whitespace-nowrap text-white md:text-[44px]">
              {!wallet ? <Spinner /> : hidden ? "••••" : formatMoney(wallet.balance)}
            </p>
          </div>
          <Link
            to="/my-purchase"
            className="shrink-0 rounded-full border border-white/15 bg-white/10 px-4 py-2 font-satoshi text-xs font-medium text-white hover:bg-white/20"
          >
            History
          </Link>
        </div>

        {/* Labels never wrap: on narrow phones the text, gap and padding shrink instead. */}
        <div className="relative grid grid-cols-2 gap-2.5 min-[375px]:gap-3">
          <button
            type="button"
            onClick={() => setFunds(true)}
            className="flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-white px-2 py-3.5 font-satoshi text-[13px] font-bold whitespace-nowrap text-[rgb(190,60,10)] hover:bg-white/90 min-[375px]:gap-2 min-[375px]:px-3 min-[375px]:text-sm"
          >
            <ArrowDown className="hidden size-4 shrink-0 min-[360px]:block" />
            Add Money
          </button>
          <Link
            to="/account/wallet"
            className="flex min-w-0 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2 py-3.5 font-satoshi text-[13px] font-bold whitespace-nowrap text-white backdrop-blur-sm hover:bg-white/20 min-[375px]:gap-2 min-[375px]:px-3 min-[375px]:text-sm"
          >
            <Wallet className="hidden size-4 shrink-0 min-[360px]:block" />
            Wallet Deposits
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

      {rented.length > 0 && (
        <Link
          to="/rentals"
          className="flex items-center justify-between gap-3 rounded-xl border border-success/40 bg-success-surface px-4 py-3 text-sm text-foreground"
        >
          <span>
            <span className="font-semibold">
              {rented.length} rented number{rented.length > 1 ? "s" : ""}
            </span>{" "}
            active
          </span>
          <span className="flex items-center gap-1 font-medium text-primary">
            Open
            <I_8fec7fc />
          </span>
        </Link>
      )}

      {services.length === 0 ? (
        <p className="rounded-xl border border-card-border p-6 text-center text-sm text-muted-foreground">
          No services are available right now. Please check back later.
        </p>
      ) : (
        <div className="grid grid-cols-4 gap-2 rounded-[18px] bg-card p-3 shadow-[0px_4px_51.2px_0px_rgba(169,174,177,0.2)] sm:p-4">
          {quick.map(({ to, short, soon, ...rest }) => {
            const Icon = SERVICE_ICON[to] ?? rest.Icon
            return (
              <Link key={to} to={to} className="group flex min-w-0 flex-col items-center gap-2 py-1 text-center">
                <span className="relative flex size-14 items-center justify-center rounded-[20px] border border-card-border bg-background shadow-[0px_6px_14px_-6px_rgba(120,120,120,0.35)] transition-all group-hover:border-primary/50 group-active:scale-95 sm:size-16">
                  <Icon className="size-6 text-foreground" strokeWidth={1.75} />
                  {soon && (
                    <span className="absolute -top-1.5 -right-1.5 rounded-full bg-primary px-1.5 py-0.5 font-satoshi text-[8px] leading-none font-bold text-white uppercase">
                      Soon
                    </span>
                  )}
                </span>
                <span className="min-h-[2.5em] w-full whitespace-pre-line break-words font-satoshi text-[11px] leading-tight font-medium text-foreground min-[375px]:text-xs sm:text-[13px]">
                  {short.replace(" ", "\n")}
                </span>
              </Link>
            )
          })}
          {hasMore && (
            <button type="button" onClick={() => setMoreOpen(true)} className="group flex min-w-0 flex-col items-center gap-2 py-1 text-center">
              <span className="flex size-14 items-center justify-center rounded-[20px] border border-card-border bg-background shadow-[0px_6px_14px_-6px_rgba(120,120,120,0.35)] transition-all group-hover:border-primary/50 group-active:scale-95 sm:size-16">
                <LayoutGrid className="size-6 text-foreground" strokeWidth={1.75} />
              </span>
              <span className="min-h-[2.5em] font-satoshi text-[11px] leading-tight font-medium text-foreground min-[375px]:text-xs sm:text-[13px]">More</span>
            </button>
          )}
        </div>
      )}

      <Dialog.Root open={moreOpen} onOpenChange={setMoreOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[999] bg-black/50 backdrop-blur-[2px] data-[state=closed]:animate-overlay-hide data-[state=open]:animate-overlay-show" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-x-0 bottom-0 z-[1000] mx-auto flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[32px] bg-background shadow-[0px_-12px_40px_rgba(0,0,0,0.18)] outline-none data-[state=closed]:animate-overlay-hide data-[state=open]:animate-slide-up"
          >
            <span aria-hidden className="mx-auto mt-3 h-1.5 w-11 shrink-0 rounded-full bg-border" />
            <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-4">
              <div className="flex flex-col gap-0.5">
                <Dialog.Title className="font-satoshi text-xl font-bold text-foreground">All services</Dialog.Title>
                <p className="font-satoshi text-xs text-muted-foreground">Everything you can do with {brandName}</p>
              </div>
              <Dialog.Close className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-foreground outline-none hover:bg-muted">
                <X className="size-4" />
                <span className="sr-only">Close</span>
              </Dialog.Close>
            </div>

            <div className="flex flex-col gap-5 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {[
                { label: "Available now", items: live },
                { label: "Coming soon", items: soonList },
              ]
                .filter((g) => g.items.length > 0)
                .map((group) => (
                  <section key={group.label} className="flex flex-col gap-2">
                    {soonList.length > 0 && (
                      <h3 className="px-1 font-satoshi text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                        {group.label}
                      </h3>
                    )}
                    {group.items.map(({ to, title, text, soon, ...rest }) => {
                      const Icon = SERVICE_ICON[to] ?? rest.Icon
                      return (
                        <Link
                          key={to}
                          to={to}
                          onClick={() => setMoreOpen(false)}
                          className="group flex items-center gap-3.5 rounded-[20px] border border-card-border bg-background p-3 transition-all hover:border-primary/40 hover:shadow-[0px_8px_24px_-12px_rgba(254,99,3,0.35)] active:scale-[0.99]"
                        >
                          <span
                            className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
                              soon ? "bg-card text-muted-foreground" : "text-white"
                            }`}
                            style={
                              soon
                                ? undefined
                                : { backgroundImage: "linear-gradient(135deg, rgb(254, 99, 3) 0%, rgb(255, 150, 80) 100%)" }
                            }
                          >
                            <Icon className="size-6" strokeWidth={1.75} />
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="font-satoshi text-[15px] leading-tight font-semibold text-foreground">{title}</span>
                            <span className="text-xs leading-snug text-muted-foreground">{text}</span>
                          </span>
                          {soon ? (
                            <span className="shrink-0 rounded-full bg-primary/10 px-2 py-1 font-satoshi text-[10px] leading-none font-bold tracking-wide text-primary uppercase">
                              Soon
                            </span>
                          ) : (
                            <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                          )}
                        </Link>
                      )
                    })}
                  </section>
                ))}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <BannerCarousel />

      <LevelProgress />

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

      <AddFundsModal open={funds} onClose={() => setFunds(false)} />
    </div>
  )
}
