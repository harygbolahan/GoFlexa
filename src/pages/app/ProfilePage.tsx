import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Initials } from "@/components/app/nav"
import {
  CodeNavIcon,
  OrdersIcon,
  PlansNavIcon,
  ReferralNavIcon,
  SupportNavIcon,
  WalletIcon,
} from "@/components/app/navIcons"
import { useApp } from "@/context/AppContext"
import { useAuth } from "@/context/AuthContext"
import { devApiEnabled, referralsEnabled, usePublicConfig } from "@/lib/api/config"
import { ordersApi } from "@/lib/api/orders"
import { referralsApi, type ReferralSummary } from "@/lib/api/referrals"
import { CopyButton } from "@/pages/app/developer/CopyButton"

const usd = (amount: string | number) =>
  `$${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

interface OrderCounts {
  total: number
  open: number
}

/**
 * /account: who you are, your plan, your numbers at a glance, and the way to
 * everything else. Editing the profile and security live behind "Edit profile"
 * (its tabs), so they aren't repeated here.
 */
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
  const discount = Number(user.level.discount_pct)
  const levelHint = discount > 0 ? `${discount}% off every service` : "Spend more, pay less"

  const shortcuts = [
    { to: "/account/levels", label: "Levels", hint: levelHint, Icon: PlansNavIcon, show: true },
    { to: "/account/developer", label: "Developer API", hint: "Buy from your own code", Icon: CodeNavIcon, show: devApiEnabled(config) },
    { to: "/account/support", label: "Support", hint: "Help with an order or deposit", Icon: SupportNavIcon, show: true },
  ].filter((s) => s.show)

  return (
    <div className="space-y-2.5 md:space-y-4">
      <section className="rounded-2xl bg-background p-3 md:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-3 md:gap-4">
            <Initials name={name} className="size-12 text-base md:size-20 md:text-2xl" />
            <div className="min-w-0 space-y-0.5">
              <h1 className="truncate font-clash text-lg leading-tight font-semibold md:text-2xl">{name}</h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                <span className="truncate">@{user.username}</span>
                <Link
                  to="/account/levels"
                  className="rounded-full bg-primary/10 px-2 py-px text-[11px] font-semibold text-primary hover:bg-primary/15"
                >
                  {user.level.name}
                  {discount > 0 && ` · ${discount}% off`}
                </Link>
                <span
                  className={`rounded-full px-2 py-px text-[11px] font-semibold ${
                    user.two_factor_enabled ? "bg-success/15 text-success" : "bg-warning-surface text-warning"
                  }`}
                >
                  {user.two_factor_enabled ? "2FA on" : "2FA off"}
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 md:flex md:flex-wrap">
            <Link to="/account/settings" className="appOutlineBtn w-full! py-1.5! text-[13px]! md:w-auto! md:py-2! md:text-sm!">
              Edit profile
            </Link>
            <Link to="/account/levels" className="appBtn w-full! py-1.5! text-[13px]! md:w-auto! md:py-2! md:text-sm!">
              See my level
            </Link>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 border-t border-border-light pt-3 text-sm">
          <span className="text-xs text-muted-foreground">Referral code</span>
          <code className="font-mono">{user.referral_code}</code>
          <CopyButton text={user.referral_code} className="appOutlineBtn w-auto! px-2.5! py-0.5! text-[11px]!" />
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:gap-3">
        <Stat
          to="/account/wallet"
          Icon={WalletIcon}
          label="Wallet"
          value={wallet ? usd(wallet.balance.amount) : null}
          note="Add funds"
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
            note={referrals ? `${referrals.stats.referred} referred` : " "}
            className="col-span-2 sm:col-span-1"
          />
        )}
      </section>

      <section className="rounded-2xl bg-background p-3 md:p-6">
        <h2 className="font-semibold">Your account</h2>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map(({ to, label, hint, Icon }) => (
            <Link
              key={label}
              to={to}
              className="flex items-center gap-3 rounded-xl border border-border-light p-2.5 transition hover:border-primary md:p-3"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary md:size-10">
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

function Stat({
  to,
  Icon,
  label,
  value,
  note,
  className = "",
}: {
  to: string
  Icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | null
  note: string
  className?: string
}) {
  return (
    <Link to={to} className={`min-w-0 rounded-2xl border border-border-light bg-background p-3 transition hover:border-primary ${className}`}>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5 shrink-0" />
        <span className="truncate">{label}</span>
      </span>
      <span className="block text-lg leading-tight font-bold tabular-nums">
        {value ?? <span className="inline-block h-6 w-16 animate-pulse rounded bg-border-light align-middle" />}
      </span>
      <span className="block truncate text-[11px] text-muted-foreground">{note}</span>
    </Link>
  )
}
