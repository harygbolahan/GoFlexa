import { BrandLogo } from "@/components/BrandLogo"
import { useEffect, useState } from "react"
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom"
import { Moon, Sun } from "lucide-react"
import { toast } from "react-toastify"
import { useAuth } from "@/context/AuthContext"
import { useApp } from "@/context/AppContext"
import { useTheme } from "@/components/theme-provider"
import { Popover } from "@/components/app/Popover"
import { ProfileMenu } from "@/components/app/ProfileMenu"
import { NotificationPrompt } from "@/components/app/NotificationPrompt"
import { NotificationsBell } from "@/components/app/NotificationsBell"
import { VerifyEmailBanner } from "@/components/app/VerifyEmailBanner"
import { CloseIcon } from "@/components/app/menuIcons"
import { LogoutIcon } from "@/components/app/navIcons"
import { Initials, NavLinks, ThemeToggle } from "@/components/app/nav"
import {
  AccountActive,
  AccountInactive,
  Nav0Active,
  Nav0Inactive,
  Nav2Active,
  Nav2Inactive,
  ReferralActive,
  ReferralInactive,
  TutorialsActive,
  TutorialsInactive,
} from "@/components/app/bottomNavIcons"
import { BarsIcon, ChevronIcon, FabIcon, SupportIcon } from "@/components/app/shellIcons"
import { referralsEnabled, tutorialsEnabled, usePublicConfig } from "@/lib/api/config"

const SUPPORT_PATH = "/account/support"

const BOTTOM_NAV = [
  { to: "/home", label: "Home", Active: Nav0Active, Inactive: Nav0Inactive, match: ["/home"] },
  { to: "/my-purchase", label: "Orders", Active: Nav2Active, Inactive: Nav2Inactive, match: ["/my-purchase", "/orders"] },
  { to: "/tutorials", label: "Tutorials", Active: TutorialsActive, Inactive: TutorialsInactive, match: ["/tutorials"] },
  { to: "/referral", label: "Referral", Active: ReferralActive, Inactive: ReferralInactive, match: ["/referral"] },
  { to: "/account", label: "Account", Active: AccountActive, Inactive: AccountInactive, match: ["/account"] },
]

/** A single order's page. */
const isOrderPage = (pathname: string) => pathname.startsWith("/my-purchase/")

/** Account is active on every account page, the wallet included. */
const bottomActive = (pathname: string, item: (typeof BOTTOM_NAV)[number]) =>
  item.to === "/account"
    ? pathname === "/account" || pathname.startsWith("/account/")
    : item.match.includes(pathname) || (item.to === "/my-purchase" && isOrderPage(pathname))

/**
 * Pages that draw their own title bar with a back button on phones, so the
 * shell's header is hidden there (all other pages show it).
 */
const OWN_MOBILE_BAR = [
  "/tutorials",
  "/sms-service",
  "/boost",
  "/sim",
  "/logs",
  "/esim",
  "/esim/compatibility",
  "/proxy",
  "/giftcards",
  "/account/wallet",
  "/my-purchase",
  "/virtual-card",
  "/verification",
]

function HeaderActions({ onLogout }: { onLogout: () => void }) {
  const { user } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)
  const name = user.full_name || user.username
  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"

  return (
    <>
      <div className="flex items-center gap-4 lg:gap-6">
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Light mode" : "Dark mode"}
          className="flex size-8 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
        >
          {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
        <Link to={SUPPORT_PATH} aria-label="Support" className="relative lg:hidden">
          <SupportIcon />
        </Link>
        <NotificationsBell />
      </div>
      <Link to="/account" aria-label="Your profile" className="md:hidden">
        <Initials name={name} className="size-8 text-xs" />
      </Link>
      <div className="hidden md:block">
        <Popover
          placement="bottomRight"
          className="relative flex cursor-pointer items-center md:gap-2"
          open={menuOpen}
          onOpenChange={setMenuOpen}
          content={<ProfileMenu onNavigate={() => setMenuOpen(false)} onLogout={onLogout} />}
        >
          <Initials name={name} className="size-9 text-sm" />
          <span style={{ transform: menuOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }}>
            <ChevronIcon className="text-xs text-foreground md:text-sm" />
          </span>
        </Popover>
      </div>
    </>
  )
}

/**
 * `sidebar`  – the signed-in shell: left menu on desktop, header on phones unless the page draws its own bar
 * `plain`    – header-only shell; header hidden on phones (marketplace mock pages)
 * `header`   – header-only shell; header always visible (mock pages)
 */
export type LayoutVariant = "sidebar" | "plain" | "header"

export function AppLayout({ variant = "sidebar" }: { variant?: LayoutVariant }) {
  const sidebar = variant === "sidebar"
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const config = usePublicConfig()
  /** The Referral and Tutorials tabs show only while an admin has them switched on. */
  const bottomItems = BOTTOM_NAV.filter(
    (item) =>
      (item.to !== "/referral" || referralsEnabled(config)) && (item.to !== "/tutorials" || tutorialsEnabled(config))
  )
  const { signOut } = useAuth()
  const { user } = useApp()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [promptOpen, setPromptOpen] = useState(false)

  const logout = () => {
    signOut()
    setDrawerOpen(false)
    toast.success("Logged out successfully")
    navigate("/auth/sign-in", { replace: true })
  }

  // Close the mobile drawer on navigation (including Back) and scroll to top.
  const [seenPath, setSeenPath] = useState(pathname)
  if (seenPath !== pathname) {
    setSeenPath(pathname)
    setDrawerOpen(false)
  }
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // "Turn on notifications" prompt: only when the browser can still be asked
  // (permission "default"), and after "Not now" stay quiet for 30 days.
  useEffect(() => {
    if (typeof Notification === "undefined" || Notification.permission !== "default") return
    const last = Number(localStorage.getItem("acct.notifPrompt") ?? 0)
    if (Date.now() - last < 30 * 24 * 3600 * 1000) return
    const t = setTimeout(() => setPromptOpen(true), 3500)
    return () => clearTimeout(t)
  }, [])

  const closePrompt = () => {
    localStorage.setItem("acct.notifPrompt", String(Date.now()))
    setPromptOpen(false)
  }

  const enableNotifications = async () => {
    closePrompt()
    const result = await Notification.requestPermission()
    if (result === "granted") toast.success("Notifications enabled")
  }

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [drawerOpen])

  const hideHeaderOnPhones = sidebar && (OWN_MOBILE_BAR.includes(pathname) || isOrderPage(pathname))

  const headerEl = (
    <header
      className={`z-50 flex h-14 items-center border-border bg-background backdrop-blur-sm md:border-b md:bg-background/50 md:backdrop-blur-xl lg:h-[72px] ${sidebar ? "sticky top-0" : "fixed top-0 w-full"} ${hideHeaderOnPhones ? "max-md:hidden" : ""}`}
    >
      <div className="acct-container flex w-full items-center justify-between px-4 xl:px-6 2xl:max-w-[1440px]">
        <div className="hidden items-center lg:flex">
          <Link className="flex items-center gap-1 md:gap-0.5" to="/home">
            <BrandLogo className="h-6 sm:h-8 xl:h-10" />
          </Link>
        </div>
        <div className="hidden items-center gap-5 lg:flex">
          <HeaderActions onLogout={logout} />
        </div>
        <div className="flex w-full items-center justify-between gap-2 lg:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="flex size-8 shrink-0 items-center justify-start"
            >
              <BarsIcon className="svg-inline--fa fa-bars size-[18px] text-foreground" />
            </button>
            <Link to="/home" className="flex min-w-0 items-center">
              <BrandLogo className="h-6 max-w-full object-contain object-left" />
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <HeaderActions onLogout={logout} />
          </div>
        </div>
      </div>
    </header>
  )

  const bottomNav = (
    <div className="fixed bottom-0 left-0 z-40 w-full md:hidden">
      <div className="flex items-center justify-between bg-background px-5 py-4 shadow-[0px_-2px_80.7px_0px_rgba(200,209,212,0.25)] min-[375px]:px-6">
        {bottomItems.map((item) => {
          const active = bottomActive(pathname, item)
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 ${active ? "font-bold text-primary" : "font-medium text-muted-foreground"}`}
            >
              {active ? <item.Active className="h-5 w-5" /> : <item.Inactive className="h-5 w-5" />}
              <span className="text-xs">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )

  return (
    <>
      <main className="font-satoshi text-foreground">
        {sidebar ? (
          <div className="min-h-screen w-full bg-background lg:bg-secondary">
            {headerEl}
            <div className="layout flex gap-5">
              <div className="sticky top-28 z-20 flex max-h-[calc(100vh-136px)] w-[22%] shrink-0 flex-col items-start gap-4 overflow-y-auto bg-background p-4 max-lg:hidden">
                <NavLinks />
                <button
                  type="button"
                  onClick={logout}
                  className="flex h-[46px] w-full shrink-0 items-center rounded-[200px] px-5 py-2 text-destructive hover:bg-destructive/10"
                >
                  <span className="flex items-center gap-1.5">
                    <LogoutIcon />
                    <span className="font-satoshi text-sm font-medium">Log out</span>
                  </span>
                </button>
              </div>
              <div className="sticky top-28 z-20 h-[calc(100vh-136px)] w-[1px] bg-border max-lg:hidden" />
              <main className="shell-main min-w-0 flex-1 lg:pl-2">
                <VerifyEmailBanner />
                <Outlet />
              </main>
            </div>
            {bottomNav}
          </div>
        ) : (
          <>
            {variant === "plain" ? <div className="max-md:hidden">{headerEl}</div> : headerEl}
            <main
              className={`min-h-screen bg-background lg:bg-secondary lg:pt-16 ${variant === "plain" ? "md:pt-14" : "pt-14"}`}
            >
              <div className="acct-container 2xl:max-w-[1440px]">
                <VerifyEmailBanner className="mx-0" />
              </div>
              <Outlet />
            </main>
            {bottomNav}
          </>
        )}
      </main>

      <Link
        to={SUPPORT_PATH}
        aria-label="Support"
        className="fixed right-6 bottom-6 z-40 hidden size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-200 hover:scale-105 lg:flex"
      >
        <FabIcon className="size-6" />
      </Link>

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-y-0 left-0 z-[1000] flex h-full w-full animate-slide-in-left flex-col overflow-y-auto border-none bg-background shadow-lg outline-none"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border-light px-5 py-3">
            <Link to="/account" className="flex min-w-0 items-center gap-3" onClick={() => setDrawerOpen(false)}>
              <Initials name={user.full_name || user.username} className="size-10 text-sm" />
              <span className="min-w-0">
                <span className="block truncate font-bold">{user.full_name || user.username}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{user.email}</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="flex size-[41px] shrink-0 items-center justify-center rounded-full border border-border-light bg-background outline-none"
            >
              <CloseIcon />
              <span className="sr-only">Close</span>
            </button>
          </div>
          <div className="space-y-4 px-2 py-4">
            <NavLinks onNavigate={() => setDrawerOpen(false)} />
            <div className="px-5 py-2">
              <ThemeToggle />
            </div>
            <button
              type="button"
              onClick={logout}
              className="flex h-[46px] w-full items-center rounded-[200px] px-5 py-2 text-destructive hover:bg-destructive/10"
            >
              <span className="flex items-center gap-1.5">
                <LogoutIcon />
                <span className="font-satoshi text-sm font-medium">Log out</span>
              </span>
            </button>
          </div>
        </div>
      )}

      <NotificationPrompt
        open={promptOpen}
        onClose={closePrompt}
        onEnable={() => void enableNotifications()}
      />
    </>
  )
}
