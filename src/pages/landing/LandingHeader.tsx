import { Link } from "react-router-dom"
import { useState } from "react"
import { useTheme } from "@/components/theme-provider"
import { I_1c9e01a, I_49ace69 } from "@/components/icons/gen"

const ACTIVE = "font-bold text-PortlandOrange"

export function LandingHeader({
  onOpenApp,
  active = "home",
}: {
  onOpenApp: () => void
  active?: "home" | "merchant" | null
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark")

  return (
    <>
      <header className="fixed top-5 left-0 z-50 w-full px-4 md:top-10 lg:top-12.5 lg:px-6">
        <section className="bx-shadow-1 relative container mx-auto flex h-mobile-header-height items-center justify-between rounded-[500px] bg-white px-3.5 lg:h-header-height lg:px-6 dark:border dark:border-Dark dark:bg-RangoonGreen dark:shadow-none">
          <Link className="flex items-center gap-0.5" id="mobile-logo" to="/">
            <img
              alt="GoFlexa logo"
              width="36"
              height="36"
              className="size-[26.35px] lg:size-9"
              src="/assets/goflexa-logo.svg"
            />
            <span className="text-sm font-bold lg:text-[1.23125rem]">
              GoFlexa
            </span>
          </Link>
          <nav className="hidden items-center gap-7.5 text-lg font-medium lg:flex">
            <Link className={active === "home" ? ACTIVE : ""} to="/">
              Home
            </Link>
            <a className="" href="/#features">
              Features
            </a>
            <a className="" href="/#how-it-works">
              How it Works
            </a>
            <Link className={active === "merchant" ? ACTIVE : ""} to="/become-a-merchant">
              Become a Merchant
            </Link>
          </nav>
          <div className="g flex items-center gap-3 lg:gap-4">
            <button
              id="mobile-menu-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              className="flex size-[32.94px] items-center justify-center rounded-full bg-RangoonGreen shadow-[0px_0px_36.6px_14.64px_#7E85881A] lg:hidden"
            >
              <I_1c9e01a className="lucide lucide-menu size-5 text-white" />
            </button>
            <div className="hidden items-center gap-2 lg:flex">
              <Link
                className="group/button flex inline-flex size-full h-[52px] shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-[300px] border border-transparent bg-RangoonGreen bg-clip-padding px-0 px-[26.5px] py-0 py-3 text-base font-medium whitespace-nowrap text-white transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 lg:text-lg dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [a]:hover:bg-RangoonGreen/80"
                to="/auth/sign-in"
              >
                Get Started
              </Link>
            </div>
            <button
              className="theme-btn-bx-shadow flex size-[32.94px] shrink-0 items-center justify-center rounded-full bg-white lg:size-11.25"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              <img
                alt="crescent"
                width="24"
                height="24"
                src="/assets/crescent.8ab3eb6b.svg"
              />
            </button>
          </div>
          <section
            className={`absolute top-full container mx-auto mt-[13.06px] rounded-[15px] bg-white p-5 transition-all duration-300 lg:hidden lg:px-6 dark:bg-RangoonGreen ${menuOpen ? "left-0 opacity-100" : "-left-full opacity-0"}`}
          >
            <nav className="space-y-6.5">
              <ul className="space-y-7.5 text-lg font-medium">
                <li>
                  <Link className={active === "home" ? ACTIVE : ""} to="/">
                    Home
                  </Link>
                </li>
                <li>
                  <a className="" href="/#features">
                    Features
                  </a>
                </li>
                <li>
                  <a className="" href="/#how-it-works">
                    How it Works
                  </a>
                </li>
                <li>
                  <Link className={active === "merchant" ? ACTIVE : ""} to="/become-a-merchant">
                    Become a Merchant
                  </Link>
                </li>
              </ul>
              <div className="flex flex-col gap-3">
                <button className="group/button inline-flex h-[52px] w-full shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-[300px] border border-transparent bg-RangoonGreen bg-clip-padding px-0 py-0 text-base font-medium whitespace-nowrap text-white transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 lg:text-lg dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [a]:hover:bg-RangoonGreen/80">
                  <Link
                    className="flex size-full items-center justify-center px-[26.5px] py-3"
                    to="/auth/sign-in"
                  >
                    Get Started
                  </Link>
                </button>
                <button
                  className="group/button inline-flex h-[52px] w-full shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-lg border border-border bg-background bg-clip-padding px-0 py-0 text-sm font-medium whitespace-nowrap transition-all outline-none select-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-expanded:bg-muted aria-expanded:text-foreground aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:border-input dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenApp()
                  }}
                  aria-haspopup="dialog"
                  aria-expanded="false"
                  aria-controls="radix-_R_l35tjb_"
                >
                  <span className="flex size-full items-center justify-center gap-1.5 px-[26.5px] py-3">
                    <I_49ace69 className="lucide lucide-smartphone size-4.5" />
                    Mobile App
                  </span>
                </button>
              </div>
            </nav>
          </section>
          <div className="pointer-events-none absolute inset-0 lg:hidden"></div>
        </section>
      </header>
    </>
  )
}
