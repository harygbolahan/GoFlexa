import { useState } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"
import { AuthInput } from "@/components/auth/AuthInput"
import { OtpInput } from "@/components/auth/OtpInput"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { ApiError, errorMessage } from "@/lib/api/client"
import { pathAfterSignIn, VERIFY_EMAIL_PATH } from "@/lib/authRedirect"

/** Second sign-in step for accounts with 2FA: an authenticator code or a recovery code. */
export function TwoFactorPage() {
  const navigate = useNavigate()
  const state = useLocation().state as { ticket?: string; from?: string } | null
  const { completeTwoFactor } = useAuth()
  const [useRecovery, setUseRecovery] = useState(false)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string>()
  const [loading, setLoading] = useState(false)

  if (!state?.ticket) return <Navigate to="/auth/sign-in" replace />
  const { ticket, from } = state

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const value = code.trim()
    if (!useRecovery && value.length < 6) return setError("Enter the 6 digit code")
    if (useRecovery && !value) return setError("Enter one of your recovery codes")
    setError(undefined)

    setLoading(true)
    try {
      const user = await completeTwoFactor(ticket, value)
      const path = await pathAfterSignIn(user, from)
      if (path === VERIFY_EMAIL_PATH) {
        navigate(path, { replace: true, state: { send: true, from } })
      } else {
        toast.success("Logged in successfully")
        navigate(path, { replace: true })
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === "LOGIN_TICKET_INVALID") {
        toast.error(err.message)
        navigate("/auth/sign-in", { replace: true, state: { from } })
        return
      }
      setCode("")
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    setUseRecovery((r) => !r)
    setCode("")
    setError(undefined)
  }

  return (
    <AuthLayout>
      <h2 className="text-center font-clash text-[28px] font-semibold leading-none tracking-[-0.28px] text-foreground">
        Two-factor authentication
      </h2>
      <p className="pt-2 text-center font-satoshi text-sm font-normal leading-normal text-muted-foreground">
        {useRecovery
          ? "Enter one of the recovery codes you saved when you turned on two-factor authentication."
          : "Enter the 6 digit code from your authenticator app."}
      </p>
      <form onSubmit={submit} noValidate className="w-full pb-6 pt-8 2xl:pb-8 2xl:pt-10">
        {useRecovery ? (
          <AuthInput
            label="Recovery code"
            name="recovery_code"
            autoComplete="one-time-code"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Type a recovery code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            error={error}
          />
        ) : (
          <>
            <OtpInput value={code} onChange={setCode} />
            {error && (
              <p className="mt-2 text-center text-xs tracking-wide text-destructive">{error}</p>
            )}
          </>
        )}
        <button type="submit" disabled={loading} className="appBtn mt-6 w-full">
          {loading ? <Spinner /> : "Continue"}
        </button>
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground lg:text-sm">
          <button type="button" onClick={toggleMode} className="hover:text-primary">
            {useRecovery ? "Use authenticator code" : "Use a recovery code"}
          </button>
          <Link to="/auth/sign-in" replace className="hover:text-primary">
            Back to sign in
          </Link>
        </div>
      </form>
      <AuthLogo className="pt-20 2xl:pt-24" />
    </AuthLayout>
  )
}
