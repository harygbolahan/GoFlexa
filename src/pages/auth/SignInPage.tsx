import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"
import { AuthInput } from "@/components/auth/AuthInput"
import { Spinner } from "@/components/auth/Spinner"
import { BitraHqNotice } from "@/components/BitraHqNotice"
import { useAuth } from "@/context/AuthContext"
import { errorMessage, fieldErrors } from "@/lib/api/client"
import { pathAfterSignIn, VERIFY_EMAIL_PATH, type FromState } from "@/lib/authRedirect"

type Errors = { identifier?: string; password?: string }

export function SignInPage() {
  const navigate = useNavigate()
  const from = (useLocation().state as FromState)?.from
  const { signIn } = useAuth()
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Errors>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    if (!identifier.trim()) next.identifier = "Enter your email address or username"
    if (!password) next.password = "Password is required"
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      const result = await signIn(identifier.trim(), password)
      if ("challenge" in result) {
        navigate("/auth/two-factor", {
          replace: true,
          state: { ticket: result.challenge.ticket, from },
        })
        return
      }
      const path = await pathAfterSignIn(result.user, from)
      if (path === VERIFY_EMAIL_PATH) {
        navigate(path, { replace: true, state: { send: true, from } })
      } else {
        toast.success("Logged in successfully")
        navigate(path, { replace: true })
      }
    } catch (err) {
      const fields = fieldErrors(err, { identifier: "identifier", password: "password" })
      if (fields) setErrors(fields)
      else toast.error(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <h2 className="text-center font-clash text-[28px] font-semibold leading-none tracking-[-0.28px] text-foreground">
        Welcome Back 👋
      </h2>
      <p className="pt-2 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link className="font-medium text-[#2870C5]" to="/auth/sign-up">
          Sign up
        </Link>
      </p>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full space-y-3 py-4 lg:space-y-4 2xl:space-y-5 2xl:py-5"
      >
        <AuthInput
          label="Email or username"
          type="text"
          name="identifier"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Type your Email address or username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          error={errors.identifier}
        />
        <AuthInput
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Type your Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div className="flex items-center justify-end text-xs text-muted-foreground hover:text-primary lg:text-sm">
          <Link to="/auth/forgot-password">
            <p>Forgot Password?</p>
          </Link>
        </div>
        <button type="submit" disabled={loading} className="appBtn w-full">
          {loading ? <Spinner /> : "Continue"}
        </button>
      </form>
      <BitraHqNotice onSignInPage />
      <AuthLogo />
    </AuthLayout>
  )
}
