import { BrandLogo } from "@/components/BrandLogo"
import { Link } from "react-router-dom"

export function AuthLogo({ className = "pt-2" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div>
        <Link to="/home" className="flex items-center gap-1 md:gap-0.5">
          <BrandLogo className="h-6 sm:h-8 xl:h-10" />
        </Link>
      </div>
    </div>
  )
}

/** Sign-in / sign-up shell: the form, centred on the page. */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="font-satoshi text-foreground">
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background px-4 py-8">
        <div className="w-full md:w-[380px] xl:w-[400px]">{children}</div>
      </div>
    </main>
  )
}
