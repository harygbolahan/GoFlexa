import { useEffect, useRef, useState } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"
import { OtpInput } from "@/components/auth/OtpInput"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { ApiError, errorMessage } from "@/lib/api/client"
import { authApi } from "@/lib/api/auth"
import { useCooldown } from "@/lib/useCooldown"

interface VerifyState {
  /** Ask for a fresh code on arrival (sign-in); sign-up already sent one. */
  send?: boolean
  signUp?: boolean
  from?: string
}

/**
 * /auth/enter-otp — the signed-in user confirms their email with the 6 digit
 * code. They can skip it and browse; funding and purchases stay blocked until
 * they verify (backend EMAIL_NOT_VERIFIED).
 */
export function VerifyEmailPage() {
  const navigate = useNavigate()
  const state = (useLocation().state as VerifyState | null) ?? {}
  const { user, verifyEmail, signOut } = useAuth()
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [cooldown, startCooldown] = useCooldown(state.signUp ? 60 : 0)
  const autoSent = useRef(false)

  const resend = async (quiet = false) => {
    setSending(true)
    try {
      await authApi.sendEmailCode()
      startCooldown()
      if (!quiet) toast.success("We sent a new code to your email")
    } catch (err) {
      if (err instanceof ApiError && err.code === "CODE_RECENTLY_SENT") {
        startCooldown()
        if (!quiet) toast.info(err.message)
      } else if (!(err instanceof ApiError && err.code === "EMAIL_ALREADY_VERIFIED")) {
        toast.error(errorMessage(err))
      }
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    if (!state.send || autoSent.current) return
    autoSent.current = true
    void resend(true)
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!user) return <Navigate to="/auth/sign-in" replace />
  if (user.email_verified && !loading) return <Navigate to={state.from ?? "/home"} replace />

  const submit = async () => {
    if (code.length < 6) return void toast.error("Please enter the 6 digit code")
    setLoading(true)
    try {
      await verifyEmail(code)
      navigate(state.signUp ? "/auth/sign-up-success" : "/auth/success", { replace: true })
    } catch (err) {
      setCode("")
      toast.error(errorMessage(err))
      setLoading(false)
    }
  }

  const useAnotherAccount = () => {
    signOut()
    navigate("/auth/sign-in", { replace: true })
  }

  return (
    <AuthLayout>
      <h2 className="text-center font-clash text-[28px] font-semibold leading-none tracking-[-0.28px] text-foreground">
        Verify your email
      </h2>
      <p className="pt-2 text-center font-satoshi text-sm font-normal leading-normal text-muted-foreground">
        Enter the 6 digit code sent to{" "}
        <span className="font-bold text-foreground">{user.email}</span> to verify your account
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        noValidate
        className="w-full pb-6 pt-8 2xl:pb-8 2xl:pt-10"
      >
        <OtpInput value={code} onChange={setCode} />
        <button type="submit" disabled={loading} className="appBtn mt-6 w-full">
          {loading ? <Spinner /> : "Continue"}
        </button>
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground lg:text-sm">
          <button
            type="button"
            disabled={sending || cooldown > 0}
            onClick={() => void resend()}
            className="hover:text-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:text-muted-foreground"
          >
            {cooldown > 0 ? `Resend code in ${cooldown}s` : sending ? "Sending…" : "Resend code"}
          </button>
          <Link to={state.from ?? "/home"} replace className="hover:text-primary">
            Skip for now
          </Link>
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Not your email?{" "}
          <button type="button" onClick={useAnotherAccount} className="font-medium text-[#2870C5]">
            Use another account
          </button>
        </p>
      </form>
      <AuthLogo className="pt-12 2xl:pt-16" />
    </AuthLayout>
  )
}
