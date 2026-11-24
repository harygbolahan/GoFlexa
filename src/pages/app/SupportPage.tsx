import { useCallback, useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import {
  I_126d8fe,
  I_2f996e6,
  I_34f1f0c,
  I_5e353e2,
  I_92c22dc,
  I_9d10732,
  I_c0eb742,
  I_c1faaa3,
  I_dbd8e5e,
} from "@/components/icons/gen"
import { Spinner } from "@/components/auth/Spinner"
import { telegramLink, usePublicConfig } from "@/lib/api/config"
import { supportApi, TICKET_STATUS, type SupportIntent, type Ticket, type TicketStatus } from "@/lib/api/support"
import { usePagedList } from "@/lib/usePagedList"
import { shortDate } from "@/mock/helpers"
import { NewTicketForm, type NewTicketInitial } from "@/pages/app/support/NewTicketForm"
import { TicketThread } from "@/pages/app/support/TicketThread"

const FILTERS: { id: string; label: string; status?: TicketStatus }[] = [
  { id: "all", label: "All" },
  { id: "you", label: "Waiting on you", status: "awaiting_user" },
  { id: "closed", label: "Closed", status: "closed" },
]

type Panel = { kind: "none" } | { kind: "new"; initial?: NewTicketInitial; key: number } | { kind: "ticket"; uuid: string }

const TIPS = [
  {
    Icon: I_9d10732,
    title: "Response Time",
    text: "Our team typically replies within a few minutes to a few hours depending on volume. You'll be notified when we reply.",
  },
  {
    Icon: I_c1faaa3,
    title: "What to Include",
    text: "Pick the order the ticket is about, describe what happened, and add a screenshot if you can. Your account is attached automatically.",
  },
  {
    Icon: I_5e353e2,
    title: "Safe & Secure",
    text: "Never share your password with anyone, including our support team. We will never ask for it.",
  },
]

export function SupportPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const config = usePublicConfig()
  const [panel, setPanel] = useState<Panel>(() => {
    const intent = (location.state as SupportIntent | null)?.newTicket
    if (intent) return { kind: "new", initial: intent, key: Date.now() }
    // /account/support?ticket=<uuid> (e.g. from a notification) opens that ticket.
    const ticket = new URLSearchParams(location.search).get("ticket")
    return ticket && /^[0-9a-f-]{36}$/i.test(ticket) ? { kind: "ticket", uuid: ticket } : { kind: "none" }
  })
  // A later ?ticket= while this page is open (another notification) switches to it.
  const ticketParam = new URLSearchParams(location.search).get("ticket")
  const [seenTicket, setSeenTicket] = useState(ticketParam)
  if (ticketParam !== seenTicket) {
    setSeenTicket(ticketParam)
    if (ticketParam && /^[0-9a-f-]{36}$/i.test(ticketParam)) setPanel({ kind: "ticket", uuid: ticketParam })
  }
  const [filter, setFilter] = useState(FILTERS[0].id)
  const [version, setVersion] = useState(0)

  // A "Report issue" intent is used once; don't reopen the form on refresh.
  useEffect(() => {
    if (location.state) navigate(location.pathname + location.search, { replace: true, state: null })
  }, [location, navigate])

  const fetchTickets = useCallback(
    (page: number) => supportApi.list({ status: FILTERS.find((f) => f.id === filter)?.status, page, perPage: 20 }),
    [filter]
  )
  const list = usePagedList(fetchTickets, version)

  const categoryLabel = (key: string) => config?.support?.categories?.find((c) => c.key === key)?.label ?? key
  const upsert = (t: Ticket) =>
    list.setItems((items) => {
      if (!items) return items
      // The list holds rows without their messages.
      const row: Ticket = { ...t, messages: undefined }
      return items.some((i) => i.uuid === t.uuid) ? items.map((i) => (i.uuid === t.uuid ? row : i)) : [row, ...items]
    })
  const newTicket = (initial?: NewTicketInitial) => setPanel({ kind: "new", initial, key: Date.now() })

  const whatsapp = config?.brand?.support_whatsapp?.trim() || null
  const telegram = telegramLink(config?.brand?.support_telegram)
  const email = config?.brand?.support_email?.trim() || null
  const responseNote = config?.support?.response_note?.trim() || null
  const channels = [
    whatsapp && { label: "WhatsApp", href: whatsapp, Icon: I_92c22dc, tone: "bg-success-surface" },
    telegram && { label: "Telegram", href: telegram, Icon: I_34f1f0c, tone: "bg-info-surface" },
    email && { label: "Email", href: `mailto:${email}`, Icon: I_126d8fe, tone: "bg-accent" },
  ].filter(Boolean) as { label: string; href: string; Icon: React.ComponentType<{ className?: string }>; tone: string }[]

  let listBody: React.ReactNode
  if (list.error) {
    listBody = (
      <div className="flex flex-col items-center gap-3 py-10 text-center text-sm text-muted-foreground">
        <p>{list.error}</p>
        <button type="button" className="appOutlineBtn" onClick={() => setVersion((v) => v + 1)}>
          Try again
        </button>
      </div>
    )
  } else if (!list.items) {
    listBody = (
      <div className="flex justify-center py-10 text-primary">
        <Spinner className="size-7" />
      </div>
    )
  } else if (list.items.length === 0) {
    listBody = (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-card-border px-4 py-10 text-center">
        <p className="text-sm text-muted-foreground">
          {filter === "all" ? "No tickets yet. Open one and our team will reply here." : "No tickets here."}
        </p>
        {filter === "all" && (
          <button type="button" className="appBtn" onClick={() => newTicket()}>
            New ticket
          </button>
        )}
      </div>
    )
  } else {
    listBody = (
      <div className="flex flex-col gap-2">
        {list.items.map((t) => {
          const status = TICKET_STATUS[t.status]
          const selected = panel.kind === "ticket" && panel.uuid === t.uuid
          return (
            <button
              key={t.uuid}
              type="button"
              onClick={() => setPanel({ kind: "ticket", uuid: t.uuid })}
              className={`flex flex-col gap-1.5 rounded-2xl border p-3.5 text-left transition-colors ${
                selected ? "border-primary bg-destructive-surface" : "border-card-border bg-card hover:border-primary/40"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5">
                  {t.status === "awaiting_user" && <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="New reply" />}
                  <span className="truncate text-sm font-medium text-foreground">{t.subject}</span>
                </span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${status.className}`}>{status.label}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                {categoryLabel(t.category)} · {shortDate(t.last_reply_at ?? t.created_at)}
              </span>
            </button>
          )
        })}
        {list.hasMore && (
          <button
            type="button"
            disabled={list.loadingMore}
            onClick={() => void list.loadMore()}
            className="mx-auto flex items-center gap-1 py-1 text-xs font-medium text-primary disabled:opacity-50"
          >
            {list.loadingMore ? "Loading…" : "Load more"}
            <I_dbd8e5e className="size-4" />
          </button>
        )}
      </div>
    )
  }

  let panelBody: React.ReactNode
  if (panel.kind === "new") {
    panelBody = (
      <NewTicketForm
        key={panel.key}
        initial={panel.initial}
        onCancel={() => setPanel({ kind: "none" })}
        onCreated={(t) => {
          if (filter !== "closed") upsert(t)
          setPanel({ kind: "ticket", uuid: t.uuid })
        }}
      />
    )
  } else if (panel.kind === "ticket") {
    panelBody = (
      <TicketThread
        key={panel.uuid}
        uuid={panel.uuid}
        onChange={upsert}
        onBack={() => setPanel({ kind: "none" })}
        onNewTicket={() => newTicket()}
      />
    )
  } else {
    panelBody = (
      <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 text-center">
        <p className="text-sm text-muted-foreground">Pick a ticket to read the conversation, or open a new one.</p>
        <button type="button" className="appBtn" onClick={() => newTicket()}>
          New ticket
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="layout 2xl:max-w-6xl">
        <div className="flex flex-col gap-4 md:gap-6">
          <div className="flex justify-between gap-2 md:gap-4">
            <div className="flex flex-col gap-2 md:gap-3">
              <h1 className="text-lg leading-tight font-bold text-foreground sm:text-2xl sm:leading-[2rem] md:text-[32px]">
                Support Center
              </h1>
              <p className="text-xs text-muted-foreground md:text-base">
                Need help? Open a ticket and our team will reply here, or reach us on one of the channels below.
              </p>
            </div>
            <div className="shrink-0 self-start md:self-auto">
              <img
                src="/assets/support/support-illustration.png"
                alt=""
                width="119"
                height="109"
                className="h-[89px] w-[97px] md:h-[109px] md:w-[119px]"
              />
            </div>
          </div>

          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground md:text-lg">My tickets</h2>
              <button
                type="button"
                onClick={() => newTicket()}
                className="rounded-full bg-primary px-4 py-2 text-xs font-medium text-white hover:bg-primary/90 md:text-sm"
              >
                New ticket
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[320px_1fr] md:gap-6">
              <div className={`flex-col gap-3 ${panel.kind === "none" ? "flex" : "hidden md:flex"}`}>
                <div className="no-scrollbar flex gap-2 overflow-x-auto">
                  {FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        filter === f.id
                          ? "border-primary bg-destructive-surface text-primary"
                          : "border-border-light text-foreground hover:border-primary"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="flex max-h-[65vh] flex-col overflow-y-auto">{listBody}</div>
              </div>
              <div
                className={`rounded-2xl border-card-border p-0 md:border md:bg-background md:p-5 ${
                  panel.kind === "none" ? "hidden md:block" : "block"
                }`}
              >
                {panelBody}
              </div>
            </div>
          </section>

          <div className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive-surface p-2 md:gap-4 md:rounded-2xl md:px-5 md:py-3.5">
            <I_2f996e6 className="mt-0.5 shrink-0 text-base text-destructive md:text-xl" />
            <p className="text-xs leading-relaxed text-destructive md:text-sm md:leading-[1.25rem]">
              Please use one channel per issue. A ticket is the fastest way to reach us, so don't send the same message
              on other channels too.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-12">
            <section className="flex flex-col gap-4">
              <div className="flex items-center gap-2 max-md:justify-between md:gap-4">
                <h2 className="text-sm font-semibold text-foreground md:text-lg dark:text-white">Contact channels</h2>
                {responseNote && (
                  <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1">
                    <I_c0eb742 className="text-xs text-success" />
                    <span className="text-[10px] font-medium text-success md:text-xs">{responseNote}</span>
                  </div>
                )}
              </div>
              {channels.length === 0 ? (
                <p className="rounded-2xl border border-card-border bg-card px-4 py-5 text-sm text-muted-foreground">
                  Open a ticket above and our team will get back to you.
                </p>
              ) : (
                <div className={`grid gap-2 md:gap-4 ${channels.length === 1 ? "grid-cols-1" : channels.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                  {channels.map(({ label, href, Icon, tone }) => (
                    <a
                      key={label}
                      target="_blank"
                      rel="noopener noreferrer"
                      href={href}
                      className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-card-border bg-card px-3 py-2.5 transition-all duration-200 hover:border-primary/30 hover:shadow-md md:gap-3 md:px-4 md:py-6 dark:hover:border-primary/40"
                    >
                      <div className="flex h-[73px] w-[73px] items-center justify-center rounded-full">
                        <div className={`flex h-[57px] w-[57px] items-center justify-center rounded-full ${tone}`}>
                          <span className="flex h-[30px] w-[30px] items-center justify-center md:h-9 md:w-9">
                            <Icon className="h-8 w-8 md:h-9 md:w-9" />
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-foreground md:text-base">{label}</span>
                    </a>
                  ))}
                </div>
              )}
            </section>
            <section className="flex flex-col gap-2 md:gap-4">
              <h2 className="text-base font-semibold text-foreground md:text-lg dark:text-white">Before you reach out</h2>
              <div className="flex flex-col gap-3 md:gap-4">
                {TIPS.map(({ Icon, title, text }) => (
                  <div key={title} className="flex items-start gap-2 rounded-2xl border border-card-border bg-card px-3 py-3.5 md:gap-4 md:p-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon className="text-lg md:text-xl" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-sm font-semibold text-foreground md:text-base">{title}</h3>
                      <p className="text-xs leading-relaxed text-muted-foreground md:text-sm md:leading-[1.25rem]">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
