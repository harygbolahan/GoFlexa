import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Initials } from "@/components/app/nav"
import {
  CodeNavIcon,
  OrdersIcon,
  PlansNavIcon,
  ReferralNavIcon,
  SettingsNavIcon,
  SupportNavIcon,
  WalletIcon,
} from "@/components/app/navIcons"
import { useApp } from "@/context/AppContext"
import { useAuth } from "@/context/AuthContext"
import { devApiEnabled, referralsEnabled, tierName, usePublicConfig } from "@/lib/api/config"
import { ordersApi } from "@/lib/api/orders"
import { referralsApi, type ReferralSummary } from "@/lib/api/referrals"
import { CopyButton } from "@/pages/app/developer/CopyButton"

const usd = (amount: string | number) =>
  `$${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const date = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—"

interface OrderCounts {
  total: number
  open: number
}

/** /account: who you are, your plan, your numbers, and the way to everything else. */
export function ProfilePage() {
  const { user } = useAuth()
  const { wallet } = useApp()
  const config = usePublicConfig()
  const [orders, setOrders] = useState<OrderCounts | null>(null)
  const [referrals, setReferrals] = useState<ReferralSummary | null>(null)
  const showReferrals = referralsEnabled(config)

  useEffect(() => {
    let live = true
    Promise.all([
      ordersApi.list({ perPage: 1 }),
      ordersApi.list({ perPage: 1, status: ["pending", "active", "needs_review"] }),
    ]).then(
      ([all, open]) => live && setOrders({ total: all.meta.total, open: open.meta.total }),
      () => {}
    )
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    if (!showReferrals) return
    let live = true
    referralsApi.summary().then(
      (s) => live && setReferrals(s),
      () => {}
    )
    return () => {
      live = false
    }
  }, [showReferrals])

  if (!user) return null

  const name = user.full_name || user.username
  const plan = tierName(config, user.tier)
  const isTopTier = user.tier === "api_user"

  const shortcuts = [
    { to: "/account/settings", label: "Edit profile", hint: "Name, username and phone", Icon: SettingsNavIcon, show: true },
    {
      to: "/account/settings?tab=security",
      label: "Security",
      hint: user.two_factor_enabled ? "Password and devices" : "Turn on two-factor sign-in",
      Icon: SettingsNavIcon,
      show: true,
    },
    { to: "/account/plans", label: "Plans", hint: isTopTier ? "You're on our top plan" : "Lower prices on everything", Icon: PlansNavIcon, show: true },
    { to: "/account/developer", label: "Developer API", hint: "Buy from your own code", Icon: CodeNavIcon, show: devApiEnabled(config) },
    { to: "/referral", label: "Referral", hint: "Earn when friends buy", Icon: ReferralNavIcon, show: showReferrals },
    { to: "/account/support", label: "Support", hint: "Get help with an order or deposit", Icon: SupportNavIcon, show: true },
  ].filter((s) => s.show)

  return (
    <div className="space-y-4 md:space-y-6">
      <section className="rounded-2xl bg-background p-5 md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Initials name={name} className="size-16 text-xl md:size-20 md:text-2xl" />
            <div className="min-w-0 space-y-1">
              <h1 className="truncate font-clash text-xl font-semibold md:text-2xl">{name}</h1>
              <p className="truncate text-sm text-muted-foreground">@{user.username}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">{plan}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    user.two_factor_enabled ? "bg-success/15 text-success" : "bg-warning-surface text-warning"
                  }`}
                >
                  {user.two_factor_enabled ? "2FA on" : "2FA off"}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/account/settings" className="appOutlineBtn w-auto!">
              Edit profile
            </Link>
            {!isTopTier && (
              <Link to="/account/plans" className="appBtn w-auto!">
                Upgrade plan
              </Link>
            )}
          </div>
        </div>

        <dl className="mt-6 grid gap-x-6 gap-y-4 border-t border-border-light pt-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <Fact label="Email">
            <span className="flex min-w-0 items-center gap-2">
              <span className="truncate">{user.email}</span>
              {user.email_verified ? (
                <span className="shrink-0 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">Verified</span>
              ) : (
                <Link
                  to="/auth/enter-otp"
                  state={{ send: true, from: "/account" }}
                  className="shrink-0 rounded-full bg-warning-surface px-2 py-0.5 text-[11px] font-semibold text-warning hover:underline"
                >
                  Verify
                </Link>
              )}
            </span>
          </Fact>
          <Fact label="Phone">{user.phone || <span className="text-muted-foreground">Not added</span>}</Fact>
          <Fact label="Member since">{date(user.created_at)}</Fact>
          <Fact label="Last sign-in">{date(user.last_login_at)}</Fact>
          <Fact label="Referral code">
            <span className="flex items-center gap-2">
              <code className="font-mono">{user.referral_code}</code>
              <CopyButton text={user.referral_code} />
            </span>
          </Fact>
        </dl>
      </section>

      <section className={`grid gap-3 ${showReferrals ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        <Stat
          to="/account/wallet"
          Icon={WalletIcon}
          label="Wallet balance"
          value={wallet ? usd(wallet.balance.amount) : null}
          note="Add funds or see transactions"
        />
        <Stat
          to="/my-purchase"
          Icon={OrdersIcon}
          label="Orders"
          value={orders ? orders.total.toLocaleString() : null}
          note={orders ? (orders.open ? `${orders.open} in progress` : "None in progress") : " "}
        />
        {showReferrals && (
          <Stat
            to="/referral"
            Icon={ReferralNavIcon}
            label="Referral earnings"
            value={referrals ? usd(referrals.stats.earned.amount) : null}
            note={referrals ? `${referrals.stats.referred} referred · ${usd(referrals.stats.pending.amount)} pending` : " "}
          />
        )}
      </section>

      <section className="rounded-2xl bg-background p-5 md:p-8">
        <h2 className="font-semibold">Your account</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map(({ to, label, hint, Icon }) => (
            <Link
              key={label}
              to={to}
              className="flex items-center gap-3 rounded-xl border border-border-light p-3 transition hover:border-primary"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block font-medium">{label}</span>
                <span className="block truncate text-xs text-muted-foreground">{hint}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 min-w-0">{children}</dd>
    </div>
  )
}

function Stat({
  to,
  Icon,
  label,
  value,
  note,
}: {
  to: string
  Icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | null
  note: string
}) {
  return (
    <Link to={to} className="rounded-2xl bg-background p-5 transition hover:ring-1 hover:ring-primary">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </span>
      <span className="mt-2 block text-2xl font-bold tabular-nums">
        {value ?? <span className="inline-block h-7 w-20 animate-pulse rounded bg-border-light align-middle" />}
      </span>
      <span className="mt-1 block text-xs text-muted-foreground">{note}</span>
    </Link>
  )
}
