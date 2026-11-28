import { useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"
import { AuthInput } from "@/components/auth/AuthInput"
import { PhoneInput } from "@/components/auth/PhoneInput"
import { PasswordRules } from "@/components/auth/PasswordRules"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { errorMessage, fieldErrors } from "@/lib/api/client"
import {
  emailVerificationRequired,
  loadPublicConfig,
  phoneRequirement,
  referralsEnabled,
  registrationOpen,
  usePublicConfig,
} from "@/lib/api/config"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"
import {
  isStrongPassword,
  isValidEmail,
  normalizeUsername,
  USERNAME_PATTERN,
} from "@/lib/validation"

type Field = "name" | "username" | "email" | "phone" | "password" | "confirm" | "accept"
type Errors = Partial<Record<Field, string>>

const STEP_ONE: Field[] = ["name", "username", "email", "phone"]

/** Backend field → form field, for server-side validation errors. */
const API_FIELDS: Record<string, Field> = {
  full_name: "name",
  username: "username",
  email: "email",
  phone: "phone",
  password: "password",
  password_confirmation: "confirm",
}

/** Referral codes are letters and numbers only, 16 at most. */
const cleanReferralCode = (value: string) =>
  value.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 16)

export function SignUpPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // A referral link fills the code in; it can also be typed by hand.
  const [ref, setRef] = useState(() =>
    cleanReferralCode(params.get("ref") ?? params.get("referralId") ?? "")
  )
  const { register } = useAuth()
  const config = usePublicConfig()
  const phoneMode = phoneRequirement(config)

  const [step, setStep] = useState<1 | 2>(1)
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("234")
  const [dialCode, setDialCode] = useState("234")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [accept, setAccept] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [loading, setLoading] = useState(false)

  const hasPhone = phone.length > dialCode.length

  const validateStepOne = (): Errors => {
    const next: Errors = {}
    if (name.trim().length < 2) next.name = "Full name is required"
    if (!username) next.username = "Username is required"
    else if (!USERNAME_PATTERN.test(username))
      next.username = "3–30 characters: lowercase letters, numbers and underscores"
    if (!email.trim()) next.email = "Email address is required"
    else if (!isValidEmail(email)) next.email = "Enter a valid email address"
    if (phoneMode === "required" && !hasPhone) next.phone = "Phone number is required"
    else if (phoneMode !== "hidden" && hasPhone && (phone.length - dialCode.length < 6 || phone.length > 15))
      next.phone = "Enter a valid phone number"
    return next
  }

  const goNext = () => {
    const next = validateStepOne()
    setErrors(next)
    if (!Object.keys(next).length) setStep(2)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (step === 1) return goNext()

    const next: Errors = {}
    if (!isStrongPassword(password)) next.password = "Password does not meet the requirements"
    if (confirm !== password) next.confirm = "Passwords do not match"
    if (!accept) next.accept = "Must accept our privacy policy"
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      const user = await register({
        full_name: name.trim(),
        username,
        email: email.trim(),
        password,
        password_confirmation: confirm,
        phone: phoneMode !== "hidden" && hasPhone ? `+${phone}` : undefined,
        ref: ref || undefined,
      })
      const cfg = config ?? (await loadPublicConfig().catch(() => null))
      if (!user.email_verified && emailVerificationRequired(cfg)) {
        // Registration already emailed the first code.
        toast.success("Account created. We sent a code to your email.")
        navigate(VERIFY_EMAIL_PATH, { replace: true, state: { signUp: true } })
      } else {
        navigate("/auth/sign-up-success", { replace: true })
      }
    } catch (err) {
      const fields = fieldErrors(err, API_FIELDS)
      if (!fields) return void toast.error(errorMessage(err))
      setErrors(fields)
      if (STEP_ONE.some((f) => fields[f])) setStep(1)
    } finally {
      setLoading(false)
    }
  }

  if (config && !registrationOpen(config)) {
    return (
      <AuthLayout>
        <h2 className="text-center font-clash text-[28px] font-semibold leading-none tracking-[-0.28px] text-foreground">
          Registration is closed
        </h2>
        <p className="pt-2 text-center font-satoshi text-sm text-muted-foreground">
          We aren&apos;t accepting new accounts right now. Please check back later.
        </p>
        <Link to="/auth/sign-in">
          <button type="button" className="appBtn mt-6 w-full">
            Sign in instead
          </button>
        </Link>
        <AuthLogo className="pt-20 2xl:pt-24" />
      </AuthLayout>
    )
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
                autoComplete="name"
                placeholder="Type your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />
              <p className="mt-1.5 ml-5 text-xs text-muted-foreground">
                e.g Samuel Dave, not &quot;Sam&quot;
              </p>
            </div>
            <div>
              <AuthInput
                label="Username"
                type="text"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={30}
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(normalizeUsername(e.target.value))}
                error={errors.username}
              />
              <p className="mt-1.5 ml-5 text-xs text-muted-foreground">
                Lowercase letters, numbers and underscores
              </p>
            </div>
            <AuthInput
              label="Email address"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Type your Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
            {phoneMode !== "hidden" && (
              <div>
                <PhoneInput
                  value={phone}
                  onChange={(v, dc) => {
                    setPhone(v)
                    setDialCode(dc)
                  }}
                  error={errors.phone}
                />
                {phoneMode === "optional" && (
                  <p className="mt-1.5 ml-5 text-xs text-muted-foreground">Optional</p>
                )}
              </div>
            )}
            <button type="button" onClick={goNext} className="appBtn w-full">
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
                autoComplete="new-password"
                placeholder="Type your Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
              />
              <PasswordRules password={password} />
            </div>
            <AuthInput
              label="Confirm password"
              type="password"
              name="password_confirmation"
              autoComplete="new-password"
              placeholder="Type your Password again"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              error={errors.confirm}
            />
            {referralsEnabled(config) && (
              <AuthInput
                label="Referral code"
                optional
                type="text"
                name="ref"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="Enter a referral code"
                value={ref}
                onChange={(e) => setRef(cleanReferralCode(e.target.value))}
              />
            )}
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
                  By clicking on this, I agree to the
                  <Link className="ml-1 text-info" to="/terms-and-condition" target="_blank">
                    Terms &amp; Conditions
                  </Link>
                  ,
                  <Link className="ml-1 text-info" to="/privacy-policy" target="_blank">
                    Privacy Policy
                  </Link>{" "}
                  and
                  <Link className="ml-1 text-info" to="/refund-policy" target="_blank">
                    Refund Policy
                  </Link>
                </div>
              </div>
              {errors.accept && (
                <span className="mt-1 text-xs tracking-wide text-destructive">
                  {errors.accept}
                </span>
              )}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="appOutlineBtn w-1/3"
              >
                Back
              </button>
              <button type="submit" disabled={loading} className="appBtn w-full">
                {loading ? <Spinner /> : "Create account"}
              </button>
            </div>
          </div>
        )}
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link className="font-medium text-[#2870C5]" to="/auth/sign-in">
          Sign in
        </Link>
      </p>
      <AuthLogo />
    </AuthLayout>
  )
}
