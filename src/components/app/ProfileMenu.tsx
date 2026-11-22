import { Link } from "react-router-dom"
import { useTheme } from "@/components/theme-provider"
import { useApp } from "@/context/AppContext"
import {
  LogoutMenuIcon,
  MoonIcon,
  ReferralIcon,
  SettingsIcon,
  SunIcon,
  SupportMenuIcon,
} from "@/components/app/menuIcons"

const ITEM =
  "flex items-center gap-3 rounded-lg px-2 py-3 text-sm text-foreground hover:text-primary md:px-0 md:py-0 md:text-base 2xl:text-lg"

interface ProfileMenuProps {
  onNavigate?: () => void
  onSupport: () => void
  onLogout: () => void
}

/** Contents of the avatar dropdown (desktop) and the profile drawer (mobile). */
export function ProfileMenu({ onNavigate, onSupport, onLogout }: ProfileMenuProps) {
  const { user } = useApp()
  const { theme, setTheme } = useTheme()
  const isLight = theme !== "dark"

  return (
    <div>
      <div className="border-b border-b-border-light px-5 pb-4 pt-16 md:pb-2 md:pl-2 md:pt-2">
        <div className="hidden flex-col items-center gap-2 pb-1 md:flex md:flex-row md:gap-5">
          <h4 className="flex items-center gap-1 text-sm md:text-base">
            {user.full_name}
          </h4>
        </div>
        <p className="textG hidden md:block">{user.email}</p>
        <div className="flex items-center gap-1 md:hidden">
          <div className="">
            <div className="relative">
              <Link to={`/seller/${user.uuid}`} onClick={onNavigate}>
                <img
                  alt="avatar icon"
                  width="40"
                  height="40"
                  className="block aspect-square size-9 min-w-9 shrink-0 rounded-full object-cover"
                  src="/assets/demo-user.png"
                />
              </Link>
            </div>
          </div>
          <div className="flex w-full items-center justify-between gap-2">
            <div className="min-w-0">
              <h4 className="flex items-center gap-1 truncate font-satoshi text-sm font-bold leading-[18px] text-foreground">
                {user.full_name}
              </h4>
              <p className="max-w-40 truncate text-[13px] leading-[1.4] text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-1 px-2 py-3 md:space-y-2 md:p-2 md:pt-2">
        <Link className={ITEM} to="/referral" onClick={onNavigate}>
          <ReferralIcon /> Referral
        </Link>
        <Link className={ITEM} to="/account/account-setting" onClick={onNavigate}>
          <SettingsIcon /> Account settings
        </Link>
        <button
          type="button"
          className={`${ITEM} w-full`}
          onClick={() => {
            onNavigate?.()
            onSupport()
          }}
        >
          <SupportMenuIcon /> Support
        </button>
        <div className="px-2 py-3 md:px-0 md:py-0">
          <div className="flex items-center gap-3">
            <label
              className="toggle size-5 bg-background! text-foreground md:size-5"
              htmlFor="switch"
            >
              <input
                id="switch"
                className="hidden"
                type="checkbox"
                checked={isLight}
                onChange={() => setTheme(isLight ? "dark" : "light")}
              />
              <div className="icon icon--moon size-4 text-foreground md:size-3">
                <MoonIcon />
              </div>
              <div className="icon icon--sun size-4 text-amber-500 md:size-3">
                <SunIcon />
              </div>
            </label>
            <span
              className="cursor-pointer capitalize text-foreground"
              onClick={() => setTheme(isLight ? "dark" : "light")}
            >
              {isLight ? "light mode" : "dark mode"}
            </span>
          </div>
        </div>
        <div className={`${ITEM} cursor-pointer`} onClick={onLogout}>
          <LogoutMenuIcon /> Log Out
        </div>
      </div>
      <div className="px-5 pb-4 md:hidden">
        <Link
          className="appBtn block w-full"
          to="/account/sell-your-account"
          onClick={onNavigate}
        >
          Sell Product
        </Link>
      </div>
    </div>
  )
}
