import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"
import { AuthInput } from "@/components/auth/AuthInput"
import { PhoneInput } from "@/components/auth/PhoneInput"
import { PasswordRules } from "@/components/auth/PasswordRules"
import { Spinner } from "@/components/auth/Spinner"
import { mockAuthApi, DEMO_OTP } from "@/lib/mockAuth"
import { isStrongPassword, isValidEmail } from "@/lib/validation"
import { Link } from "react-router-dom"

type Errors = {
  name?: string
  email?: string
  phone?: string
  accept?: string
}

export function SignUpPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2>(1)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("234")
  const [dialCode, setDialCode] = useState("234")
  const [password, setPassword] = useState("")
  const [accept, setAccept] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [loading, setLoading] = useState(false)

  const goNext = () => {
    const next: Errors = {}
    if (!name.trim()) next.name = "Full name is required"
    if (!email.trim()) next.email = "Email address is required"
    else if (!isValidEmail(email)) next.email = "Enter a valid email address"
    if (phone.length - dialCode.length < 6) next.phone = "Invalid input"
    setErrors(next)
    if (!Object.keys(next).length) setStep(2)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (step === 1) return goNext()

    const next: Errors = {}
    if (!accept) next.accept = "Must accept our privacy policy"
    setErrors(next)
    if (Object.keys(next).length || !isStrongPassword(password)) return

    setLoading(true)
    try {
      await mockAuthApi.signUp({
        name,
        email: email.trim(),
        phoneNumber: `+${phone}`,
        password,
      })
      toast.success("Verification code sent to your email")
      toast.info(`Demo mode: use code ${DEMO_OTP}`)
      navigate("/auth/enter-otp", { state: { email: email.trim() } })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <h2 className="text-center font-clash text-[28px] leading-none font-semibold tracking-[-0.28px] text-foreground">
        Let&apos;s know you more
      </h2>
      <p className="pt-2 text-center font-satoshi text-sm leading-normal font-normal text-muted-foreground">
        Please provide only correct details as this would be used to verify and
        protect your transactions.
      </p>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full space-y-3 py-3.5 lg:space-y-3.5"
      >
        {step === 1 && (
          <div className="space-y-3 lg:space-y-3.5">
            <div>
              <AuthInput
                label="Legal Full name (First and Last name)"
                type="text"
                name="name"
                placeholder="Type your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />
              <p className="mt-1.5 ml-5 text-xs text-muted-foreground">
                e.g Samuel Dave, not &quot;Sam&quot;
              </p>
            </div>
            <AuthInput
              label="Email address"
              type="email"
              name="email"
              placeholder="Type your Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
            <PhoneInput
              value={phone}
              onChange={(v, dc) => {
                setPhone(v)
                setDialCode(dc)
              }}
              error={errors.phone}
            />
            <button
              type="button"
              onClick={goNext}
              className="appBtn w-full"
            >
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3 lg:space-y-3.5">
            <div>
              <AuthInput
                label="Password"
                type="password"
                name="password"
                placeholder="Type your Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <PasswordRules password={password} />
            </div>
            <div className="col-span-full flex flex-col">
              <div className="flex items-center">
                <input
                  name="accept"
                  type="checkbox"
                  checked={accept}
                  onChange={(e) => setAccept(e.target.checked)}
                  className="mr-[8px] h-[20px] w-[20px] cursor-pointer"
                />
                <div className="text-xs text-muted-foreground 2xl:text-sm">
                  By clicking on this, I give consent to
                  <Link className="ml-1 text-info" to="/terms-and-condition">
                    GoFlexa Privacy Policy
                  </Link>
                  and
                  <Link className="ml-1 text-info" to="/terms-and-condition">
                    Terms of Use
                  </Link>
                </div>
              </div>
              {errors.accept && (
                <span className="mt-1 text-xs tracking-wide text-destructive">
                  {errors.accept}
                </span>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="appBtn w-full"
            >
              {loading ? <Spinner /> : "Continue"}
            </button>
          </div>
        )}
      </form>
      <AuthLogo />
    </AuthLayout>
  )
}
