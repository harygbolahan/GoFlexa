import { Link, useLocation } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { emailVerificationRequired, usePublicConfig } from "@/lib/api/config"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"

/** Reminds unverified users that funding and purchases need a verified email. */
export function VerifyEmailBanner({ className = "mx-4 lg:mx-0" }: { className?: string }) {
  const { user } = useAuth()
  const config = usePublicConfig()
  const { pathname, search } = useLocation()

  if (!user || user.email_verified || !config || !emailVerificationRequired(config)) return null

  return (
    <div className={`${className} mt-3 flex flex-col gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-foreground sm:flex-row sm:items-center sm:justify-between`}>
      <p>
        Verify your email address to fund your wallet and make purchases.
      </p>
      <Link
        to={VERIFY_EMAIL_PATH}
        state={{ send: true, from: pathname + search }}
        className="shrink-0 font-semibold text-primary hover:underline"
      >
        Verify now
      </Link>
    </div>
  )
}
