import { useState } from "react"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { Spinner } from "@/components/auth/Spinner"

/** Full-screen state while a stored session is checked, or when the server is unreachable. */
function SessionScreen() {
  const { status, refreshUser, signOut } = useAuth()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 font-satoshi text-foreground">
      {status === "offline" ? (
        <>
          <p className="text-center text-sm text-muted-foreground">
            We can&apos;t reach the server. Check your connection and try again.
          </p>
          <div className="flex gap-3">
            <button type="button" className="appBtn" onClick={() => void refreshUser()}>
              Try again
            </button>
            <button type="button" className="appOutlineBtn" onClick={() => signOut()}>
              Sign out
            </button>
          </div>
        </>
      ) : (
        <span className="text-primary">
          <Spinner className="size-8" />
        </span>
      )}
    </div>
  )
}

/**
 * Sign-in / sign-up / forgot-password: sends users who arrive already signed
 * in to the app. The decision is taken once on entry, so it doesn't race the
 * page's own navigation after a successful sign-in or sign-up.
 */
export function PublicOnly() {
  const { user, status } = useAuth()
  const [signedInOnEntry, setSignedInOnEntry] = useState<boolean | null>(
    status === "loading" ? null : user !== null
  )

  if (signedInOnEntry === null && status !== "loading") setSignedInOnEntry(user !== null)

  if (signedInOnEntry === null) return <SessionScreen />
  return signedInOnEntry && user ? <Navigate to="/home" replace /> : <Outlet />
}

/** Gates the dashboard behind a session; remembers where the user was going. */
export function Protected() {
  const { user, status } = useAuth()
  const { pathname, search } = useLocation()

  if (status === "loading" || status === "offline") return <SessionScreen />
  if (!user) return <Navigate to="/auth/sign-in" replace state={{ from: pathname + search }} />
  return <Outlet />
}
