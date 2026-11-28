import { Link, useLocation } from "react-router-dom"
import { useTheme } from "@/components/theme-provider"
import { MoonIcon, SunIcon } from "@/components/app/menuIcons"
import {
  BoostIcon,
  CodeNavIcon,
  EsimIcon,
  GiftcardIcon,
  HomeIcon,
  LogsIcon,
  OrdersIcon,
  PlansNavIcon,
  ProfileIcon,
  ProxyIcon,
  ReferralNavIcon,
  RentalIcon,
  SettingsNavIcon,
  SimIcon,
  SmsIcon,
  SupportNavIcon,
  TutorialsNavIcon,
  WalletIcon,
} from "@/components/app/navIcons"
import {
  devApiEnabled,
  logsEnabled,
  referralsEnabled,
  rentalsEnabled,
  serviceState,
  tutorialsEnabled,
  usePublicConfig,
  type PublicConfig,
  type SoonService,
} from "@/lib/api/config"

export interface NavItem {
  to: string
  label: string
  Icon: React.ComponentType<{ className?: string }>
  /** Extra paths that should highlight this item. */
  also?: string[]
  /** Also highlighted on pages below `to`. */
  nested?: boolean
  /** Hidden when switched off; a "Soon" badge while coming soon. */
  service?: SoonService
  /** Shown only when this returns true. */
  when?: (c: PublicConfig | null) => boolean
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

/** The signed-in app's menu: the desktop sidebar and the phone drawer. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Services",
    items: [
      { to: "/home", label: "Home", Icon: HomeIcon },
      { to: "/logs", label: "Verified Social Media Accounts", Icon: LogsIcon, when: logsEnabled },
      { to: "/sms-service", label: "SMS Service", Icon: SmsIcon },
      { to: "/rentals", label: "Number Rentals", Icon: RentalIcon, when: rentalsEnabled },
      { to: "/boost", label: "Boost", Icon: BoostIcon },
      { to: "/sim", label: "Data & Airtime", Icon: SimIcon },
      { to: "/esim", label: "eSIM", Icon: EsimIcon, also: ["/esim/compatibility"], service: "esim" },
      { to: "/proxy", label: "Proxy", Icon: ProxyIcon, service: "proxy" },
      { to: "/giftcards", label: "Giftcard", Icon: GiftcardIcon, service: "giftcards" },
    ],
  },
  {
    label: "Money",
    items: [
      { to: "/account/wallet", label: "Wallet", Icon: WalletIcon },
      { to: "/my-purchase", label: "Orders", Icon: OrdersIcon, also: ["/orders"], nested: true },
    ],
  },
  {
    label: "Account",
    items: [
      { to: "/account", label: "Profile", Icon: ProfileIcon },
      { to: "/referral", label: "Referral", Icon: ReferralNavIcon, when: referralsEnabled },
      { to: "/account/levels", label: "Levels", Icon: PlansNavIcon },
      { to: "/account/developer", label: "Developer API", Icon: CodeNavIcon, when: devApiEnabled },
      { to: "/account/support", label: "Support", Icon: SupportNavIcon },
      { to: "/tutorials", label: "Tutorials", Icon: TutorialsNavIcon, when: tutorialsEnabled },
      { to: "/account/settings", label: "Settings", Icon: SettingsNavIcon },
    ],
  },
]

export const isActive = (pathname: string, item: { to: string; also?: string[]; nested?: boolean }) =>
  [item.to, ...(item.also ?? [])].some((p) => pathname === p) ||
  (!!item.nested && pathname.startsWith(`${item.to}/`))

/** The menu, grouped, with switched-off items removed. */
export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const config = usePublicConfig()

  return (
    <nav className="flex w-full flex-col gap-4">
      {NAV_GROUPS.map((group) => {
        const items = group.items.filter((item) => {
          if (item.when && !item.when(config)) return false
          return !item.service || serviceState(config, item.service) !== "off"
        })
        if (items.length === 0) return null
        return (
          <div key={group.label} className="flex w-full flex-col">
            <p className="px-5 pb-1 font-satoshi text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
              {group.label}
            </p>
            {items.map((item) => {
              const soon = item.service ? serviceState(config, item.service) === "soon" : false
              const active = isActive(pathname, item)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-[46px] w-full items-center justify-between rounded-[200px] px-5 py-2 ${
                    active ? "bg-primary text-white" : "text-secondary-foreground hover:bg-destructive-surface"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <item.Icon />
                    <span className="font-satoshi text-sm font-medium">{item.label}</span>
                  </span>
                  {soon && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-satoshi text-[10px] leading-none font-bold tracking-wide uppercase ${
                        active ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
                      }`}
                    >
                      Soon
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        )
      })}
    </nav>
  )
}

/** Up to two initials from a name or username; there are no profile photos. */
export function initialsOf(name: string | null | undefined, fallback = "?"): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return fallback
  const letters = words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[words.length - 1][0]
  return letters.toUpperCase()
}

export function Initials({
  name,
  className = "size-9 text-sm",
}: {
  name: string | null | undefined
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary/15 font-satoshi font-bold text-primary ${className}`}
    >
      {initialsOf(name)}
    </span>
  )
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const isLight = theme !== "dark"
  const flip = () => setTheme(isLight ? "dark" : "light")

  return (
    <div className="flex items-center gap-3">
      <label className="toggle size-5 bg-background! text-foreground md:size-5" htmlFor="theme-switch">
        <input id="theme-switch" className="hidden" type="checkbox" checked={isLight} onChange={flip} />
        <div className="icon icon--moon size-4 text-foreground md:size-3">
          <MoonIcon />
        </div>
        <div className="icon icon--sun size-4 text-amber-500 md:size-3">
          <SunIcon />
        </div>
      </label>
      <button type="button" className="text-foreground capitalize" onClick={flip}>
        {isLight ? "light mode" : "dark mode"}
      </button>
    </div>
  )
}
