import { useState } from "react"
import { Link } from "react-router-dom"
import { Menu, Moon, Smartphone, Sun, X } from "lucide-react"
import { BrandLogo } from "@/components/BrandLogo"
import { useTheme } from "@/components/theme-provider"
import { devApiEnabled, usePublicConfig } from "@/lib/api/config"

export function LandingHeader({ onOpenApp }: { onOpenApp: () => void }) {
  const [open, setOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const config = usePublicConfig()
  const dark = theme === "dark"

  const links = [
    { href: "/#features", label: "Services" },
    { href: "/#how-it-works", label: "How it works" },
    { href: "/#why-us", label: "Why us" },
    ...(devApiEnabled(config) ? [{ href: "/developers", label: "Developers" }] : []),
  ]

  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-black/5 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-RangoonGreen/85">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 lg:h-20 lg:px-6">
        <Link to="/" aria-label="Home">
          <BrandLogo className="h-8 lg:h-10" />
        </Link>
        <nav className="hidden items-center gap-8 text-base font-medium lg:flex">
          {links.map((l) => (
            <a key={l.label} href={l.href} className="transition hover:text-PortlandOrange">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 lg:gap-3">
          <button
            type="button"
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-label="Toggle theme"
            className="flex size-10 items-center justify-center rounded-full border border-black/10 dark:border-white/15"
          >
            {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          <Link to="/auth/sign-in" className="hidden px-3 text-base font-medium hover:text-PortlandOrange sm:block">
            Sign in
          </Link>
          <Link
            to="/auth/sign-up"
            className="hidden h-11 items-center rounded-full bg-PortlandOrange px-6 text-base font-semibold text-white transition hover:bg-PortlandOrange/90 sm:inline-flex"
          >
            Get started
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Menu"
            className="flex size-10 items-center justify-center rounded-full bg-RangoonGreen text-white lg:hidden dark:bg-white/10"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-black/5 bg-white px-4 py-5 lg:hidden dark:border-white/10 dark:bg-RangoonGreen">
          <nav className="flex flex-col gap-5 text-lg font-medium">
            {links.map((l) => (
              <a key={l.label} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-6 flex flex-col gap-3">
            <Link to="/auth/sign-up" className="flex h-12 items-center justify-center rounded-full bg-PortlandOrange font-semibold text-white">
              Get started
            </Link>
            <Link to="/auth/sign-in" className="flex h-12 items-center justify-center rounded-full border border-black/10 font-semibold dark:border-white/15">
              Sign in
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onOpenApp()
              }}
              className="flex h-12 items-center justify-center gap-2 rounded-full border border-black/10 font-semibold dark:border-white/15"
            >
              <Smartphone className="size-4" /> Get the app
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
