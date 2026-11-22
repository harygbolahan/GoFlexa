import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"
import { AuthInput } from "@/components/auth/AuthInput"
import { Spinner } from "@/components/auth/Spinner"
import { errorMessage, fieldErrors } from "@/lib/api/client"
import { authApi } from "@/lib/api/auth"
import { isValidEmail } from "@/lib/validation"

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string>()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return setError("Email address is required")
    if (!isValidEmail(email)) return setError("Enter a valid email address")
    setError(undefined)

    setLoading(true)
    try {
      const { message } = await authApi.forgotPassword(email.trim())
      toast.success(message)
      navigate(`/auth/enter-forgot-otp/${encodeURIComponent(email.trim())}`)
    } catch (err) {
      const fields = fieldErrors(err, { email: "email" })
      if (fields) setError(fields.email)
      else toast.error(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <h2 className="text-center font-clash text-[28px] font-semibold leading-none tracking-[-0.28px] text-foreground">
        Forgot password
      </h2>
      <p className="pt-2 text-left font-satoshi text-sm font-normal leading-none text-muted-foreground">
        Enter your email address to send the code to
      </p>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full pb-6 pt-8 2xl:pb-8 2xl:pt-10"
      >
        <AuthInput
          label="Email address"
          type="email"
          name="email"
          placeholder="Type your Email address"
          value={email}
          autoComplete="email"
          onChange={(e) => setEmail(e.target.value)}
          error={error}
        />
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
