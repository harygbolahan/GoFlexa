import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"
import { AuthInput } from "@/components/auth/AuthInput"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { isValidEmail } from "@/lib/validation"

export function SignInPage() {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!email.trim()) next.email = "Email address is required"
    else if (!isValidEmail(email)) next.email = "Enter a valid email address"
    if (password.length < 8) next.password = "Minimum password length is 8"
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      await signIn(email.trim(), password)
      toast.success("Logged in successfully")
      navigate("/home", { replace: true })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong")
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
          label="Email address"
          type="email"
          name="email"
          placeholder="Type your Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <AuthInput
          label="Password"
          type="password"
          name="password"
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
      <AuthLogo />
    </AuthLayout>
  )
}
