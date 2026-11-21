import { useState } from "react"
import { Link } from "react-router-dom"
import { Menu, X, Smartphone, Sun, Moon } from "lucide-react"
import { useTheme } from "@/components/theme-provider"

interface NavbarProps {
  onOpenMobileAppModal: () => void
}

export function Navbar({ onOpenMobileAppModal }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { theme, setTheme } = useTheme()

  const toggleTheme = () => {
    if (theme === "dark") {
      setTheme("light")
    } else {
      setTheme("dark")
    }
  }

  return (
    <header className="fixed top-5 left-0 z-50 w-full px-4 md:top-10 lg:top-12.5 lg:px-6">
      <section className="container relative mx-auto flex h-[56.94px] items-center justify-between rounded-[500px] bg-white px-3.5 shadow-[0_10px_42.1px_#76797b40] transition-colors duration-200 dark:border dark:border-[#222427] dark:bg-RangoonGreen dark:shadow-none lg:h-[84px] lg:px-6">
        {/* Brand Logo */}
        <Link className="flex items-center gap-0.5" id="mobile-logo" to="/">
          <img
            alt="GoFlexa logo"
            loading="lazy"
            width={36}
            height={36}
            className="size-[26.35px] lg:size-9"
            src="/assets/goflexa-logo.svg"
          />
          <span className="font-clash text-sm font-bold tracking-tight text-RangoonGreen dark:text-white lg:text-[1.23125rem]">
            GoFlexa
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-7.5 text-base font-medium lg:flex lg:text-lg">
          <Link
            className="font-bold text-PortlandOrange transition-colors"
            to="/"
          >
            Home
          </Link>
          <a
            className="text-RangoonGreen transition-colors hover:text-PortlandOrange dark:text-gray-200 dark:hover:text-PortlandOrange"
            href="#features"
          >
            Features
          </a>
          <a
            className="text-RangoonGreen transition-colors hover:text-PortlandOrange dark:text-gray-200 dark:hover:text-PortlandOrange"
            href="#how-it-works"
          >
            How it Works
          </a>
          <a
            className="text-RangoonGreen transition-colors hover:text-PortlandOrange dark:text-gray-200 dark:hover:text-PortlandOrange"
            href="#why-us"
          >
            Why Us
          </a>
        </nav>

        {/* Right CTA & Controls */}
        <div className="flex items-center gap-3 lg:gap-4">
          {/* Mobile Menu Hamburger Button */}
          <button
            id="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex size-[32.94px] items-center justify-center rounded-full bg-RangoonGreen text-white shadow-[0px_0px_36.6px_14.64px_#7E85881A] transition active:scale-95 lg:hidden dark:bg-white/10"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="size-5 text-white" />
            ) : (
              <Menu className="size-5 text-white" />
            )}
          </button>

          {/* Desktop "Get Started" Button */}
          <div className="hidden items-center gap-2 lg:flex">
            <Link
              className="flex h-[52px] items-center justify-center rounded-[300px] bg-RangoonGreen px-[26.5px] py-3 text-base font-medium text-white transition-all hover:bg-RangoonGreen/85 dark:bg-white dark:text-RangoonGreen dark:hover:bg-white/90 lg:text-lg"
              to="/auth/sign-in"
            >
              Get Started
            </Link>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="theme-btn-bx-shadow flex size-[32.94px] shrink-0 items-center justify-center rounded-full bg-white transition hover:scale-105 active:scale-95 dark:bg-Thunder dark:text-white lg:size-11.25"
            aria-label="Toggle light/dark theme"
            title="Toggle theme (or press 'd')"
          >
            <Sun className="hidden size-4 text-amber-400 dark:block lg:size-5" />
            <Moon className="size-4 text-RangoonGreen dark:hidden lg:size-5" />
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        <section
          className={`absolute top-full left-0 right-0 mt-[13.06px] rounded-[15px] bg-white p-5 shadow-2xl transition-all duration-300 dark:border dark:border-white/10 dark:bg-RangoonGreen lg:hidden ${
            mobileMenuOpen
              ? "pointer-events-auto visible opacity-100"
              : "pointer-events-none invisible -translate-y-2 opacity-0"
          }`}
        >
          <nav className="space-y-6">
            <ul className="space-y-6 text-lg font-medium">
              <li>
                <Link
                  className="block font-bold text-PortlandOrange"
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Home
                </Link>
              </li>
              <li>
                <a
                  className="block text-RangoonGreen dark:text-white"
                  href="#features"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  className="block text-RangoonGreen dark:text-white"
                  href="#how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  How it Works
                </a>
              </li>
              <li>
                <a
                  className="block text-RangoonGreen dark:text-white"
                  href="#why-us"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Why Us
                </a>
              </li>
            </ul>

            <div className="flex flex-col gap-3 pt-2">
              <Link
                className="flex h-[52px] w-full items-center justify-center rounded-[300px] bg-PortlandOrange px-[26.5px] py-3 text-base font-medium text-white transition hover:bg-PortlandOrange/90"
                to="/auth/sign-in"
                onClick={() => setMobileMenuOpen(false)}
              >
                Get Started
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onOpenMobileAppModal()
                }}
                className="flex h-[52px] w-full items-center justify-center gap-2 rounded-[300px] border border-RangoonGreen/15 bg-transparent px-[26.5px] py-3 text-base font-medium text-RangoonGreen transition hover:bg-DesertStorm dark:border-white/20 dark:text-white dark:hover:bg-white/10"
              >
                <Smartphone className="size-4.5" />
                <span>Mobile App</span>
              </button>
            </div>
          </nav>
        </section>
      </section>
    </header>
  )
}
