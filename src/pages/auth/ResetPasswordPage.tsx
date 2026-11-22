import { useState } from "react"
import { Navigate, useNavigate, useParams } from "react-router-dom"
import { toast } from "react-toastify"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"
import { AuthInput } from "@/components/auth/AuthInput"
import { OtpInput } from "@/components/auth/OtpInput"
import { PasswordRules } from "@/components/auth/PasswordRules"
import { Spinner } from "@/components/auth/Spinner"
import { ApiError, errorMessage, fieldErrors } from "@/lib/api/client"
import { authApi } from "@/lib/api/auth"
import { isStrongPassword } from "@/lib/validation"
import { useCooldown } from "@/lib/useCooldown"

type Errors = { password?: string; confirm?: string }

/**
 * /auth/enter-forgot-otp/:email — the emailed code, then a new password.
 *
 * The backend checks the code only together with the new password, so the
 * first screen just collects it; a wrong or expired code sends the user back.
 */
export function ResetPasswordPage() {
  const navigate = useNavigate()
  const params = useParams<{ email: string }>()
  const email = decodeURIComponent(params.email ?? "")

  const [step, setStep] = useState<"code" | "password">("code")
  const [code, setCode] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [cooldown, startCooldown] = useCooldown(60)

  if (!email) return <Navigate to="/auth/forgot-password" replace />

  const resend = async () => {
    setSending(true)
    try {
      await authApi.forgotPassword(email)
      startCooldown()
      setCode("")
      toast.success("If an account exists for that email, we sent a new code")
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  const submitCode = (e: React.FormEvent) => {
    e.preventDefault()
    if (code.length < 6) return void toast.error("Please enter the 6 digit code")
    setStep("password")
  }

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    if (!isStrongPassword(password)) next.password = "Password does not meet the requirements"
    if (confirm !== password) next.confirm = "Passwords do not match"
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      await authApi.resetPassword(email, code, password, confirm)
      navigate("/auth/password-reset-success", { replace: true })
    } catch (err) {
      if (err instanceof ApiError && (err.code === "INVALID_CODE" || err.field("code"))) {
        toast.error(err.field("code") ?? err.message)
        setCode("")
        setStep("code")
        return
      }
      const fields = fieldErrors(err, { password: "password", password_confirmation: "confirm" })
      if (fields) setErrors(fields)
      else toast.error(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (step === "password") {
    return (
      <AuthLayout>
        <h2 className="text-center font-clash text-[28px] font-semibold leading-none tracking-[-0.28px] text-foreground">
          Reset password
        </h2>
        <p className="pt-2 text-center font-satoshi text-sm font-normal leading-normal text-muted-foreground">
          Create a new password for your account. You&apos;ll be signed out on all devices.
        </p>
        <form onSubmit={submitPassword} noValidate className="w-full space-y-3 pb-6 pt-8 2xl:pb-8 2xl:pt-10">
          <div>
            <AuthInput
              label="New password"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="Type your new Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />
            <PasswordRules password={password} />
          </div>
          <AuthInput
            label="Confirm new password"
            type="password"
            name="password_confirmation"
            autoComplete="new-password"
            placeholder="Type your new Password again"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={errors.confirm}
          />
          <button type="submit" disabled={loading} className="appBtn mt-4 w-full lg:mt-6">
            {loading ? <Spinner /> : "Reset password"}
          </button>
          <button
            type="button"
            onClick={() => setStep("code")}
            className="w-full text-center text-xs text-muted-foreground hover:text-primary lg:text-sm"
          >
            Back to code
          </button>
        </form>
        <AuthLogo className="pt-12 2xl:pt-16" />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <h2 className="text-center font-clash text-[28px] font-semibold leading-none tracking-[-0.28px] text-foreground">
        Forgot password
      </h2>
      <p className="pt-2 text-center font-satoshi text-sm font-normal leading-normal text-muted-foreground">
        Enter the 6 digit code sent to <span className="font-bold text-foreground">{email}</span> to
        reset your password
      </p>
      <form onSubmit={submitCode} noValidate className="w-full pb-6 pt-8 2xl:pb-8 2xl:pt-10">
        <OtpInput value={code} onChange={setCode} />
        <button type="submit" className="appBtn mt-6 w-full">
          Continue
        </button>
        <div className="mt-4 text-center text-xs text-muted-foreground lg:text-sm">
          <button
            type="button"
            disabled={sending || cooldown > 0}
            onClick={() => void resend()}
            className="hover:text-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:text-muted-foreground"
          >
            {cooldown > 0 ? `Resend code in ${cooldown}s` : sending ? "Sending…" : "Resend code"}
          </button>
        </div>
      </form>
      <AuthLogo className="pt-20 2xl:pt-24" />
    </AuthLayout>
  )
}
