import { Link } from "react-router-dom"
import { useApp } from "@/context/AppContext"
import { LogoutMenuIcon } from "@/components/app/menuIcons"
import { CodeNavIcon, PlansNavIcon, ProfileIcon, ReferralNavIcon, SettingsNavIcon, SupportNavIcon } from "@/components/app/navIcons"
import { Initials, ThemeToggle } from "@/components/app/nav"
import { devApiEnabled, referralsEnabled, usePublicConfig } from "@/lib/api/config"

const ITEM = "flex items-center gap-3 rounded-lg text-base text-foreground hover:text-primary 2xl:text-lg"

/** The avatar dropdown on wide screens. */
export function ProfileMenu({ onNavigate, onLogout }: { onNavigate?: () => void; onLogout: () => void }) {
  const { user } = useApp()
  const config = usePublicConfig()

  const links = [
    { to: "/account", label: "Profile", Icon: ProfileIcon, show: true },
    { to: "/account/settings", label: "Settings", Icon: SettingsNavIcon, show: true },
    { to: "/account/levels", label: "Levels", Icon: PlansNavIcon, show: true },
    { to: "/account/developer", label: "Developer API", Icon: CodeNavIcon, show: devApiEnabled(config) },
    { to: "/referral", label: "Referral", Icon: ReferralNavIcon, show: referralsEnabled(config) },
    { to: "/account/support", label: "Support", Icon: SupportNavIcon, show: true },
  ]

  return (
    <div className="min-w-60">
      <Link
        to="/account"
        onClick={onNavigate}
        className="flex items-center gap-3 border-b border-b-border-light p-2 pb-3 hover:text-primary"
      >
        <Initials name={user.full_name || user.username} className="size-10 text-sm" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.full_name || user.username}</p>
          <p className="textG truncate">{user.email}</p>
        </div>
      </Link>
      <div className="space-y-2 p-2 pt-3">
        {links
          .filter((l) => l.show)
          .map(({ to, label, Icon }) => (
            <Link key={to} className={ITEM} to={to} onClick={onNavigate}>
              <Icon /> {label}
            </Link>
          ))}
        <ThemeToggle />
        <button type="button" className={`${ITEM} w-full`} onClick={onLogout}>
          <LogoutMenuIcon /> Log out
        </button>
      </div>
    </div>
  )
}
