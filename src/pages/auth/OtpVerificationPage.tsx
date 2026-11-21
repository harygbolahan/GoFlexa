import { useState } from "react"
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom"
import { toast } from "react-toastify"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"
import { AuthInput } from "@/components/auth/AuthInput"
import { OtpInput } from "@/components/auth/OtpInput"
import { PasswordRules } from "@/components/auth/PasswordRules"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { mockAuthApi } from "@/lib/mockAuth"
import { isStrongPassword } from "@/lib/validation"

/**
 * Serves two routes:
 *  - /auth/enter-otp                 (sign-up email verification)
 *  - /auth/enter-forgot-otp/:email   (forgot password: code, then new password)
 */
export function OtpVerificationPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const params = useParams<{ email: string }>()
  const { completeSignup } = useAuth()

  const isForgot = Boolean(params.email)
  const email = isForgot
    ? decodeURIComponent(params.email!)
    : ((location.state as { email?: string } | null)?.email ?? "")

  const [code, setCode] = useState("")
  const [codeVerified, setCodeVerified] = useState(false)
  const [password, setPassword] = useState("")
  const [passwordError, setPasswordError] = useState<string>()
  const [loading, setLoading] = useState(false)

  if (!email) return <Navigate to="/auth/sign-in" replace />

  const run = async (fn: () => Promise<void>) => {
    setLoading(true)
    try {
      await fn()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  const submitCode = () => {
    if (code.length < 6) return void toast.error("Please enter the 6 digit code")
    return run(async () => {
      if (isForgot) {
        await mockAuthApi.verifyForgotOtp(email, code)
        setCodeVerified(true)
      } else {
        await completeSignup(email, code)
        navigate("/auth/sign-up-success", { replace: true })
      }
    })
  }

  const submitPassword = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isStrongPassword(password)) {
      return setPasswordError("Password does not meet the requirements")
    }
    setPasswordError(undefined)
    return run(async () => {
      await mockAuthApi.resetPassword(email, password)
      navigate("/auth/password-reset-success", { replace: true })
    })
  }

  if (isForgot && codeVerified) {
    return (
      <AuthLayout>
        <h2 className="text-center font-clash text-[28px] font-semibold leading-none tracking-[-0.28px] text-foreground">
          Reset password
        </h2>
        <p className="pt-2 text-center font-satoshi text-sm font-normal leading-normal text-muted-foreground">
          Create a new password for your account
        </p>
        <form
          onSubmit={submitPassword}
          noValidate
          className="w-full pb-6 pt-8 2xl:pb-8 2xl:pt-10"
        >
          <AuthInput
            label="New password"
            type="password"
            name="password"
            placeholder="Type your new Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={passwordError}
          />
          <PasswordRules password={password} />
          <button
            type="submit"
            disabled={loading}
            className="appBtn mt-4 w-full lg:mt-6"
          >
            {loading ? <Spinner /> : "Continue"}
          </button>
        </form>
        <AuthLogo className="pt-20 2xl:pt-24" />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <h2 className="text-center font-clash text-[28px] font-semibold leading-none tracking-[-0.28px] text-foreground">
        {isForgot ? "Forgot password" : "Verify your email"}
      </h2>
      <p className="pt-2 text-center font-satoshi text-sm font-normal leading-normal text-muted-foreground">
        Enter the 6 digit code sent to{" "}
        <span className="font-bold text-foreground">{email}</span>{" "}
        {isForgot ? "to reset your password" : "to verify your account"}
      </p>
      <div className="w-full pb-6 pt-8 2xl:pb-8 2xl:pt-10">
        <OtpInput value={code} onChange={setCode} />
        <button
          type="submit"
          disabled={loading}
          onClick={submitCode}
          className="appBtn mt-6 w-full"
        >
          {loading ? <Spinner /> : "Continue"}
        </button>
      </div>
      <AuthLogo className="pt-20 2xl:pt-24" />
    </AuthLayout>
  )
}
