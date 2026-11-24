import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Spinner } from "@/components/auth/Spinner"
import { errorMessage } from "@/lib/api/client"
import { referralsApi, shareLink, type Referee, type ReferralSummary } from "@/lib/api/referrals"
import { usePagedList } from "@/lib/usePagedList"
import { CopyButton } from "@/pages/app/developer/CopyButton"

const usd = (amount: string) =>
  `$${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const STATUS: Record<Referee["reward_status"], { label: string; className: string }> = {
  none: { label: "No qualifying purchase yet", className: "bg-border-light text-muted-foreground" },
  held: { label: "Reward pending", className: "bg-warning-surface text-warning" },
  paid: { label: "Reward paid", className: "bg-success/15 text-success" },
  void: { label: "No reward (refunded)", className: "bg-border-light text-muted-foreground" },
}

function rewardText(t: ReferralSummary["terms"]): string {
  return t.reward.type === "percent" ? `${Number(t.reward.value)}% of that purchase` : usd(t.reward.value)
}

/** /referral: your link, the programme terms, your earnings and who joined. */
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

  return (
    <div className="space-y-4 md:space-y-6">
      <section className="rounded-2xl bg-background p-5 md:p-8">
        <h1 className="font-clash text-2xl font-semibold">Invite friends, earn credit</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Share your link. When someone signs up with it and makes a purchase of {usd(terms.qualifying_min.amount)} or
          more, you get {rewardText(terms)} in your wallet
          {terms.hold_days > 0 ? `, ${terms.hold_days} days later if it isn't refunded` : ""}.
          {commission &&
            ` You also earn ${Number(terms.commission_pct)}% of what they spend for ${terms.commission_days} days.`}
        </p>

        <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="flex min-w-0 items-center gap-2 rounded-xl border border-border bg-border-light px-3 py-2">
            <code className="min-w-0 flex-1 truncate font-mono text-sm">{link}</code>
            <CopyButton text={link} label="Copy link" />
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border px-3 py-2">
            <span className="text-xs text-muted-foreground">Code</span>
            <code className="font-mono text-sm font-semibold">{summary.code}</code>
            <CopyButton text={summary.code} />
          </div>
        </div>
        {typeof navigator.share === "function" && (
          <button
            type="button"
            className="appBtn mt-3 w-auto! md:hidden"
            onClick={() => navigator.share({ url: link }).catch(() => {})}
          >
            Share link
          </button>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Signed up" value={stats.referred.toLocaleString()} />
        <Stat label="Rewarded" value={stats.rewarded.toLocaleString()} />
        <Stat label="Earned" value={usd(stats.earned.amount)} />
        <Stat label="Pending" value={usd(stats.pending.amount)} note="Paid after the hold" />
      </section>

      <RefereeList />
    </div>
  )
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl bg-background p-4 md:p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
      {note && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
    </div>
  )
}

function RefereeList() {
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
        <p className="py-10 text-center text-sm text-muted-foreground">Nobody has signed up with your link yet.</p>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-border-light">
            {list.items.map((r, i) => (
              <li key={`${r.username}-${r.joined_at}-${i}`} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-mono text-sm font-semibold">{r.username}</p>
                  <p className="text-xs text-muted-foreground">
                    Joined {new Date(r.joined_at).toLocaleDateString("en-US", { dateStyle: "medium" })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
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
