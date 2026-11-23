import { BrandLogo } from "@/components/BrandLogo"
import { useEffect, useState } from "react"
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { useAuth } from "@/context/AuthContext"
import { useApp } from "@/context/AppContext"
import { serviceState, usePublicConfig, type SoonService } from "@/lib/api/config"
import { Popover } from "@/components/app/Popover"
import { ProfileMenu } from "@/components/app/ProfileMenu"
import { NotificationPrompt } from "@/components/app/NotificationPrompt"
import { VerifyEmailBanner } from "@/components/app/VerifyEmailBanner"
import { BellOffIcon, CloseIcon } from "@/components/app/menuIcons"
import {
  // AdsIcon,
  BoostIcon,
  EsimIcon,
  GiftcardIcon,
  HomeIcon,
  LogoutIcon,
  // MarketplaceIcon,
  OrdersIcon,
  // PremiumIcon,
  ProxyIcon,
  SimIcon,
  SmsIcon,
  // VirtualCardIcon,
  WalletIcon,
} from "@/components/app/navIcons"
import {
  Nav0Active,
  Nav0Inactive,
  Nav1Active,
  Nav1Inactive,
  Nav2Active,
  Nav2Inactive,
  Nav3Active,
  Nav3Inactive,
} from "@/components/app/bottomNavIcons"
import {
  BarsIcon,
  BellIcon,
  CartIcon,
  ChevronIcon,
  FabIcon,
  SupportIcon,
} from "@/components/app/shellIcons"

export const SUPPORT_URL = "https://t.me/goflexa"

interface NavItem {
  to: string
  label: string
  Icon: React.ComponentType<{ className?: string }>
  hot?: boolean
  /** Extra paths that should highlight this item. */
  also?: string[]
  /** Hidden when switched off; a "Soon" badge while coming soon. */
  service?: SoonService
}

const NAV: NavItem[] = [
  { to: "/home", label: "Home", Icon: HomeIcon },
  // { to: "/marketplace", label: "Marketplace", Icon: MarketplaceIcon },
  { to: "/sms-service", label: "SMS Service", Icon: SmsIcon },
  { to: "/boost", label: "Boost", Icon: BoostIcon },
  // {
  //   to: "/virtual-card",
  //   label: "Virtual card",
  //   Icon: VirtualCardIcon,
  //   hot: true,
  // },
  // { to: "/verification", label: "Premium", Icon: PremiumIcon },
  { to: "/sim", label: "Data", Icon: SimIcon },
  { to: "/esim", label: "eSIM", Icon: EsimIcon, also: ["/esim/compatibility"], service: "esim" },
  { to: "/proxy", label: "Proxy", Icon: ProxyIcon, service: "proxy" },
  { to: "/giftcards", label: "Giftcard", Icon: GiftcardIcon, service: "giftcards" },
  { to: "/account/wallet", label: "Wallet", Icon: WalletIcon },
  { to: "/my-purchase", label: "Orders", Icon: OrdersIcon, also: ["/orders"] },
  // { to: "/my-ads", label: "Ads", Icon: AdsIcon },
]

const BOTTOM_NAV = [
  { to: "/home", label: "Home", Active: Nav0Active, Inactive: Nav0Inactive },
  {
    to: "/marketplace",
    label: "Market",
    Active: Nav1Active,
    Inactive: Nav1Inactive,
  },
  {
    to: "/my-purchase",
    label: "My Purchase",
    Active: Nav2Active,
    Inactive: Nav2Inactive,
  },
  {
    to: "/account/wallet",
    label: "Wallet",
    Active: Nav3Active,
    Inactive: Nav3Inactive,
  },
]

const isActive = (pathname: string, item: { to: string; also?: string[] }) =>
  [item.to, ...(item.also ?? [])].some((p) => pathname === p)

function CartContent() {
  const { cart, removeFromCart } = useApp()
  const navigate = useNavigate()
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0)

  return (
    <div className="max-h-[60dvh] w-80 overflow-y-auto">
      <div className="max-w-full divide-y md:max-w-80 md:min-w-80">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 p-4 text-zinc">
            <img
              alt="country icon"
              width="80"
              height="80"
              className="size-20 object-contain"
              src="/assets/icons/empty-cart.png"
            />
            Shopping cart is empty
          </div>
        ) : (
          <>
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-3">
                <img
                  alt=""
                  className="size-12 shrink-0 rounded-lg object-cover"
                  src={item.image ?? "/assets/demo-user.png"}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.quantity} × ${item.price.toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Remove from cart"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => removeFromCart(item.id)}
                >
                  <CloseIcon className="size-4" />
                </button>
              </div>
            ))}
            <div className="pt-3">
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total</span>
                <span className="font-bold text-foreground">
                  ${total.toFixed(2)}
                </span>
              </div>
              <button
                type="button"
                className="appBtn w-full"
                onClick={() => navigate("/checkout")}
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function NotificationsContent() {
  const { notifications, markAllRead } = useApp()

  return (
    <div className="h-[50dvh] md:max-h-[50dvh]">
      <div className="h-full w-full divide-y overflow-y-auto pt-2 pr-3 md:max-w-80">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 p-4 text-zinc">
            <BellOffIcon />
            No notification found
          </div>
        ) : (
          <>
            <div className="flex justify-end pb-2">
              <button
                type="button"
                className="text-xs text-primary hover:underline"
                onClick={markAllRead}
              >
                Mark all as read
              </button>
            </div>
            {notifications.map((n) => (
              <div key={n.id} className="py-3">
                <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                  {!n.read && (
                    <span className="size-1.5 rounded-full bg-primary" />
                  )}
                  {n.title}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}

function HeaderActions({
  onSupport,
  onLogout,
}: {
  onSupport: () => void
  onLogout: () => void
}) {
  const { user, cartCount, notifications } = useApp()
  const unread = notifications.filter((n) => !n.read).length
  const [menuOpen, setMenuOpen] = useState(false)

  const avatar = (
    <div className="relative">
      <Link to={`/seller/${user.uuid}`}>
        <img
          alt="avatar icon"
          width="40"
          height="40"
          className="block aspect-square size-7 shrink-0 rounded-full object-cover md:size-9"
          src="/assets/demo-user.png"
        />
      </Link>
    </div>
  )

  return (
    <>
      <div className="flex items-center gap-4 lg:gap-6">
        <button
          type="button"
          aria-label="Support"
          className="relative lg:hidden"
          onClick={onSupport}
        >
          <SupportIcon />
        </button>
        <Popover placement="bottomRight" content={<CartContent />}>
          <CartIcon className="size-5 text-foreground lg:size-6" />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
              {cartCount}
            </span>
          )}
        </Popover>
        <Popover placement="bottom" content={<NotificationsContent />}>
          <BellIcon className="size-5 text-foreground lg:size-6" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 size-2 rounded-full bg-primary" />
          )}
        </Popover>
      </div>
      <div className="md:hidden">{avatar}</div>
      <div className="hidden md:block">
        <Popover
          placement="bottomRight"
          className="relative flex cursor-pointer items-center md:gap-2"
          open={menuOpen}
          onOpenChange={setMenuOpen}
          content={
            <ProfileMenu
              onNavigate={() => setMenuOpen(false)}
              onSupport={onSupport}
              onLogout={onLogout}
            />
          }
        >
          <div className="">{avatar}</div>
          <span
            style={{
              transform: menuOpen ? "rotate(180deg)" : "none",
              transition: "transform .2s",
            }}
          >
            <ChevronIcon className="text-xs text-foreground md:text-sm" />
          </span>
        </Popover>
      </div>
    </>
  )
}

/**
 * `sidebar`  – marketplace shell with the left nav (header hidden on mobile except /home)
 * `plain`    – header-only shell; header hidden on mobile (pages bring their own title bar)
 * `header`   – header-only shell; header always visible
 */
export type LayoutVariant = "sidebar" | "plain" | "header"

export function AppLayout({
  variant = "sidebar",
}: {
  variant?: LayoutVariant
}) {
  const sidebar = variant === "sidebar"
  const { pathname } = useLocation()
  const config = usePublicConfig()
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [promptOpen, setPromptOpen] = useState(false)

  const openSupport = () => window.open(SUPPORT_URL, "_blank", "noopener")
  const logout = () => {
    signOut()
    setDrawerOpen(false)
    toast.success("Logged out successfully")
    navigate("/auth/sign-in", { replace: true })
  }

  // Close the mobile drawer on navigation and scroll to top.
  useEffect(() => {
    setDrawerOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  // "Turn on notifications" prompt, shown once a day.
  useEffect(() => {
    const KEY = "acct.notifPrompt"
    const last = Number(localStorage.getItem(KEY) ?? 0)
    if (Date.now() - last < 24 * 3600 * 1000) return
    const t = setTimeout(() => setPromptOpen(true), 3500)
    return () => clearTimeout(t)
  }, [])

  const closePrompt = () => {
    localStorage.setItem("acct.notifPrompt", String(Date.now()))
    setPromptOpen(false)
  }

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [drawerOpen])

  const headerEl = (
    <header
      className={`z-50 flex h-14 items-center border-border bg-background backdrop-blur-sm md:border-b md:bg-background/50 md:backdrop-blur-xl lg:h-[72px] ${sidebar ? "sticky top-0" : "fixed top-0 w-full"} ${sidebar && pathname !== "/home" ? "max-md:hidden" : ""}`}
    >
      <div className="acct-container flex w-full items-center justify-between px-4 xl:px-6 2xl:max-w-[1440px]">
        <div className="hidden items-center lg:flex">
          <div>
            <Link className="flex items-center gap-1 md:gap-0.5" to="/home">
              <BrandLogo className="h-6 sm:h-8 xl:h-10" />
            </Link>
          </div>
        </div>
        <div className="hidden items-center gap-5 lg:flex">
          <HeaderActions onSupport={openSupport} onLogout={logout} />
        </div>
        <div className="flex w-full items-center justify-between gap-2 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <BarsIcon className="svg-inline--fa fa-bars size-[18px] text-foreground" />
            </button>
          </div>
          <div className="flex items-center gap-4">
            <HeaderActions onSupport={openSupport} onLogout={logout} />
          </div>
        </div>
      </div>
    </header>
  )
  const bottomNav = (
    <div className="fixed bottom-0 left-0 z-40 w-full md:hidden">
      <div className="flex items-center justify-between bg-background px-6 py-4 shadow-[0px_-2px_80.7px_0px_rgba(200,209,212,0.25)]">
        {BOTTOM_NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`flex flex-col items-center gap-1 ${
              isActive(pathname, item)
                ? "font-bold text-primary"
                : "font-medium text-muted-foreground"
            }`}
          >
            {isActive(pathname, item) ? (
              <item.Active className="h-5 w-5" />
            ) : (
              <item.Inactive className="h-5 w-5" />
            )}
            <span className="text-xs">{item.label}</span>
          </Link>
        ))}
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
              <div className="sticky top-28 z-20 flex h-fit w-[22%] shrink-0 flex-col items-start overflow-y-auto bg-background p-4 max-lg:hidden">
                <div className="flex w-full flex-col items-start">
                  {NAV.map((item) => {
                    const state = item.service ? serviceState(config, item.service) : "live"
                    if (state === "off") return null
                    const active = isActive(pathname, item)
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`flex h-[52px] w-full items-center justify-between rounded-[200px] px-5 py-2.5 ${
                          active
                            ? "bg-primary text-white"
                            : "text-secondary-foreground hover:bg-destructive-surface"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <item.Icon />
                          <span className="font-satoshi text-sm font-medium">
                            {item.label}
                          </span>
                        </span>
                        {state === "soon" && (
                          <span
                            className={`rounded-full px-2 py-0.5 font-satoshi text-[10px] leading-none font-bold tracking-wide uppercase ${
                              active ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
                            }`}
                          >
                            Soon
                          </span>
                        )}
                        {item.hot && (
                          <span className="inline-flex items-center gap-0.5 rounded-[2px] bg-primary px-1 py-0.5 font-satoshi text-[8px] leading-none font-bold tracking-tight text-primary-foreground uppercase">
                            <svg
                              stroke="currentColor"
                              fill="currentColor"
                              strokeWidth="0"
                              viewBox="0 0 448 512"
                              className="size-[7px]"
                              height="1em"
                              width="1em"
                            >
                              <path d="M159.3 5.4c7.8-7.3 19.9-7.2 27.7 .1c27.6 25.9 53.5 53.8 77.7 84c11-14.4 23.5-30.1 37-42.9c7.9-7.4 20.1-7.4 28 .1c34.6 33 63.9 76.6 84.5 118c20.3 40.8 33.8 82.5 33.8 111.9C448 404.2 348.2 512 224 512C98.4 512 0 404.1 0 276.5c0-38.4 17.8-85.3 45.4-131.7C73.3 97.7 112.7 48.6 159.3 5.4zM225.7 416c25.3 0 47.7-7 68.8-21c42.1-29.4 53.4-88.2 28.1-134.4c-4.5-9-16-9.6-22.5-2l-25.2 29.3c-6.6 7.6-18.5 7.4-24.7-.5c-16.5-21-46-58.5-62.8-79.8c-6.3-8-18.3-8.1-24.7-.1c-33.8 42.5-50.8 69.3-50.8 99.4C112 375.4 162.6 416 225.7 416z" />
                            </svg>
                            Hot
                          </span>
                        )}
                      </Link>
                    )
                  })}
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="flex h-[52px] w-full items-center justify-between rounded-[200px] px-5 py-2.5 text-destructive hover:bg-destructive/10 active:bg-primary active:text-white"
                >
                  <span className="flex items-center gap-1.5">
                    <LogoutIcon />
                    <span className="font-satoshi text-sm font-medium">
                      Log out
                    </span>
                  </span>
                </button>
              </div>
              <div className="sticky top-28 z-20 h-[calc(100vh-136px)] w-[1px] bg-border max-lg:hidden" />
              <main className="min-w-0 flex-1 lg:pl-2">
                <VerifyEmailBanner />
                <Outlet />
              </main>
            </div>
            {bottomNav}
          </div>
        ) : (
          <>
            {variant === "plain" ? (
              <div className="max-md:hidden">{headerEl}</div>
            ) : (
              headerEl
            )}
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

      <button
        type="button"
        aria-label="Support"
        onClick={openSupport}
        className="fixed right-6 bottom-6 z-40 hidden size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-200 hover:scale-105 lg:flex"
      >
        <FabIcon className="size-6" />
      </button>

      {drawerOpen && (
        <div
          role="dialog"
          aria-label="Profile menu"
          className="fixed inset-y-0 left-0 z-[1000] flex h-full w-full animate-slide-in-left flex-col overflow-y-auto border-none bg-background shadow-lg outline-none"
        >
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="absolute top-[11px] left-5 flex size-[41px] items-center justify-center rounded-full border border-border-light bg-background outline-none"
          >
            <CloseIcon />
            <span className="sr-only">Close</span>
          </button>
          <ProfileMenu
            onNavigate={() => setDrawerOpen(false)}
            onSupport={openSupport}
            onLogout={logout}
          />
        </div>
      )}

      <NotificationPrompt
        open={promptOpen}
        onClose={closePrompt}
        onEnable={() => {
          closePrompt()
          toast.success("Notifications enabled")
        }}
      />
    </>
  )
}
