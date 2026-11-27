import { useCallback, useEffect, useState, type CSSProperties } from "react"
import { Link } from "react-router-dom"
import { BadgeCheck, Check, Copy, Hourglass, Send, Share2, UserPlus, Users, Wallet, type LucideIcon } from "lucide-react"
import { Spinner } from "@/components/auth/Spinner"
import { errorMessage } from "@/lib/api/client"
import { referralsApi, shareLink, type Referee, type ReferralSummary } from "@/lib/api/referrals"
import { usePagedList } from "@/lib/usePagedList"

const usd = (amount: string) =>
  `$${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const STATUS: Record<Referee["reward_status"], { label: string; className: string }> = {
  none: { label: "No purchase yet", className: "bg-border-light text-muted-foreground" },
  held: { label: "Reward pending", className: "bg-warning-surface text-warning" },
  paid: { label: "Reward paid", className: "bg-success/15 text-success" },
  void: { label: "Refunded", className: "bg-border-light text-muted-foreground" },
}

/** Same dark card with orange glows as the home wallet card. */
const GLOW_CARD: CSSProperties = {
  backgroundImage:
    "radial-gradient(ellipse 55% 45% at 75% 0%, rgba(234,88,12,0.7) 0%, rgba(234,88,12,0) 100%), radial-gradient(ellipse 45% 50% at 0% 100%, rgba(234,88,12,0.75) 0%, rgba(234,88,12,0) 100%), radial-gradient(ellipse 30% 30% at 100% 100%, rgba(160,50,10,0.25) 0%, rgba(160,50,10,0) 100%)",
}

/** Entrance stagger: 60ms between items, the first after `start`. */
const stagger = (i: number, start = 0): CSSProperties => ({ animationDelay: `${start + i * 60}ms` })

function rewardText(t: ReferralSummary["terms"]): string {
  return t.reward.type === "percent" ? `${Number(t.reward.value)}% of their first purchase` : usd(t.reward.value)
}

/** /referral: your link, how it works, your earnings and who joined. */
export function ReferralPage() {
  const [summary, setSummary] = useState<ReferralSummary | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    () =>
      referralsApi.summary().then(
        (s) => {
          setSummary(s)
          setError(null)
        },
        (err: unknown) => setError(errorMessage(err, "Unable to load your referrals"))
      ),
    []
  )

  useEffect(() => {
    void load()
  }, [load])

  if (error) {
    return (
      <div className="space-y-3 rounded-2xl bg-background py-20 text-center">
        <p className="text-sm text-destructive">{error}</p>
        <button
          type="button"
          className="appOutlineBtn mx-auto w-auto!"
          onClick={() => {
            setError(null)
            void load()
          }}
        >
          Try again
        </button>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="flex justify-center py-24 text-primary">
        <Spinner className="size-7" />
      </div>
    )
  }

  if (!summary.enabled) {
    return (
      <div className="mx-auto max-w-md space-y-2 rounded-2xl bg-background px-6 py-16 text-center">
        <h1 className="font-clash text-xl font-semibold">Referrals are paused</h1>
        <p className="text-sm text-muted-foreground">
          The referral programme isn't running right now. Anything you already earned stays in your wallet.
        </p>
        <Link to="/account" className="appOutlineBtn mx-auto mt-3 w-auto!">
          Back to your account
        </Link>
      </div>
    )
  }

  const link = shareLink(summary)
  const { terms, stats } = summary
  const commission = Number(terms.commission_pct) > 0
  const canShare = typeof navigator.share === "function"

  const steps: { Icon: LucideIcon; title: string; text: string }[] = [
    { Icon: Share2, title: "Share your link", text: "Send it to friends on WhatsApp, Telegram or anywhere." },
    {
      Icon: UserPlus,
      title: "They sign up and buy",
      text: `Their first purchase of ${usd(terms.qualifying_min.amount)} or more counts.`,
    },
    {
      Icon: Wallet,
      title: "You get paid",
      text:
        `${rewardText(terms)} lands in your wallet${terms.hold_days > 0 ? ` after ${terms.hold_days} days` : ""}.` +
        (commission ? ` Plus ${Number(terms.commission_pct)}% of what they spend for ${terms.commission_days} days.` : ""),
    },
  ]

  const tiles: { Icon: LucideIcon; label: string; value: string; note?: string; waiting?: boolean }[] = [
    { Icon: Users, label: "Signed up", value: stats.referred.toLocaleString() },
    { Icon: BadgeCheck, label: "Rewarded", value: stats.rewarded.toLocaleString() },
    { Icon: Wallet, label: "Earned", value: usd(stats.earned.amount) },
    {
      Icon: Hourglass,
      label: "Pending",
      value: usd(stats.pending.amount),
      note: "Paid after the hold",
      waiting: Number(stats.pending.amount) > 0,
    },
  ]

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Hero: animated gift, the offer, the link */}
      <section
        className="relative overflow-hidden rounded-[18px] bg-[rgb(7,5,10)] p-5 text-white shadow-[0px_18px_40px_-14px_rgba(234,88,12,0.45)] motion-safe:animate-pop-in md:p-8"
        style={GLOW_CARD}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -top-[70%] left-[30%] aspect-square w-[75%] rounded-full border-[1.5px] border-[rgb(255,110,30)]"
          style={{
            maskImage: "linear-gradient(90deg, rgba(0,0,0,0.5) 0%, transparent 35%, transparent 62%, #000 100%)",
            WebkitMaskImage: "linear-gradient(90deg, rgba(0,0,0,0.5) 0%, transparent 35%, transparent 62%, #000 100%)",
          }}
        />

        <div className="relative flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-wider text-[rgb(255,140,70)] uppercase">Referral programme</p>
            <h1 className="mt-1.5 font-clash text-2xl leading-tight font-semibold md:text-3xl">
              Invite friends,
              <br />
              earn credit
            </h1>
            <p className="mt-2 max-w-md text-sm text-white/75">
              Get <span className="font-semibold text-white">{rewardText(terms)}</span> for every friend who makes a
              first purchase of {usd(terms.qualifying_min.amount)} or more.
            </p>
          </div>
          <GiftBadge />
        </div>

        <div className="relative mt-5 rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
          <p className="text-[11px] font-medium tracking-wide text-white/60 uppercase">Your link</p>
          <code className="mt-0.5 block truncate font-mono text-sm text-white">{link}</code>
          <div className="mt-2 flex items-center gap-2 text-xs text-white/60">
            Code
            <code className="font-mono text-sm font-semibold tracking-wider text-white">{summary.code}</code>
            <CopyAction text={summary.code} label="Copy" variant="ghost" />
          </div>
        </div>

        <div className={`relative mt-3 grid gap-2.5 ${canShare ? "grid-cols-2" : "grid-cols-1"}`}>
          <CopyAction text={link} label="Copy link" variant="solid" />
          {canShare && (
            <button
              type="button"
              onClick={() => navigator.share({ url: link }).catch(() => {})}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-3 font-satoshi text-sm font-bold whitespace-nowrap text-white transition-transform duration-150 ease-out-strong hover:bg-white/20 active:scale-[0.97]"
            >
              <Send className="size-4 shrink-0" />
              Share
            </button>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="rounded-2xl bg-background p-5 md:p-8">
        <h2 className="font-semibold">How it works</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3 md:gap-6">
          {steps.map(({ Icon, title, text }, i) => (
            <li key={title} className="relative flex gap-3 motion-safe:animate-rise md:flex-col" style={stagger(i, 120)}>
              {/* Dashed connector between steps (vertical on phones) */}
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-12 bottom-[-12px] left-[21px] border-l border-dashed border-primary/30 md:hidden"
                />
              )}
              <span className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="size-5" strokeWidth={1.9} />
                <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                  {i + 1}
                </span>
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Totals */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(({ Icon, label, value, note, waiting }, i) => (
          <div key={label} className="rounded-2xl bg-background p-4 motion-safe:animate-rise md:p-5" style={stagger(i, 300)}>
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
                {/* The hourglass flips while a reward is waiting: shows something is in progress. */}
                <Icon className={`size-4 ${waiting ? "motion-safe:animate-hourglass" : ""}`} strokeWidth={2} />
              </span>
              <p className="text-sm">{label}</p>
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
            {note && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
          </div>
        ))}
      </section>

      <RefereeList link={link} />
    </div>
  )
}

/** Gift with a lid that pops once on arrival and a few twinkling sparkles. */
function GiftBadge() {
  return (
    <div className="relative size-[72px] shrink-0 md:size-24" aria-hidden>
      <span className="absolute inset-1 rounded-[22px] bg-[rgb(234,88,12)]/25 blur-xl" />
      <div className="relative flex size-full items-center justify-center rounded-[22px] border border-white/15 bg-white/10 backdrop-blur-sm">
        <svg viewBox="0 0 48 48" className="size-11 overflow-visible md:size-14" fill="none">
          {/* box */}
          <path d="M10 23h28v14a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V23Z" fill="rgb(254,99,3)" />
          <path d="M21.5 23h5v17h-5z" fill="rgb(255,196,150)" />
          {/* lid + bow, animated as one piece around its bottom edge */}
          <g className="motion-safe:animate-gift-lid" style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
            <path
              d="M24 15s-2.6-7-7-7a3.5 3.5 0 0 0 0 7h7Zm0 0s2.6-7 7-7a3.5 3.5 0 0 1 0 7h-7Z"
              stroke="rgb(255,196,150)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <rect x="8" y="15" width="32" height="8" rx="2" fill="rgb(255,128,40)" />
            <path d="M21.5 15h5v8h-5z" fill="rgb(255,214,180)" />
          </g>
        </svg>
      </div>
      <Sparkle className="top-0 -left-1 size-3" delay={0} />
      <Sparkle className="-top-1.5 right-2 size-2" delay={800} />
      <Sparkle className="right-0 bottom-1 size-2.5" delay={1600} />
    </div>
  )
}

function Sparkle({ className, delay }: { className: string; delay: number }) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={`absolute text-[rgb(255,196,150)] opacity-80 motion-safe:animate-twinkle ${className}`}
      style={{ animationDelay: `${delay}ms` }}
      fill="currentColor"
    >
      <path d="M6 0c.4 2.9 1.1 3.6 4 4-2.9.4-3.6 1.1-4 4-.4-2.9-1.1-3.6-4-4 2.9-.4 3.6-1.1 4-4Z" transform="translate(0 2)" />
    </svg>
  )
}

/**
 * Copy button whose icon cross-fades to a tick. Transitions, not keyframes,
 * so tapping it twice in a row picks up from wherever it is.
 */
function CopyAction({ text, label, variant }: { text: string; label: string; variant: "solid" | "ghost" | "outline" }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(t)
  }, [copied])

  const look = {
    solid: "rounded-xl bg-white px-3 py-3 text-sm text-[rgb(190,60,10)] hover:bg-white/90",
    ghost: "rounded-lg px-2 py-1 text-xs text-white/80 hover:bg-white/10 hover:text-white",
    outline: "appOutlineBtn w-auto! px-4! py-2! text-sm",
  }[variant]
  // The app resets every element to weight 400 (no inheritance), so the label carries its own weight.
  const weight = variant === "solid" ? "font-bold" : "font-semibold"

  return (
    <button
      type="button"
      className={`flex items-center justify-center gap-1.5 font-satoshi whitespace-nowrap transition-transform duration-150 ease-out-strong active:scale-[0.97] ${look}`}
      onClick={async () => {
        try {
          await navigator.clipboard?.writeText(text)
          setCopied(true)
        } catch {
          /* clipboard blocked: the text is still selectable */
        }
      }}
    >
      <span className="relative size-4 shrink-0">
        <Copy
          className={`absolute inset-0 size-4 transition-[opacity,transform] duration-150 ease-out-strong ${copied ? "scale-75 opacity-0" : "scale-100 opacity-100"}`}
        />
        <Check
          className={`absolute inset-0 size-4 transition-[opacity,transform] duration-150 ease-out-strong ${copied ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}
          strokeWidth={2.6}
        />
      </span>
      <span aria-live="polite" className={weight}>
        {copied ? "Copied!" : label}
      </span>
    </button>
  )
}

function RefereeList({ link }: { link: string }) {
  const fetchPage = useCallback((page: number) => referralsApi.list(page), [])
  const list = usePagedList(fetchPage, 0)

  return (
    <section className="rounded-2xl bg-background p-5 md:p-8">
      <h2 className="font-semibold">People you referred</h2>
      {list.error && list.items === null ? (
        <p className="py-10 text-center text-sm text-destructive">{list.error}</p>
      ) : list.items === null ? (
        <div className="flex justify-center py-10 text-primary">
          <Spinner />
        </div>
      ) : list.items.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <span className="flex size-16 items-center justify-center rounded-3xl bg-primary/10 text-primary motion-safe:animate-bob">
            <Users className="size-7" strokeWidth={1.7} />
          </span>
          <p className="mt-4 text-sm font-semibold">No one yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Share your link. Friends who sign up with it will show here, with their reward status.
          </p>
          <div className="mt-4">
            <CopyAction text={link} label="Copy your link" variant="outline" />
          </div>
        </div>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-border-light">
            {list.items.map((r, i) => (
              <li
                key={`${r.username}-${r.joined_at}-${i}`}
                className="flex items-center justify-between gap-3 py-3 motion-safe:animate-rise"
                style={stagger(Math.min(i % 20, 8))}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary uppercase">
                    {r.username.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm font-semibold">{r.username}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {new Date(r.joined_at).toLocaleDateString("en-US", { dateStyle: "medium" })}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {Number(r.earned.amount) > 0 && <span className="text-sm font-semibold">{usd(r.earned.amount)}</span>}
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS[r.reward_status].className}`}>
                    {STATUS[r.reward_status].label}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          {list.hasMore && (
            <button type="button" className="appOutlineBtn mx-auto mt-3 w-auto!" onClick={() => void list.loadMore()} disabled={list.loadingMore}>
              {list.loadingMore ? <Spinner /> : "Show more"}
            </button>
          )}
        </>
      )}
    </section>
  )
}
