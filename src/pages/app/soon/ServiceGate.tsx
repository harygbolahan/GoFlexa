import type { ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import { I_7926f34 } from "@/components/icons/gen"
import { Spinner } from "@/components/auth/Spinner"
import {
  serviceState,
  telegramLink,
  usePublicConfig,
  type SoonService,
} from "@/lib/api/config"
import { SHOP_READY, SOON_CONTENT } from "./services"

/**
 * Renders a service's page according to the admin switches:
 * off → "not available", coming soon → the tailored coming-soon page,
 * live → the shop (or "not available yet" while the shop isn't wired).
 * `allowWhileSoon` shows the page even while coming soon (info pages).
 */
export function ServiceGate({
  service,
  allowWhileSoon = false,
  children,
}: {
  service: SoonService
  allowWhileSoon?: boolean
  children: ReactNode
}) {
  const config = usePublicConfig()
  if (!config) {
    return (
      <div className="flex w-full justify-center py-24">
        <Spinner />
      </div>
    )
  }

  const state = serviceState(config, service)
  if (state === "off") return <Unavailable service={service} reason="off" />
  if (state === "soon" && !allowWhileSoon) return <ComingSoonPage service={service} />
  if (state === "live" && !SHOP_READY[service] && !allowWhileSoon) {
    return <Unavailable service={service} reason="not_ready" />
  }
  return <>{children}</>
}

function PageTitle({ title }: { title: string }) {
  const navigate = useNavigate()
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Back button"
        onClick={() => navigate(-1)}
        className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden md:size-10 lg:size-12"
      >
        <I_7926f34 className="size-4 lg:size-5" />
      </button>
      <h1 className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">{title}</h1>
    </div>
  )
}

function UpdatesLinks() {
  const config = usePublicConfig()
  const telegram = telegramLink(config?.brand?.support_telegram)
  const whatsapp = config?.brand?.support_whatsapp?.trim() || null
  if (!telegram && !whatsapp) return null

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {telegram && (
        <a
          href={telegram}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-border-light px-4 py-2 font-satoshi text-sm font-medium text-foreground hover:border-primary hover:text-primary"
        >
          Follow updates on Telegram
        </a>
      )}
      {whatsapp && (
        <a
          href={whatsapp}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-border-light px-4 py-2 font-satoshi text-sm font-medium text-foreground hover:border-primary hover:text-primary"
        >
          Ask us on WhatsApp
        </a>
      )}
    </div>
  )
}

export function ComingSoonPage({ service }: { service: SoonService }) {
  const c = SOON_CONTENT[service]

  return (
    <div className="flex w-full flex-col gap-4">
      <PageTitle title={c.label} />
      <section className="flex w-full flex-col items-center gap-6 rounded-[32px] bg-background px-5 py-10 text-center md:px-10 md:py-14">
        <span className="relative flex size-20 items-center justify-center rounded-full bg-accent">
          <span className="absolute inset-0 rounded-full border border-primary/25" />
          <c.Icon className="size-9 text-primary" />
        </span>
        <div className="flex max-w-lg flex-col items-center gap-2">
          <span className="rounded-full bg-primary/10 px-3 py-1 font-satoshi text-[11px] font-bold tracking-wide text-primary uppercase">
            Coming soon
          </span>
          <h2 className="font-satoshi text-xl font-bold text-foreground md:text-[28px] md:leading-9">{c.headline}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{c.pitch}</p>
        </div>
        <ul className="grid w-full max-w-xl gap-2.5 text-left sm:grid-cols-2">
          {c.points.map((point) => (
            <li
              key={point}
              className="flex items-start gap-2.5 rounded-2xl border border-card-border bg-gray20/40 px-4 py-3 text-sm text-foreground"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden className="mt-0.5 size-4 shrink-0 text-primary">
                <path
                  fillRule="evenodd"
                  d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
                  clipRule="evenodd"
                />
              </svg>
              {point}
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">
          We're putting the finishing touches on it. It will appear here as soon as it's ready.
        </p>
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Link
              to="/home"
              className="rounded-full bg-primary px-5 py-2.5 font-satoshi text-sm font-medium text-white hover:opacity-90"
            >
              Back to home
            </Link>
            {c.extra && (
              <Link
                to={c.extra.to}
                className="rounded-full border border-border-light px-5 py-2.5 font-satoshi text-sm font-medium text-foreground hover:border-primary hover:text-primary"
              >
                {c.extra.label}
              </Link>
            )}
          </div>
          <UpdatesLinks />
        </div>
      </section>
    </div>
  )
}

function Unavailable({ service, reason }: { service: SoonService; reason: "off" | "not_ready" }) {
  const c = SOON_CONTENT[service]

  return (
    <div className="flex w-full flex-col gap-4">
      <PageTitle title={c.label} />
      <section className="flex w-full flex-col items-center gap-5 rounded-[32px] bg-background px-5 py-16 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-gray20">
          <c.Icon className="size-7 text-muted-foreground" />
        </span>
        <div className="flex max-w-sm flex-col gap-1.5">
          <p className="text-[15px] font-medium text-foreground">
            {reason === "off" ? `${c.label} isn't available right now` : `${c.label} isn't available yet`}
          </p>
          <p className="text-xs text-muted-foreground">
            {reason === "off"
              ? "This service is switched off for now. Please check back later."
              : "We're getting this service ready. Please check back soon."}
          </p>
        </div>
        <Link
          to="/home"
          className="rounded-full bg-primary px-5 py-2.5 font-satoshi text-sm font-medium text-white hover:opacity-90"
        >
          Back to home
        </Link>
        <UpdatesLinks />
      </section>
    </div>
  )
}
