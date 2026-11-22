import { Link, useLocation } from "react-router-dom"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"

const VARIANTS = {
  "/auth/password-reset-success": {
    text: "You have successfully reset your password",
    cta: "Login",
    to: "/auth/sign-in",
  },
  "/auth/sign-up-success": {
    text: "You have successfully created an account",
    cta: "Open Marketplace",
    to: "/marketplace",
  },
  "/auth/success": {
    text: "Your email address is verified",
    cta: "Continue",
    to: "/home",
  },
} as const

export function SuccessPage() {
  const { pathname } = useLocation()
  const v = VARIANTS[pathname as keyof typeof VARIANTS] ?? VARIANTS["/auth/success"]

  return (
    <AuthLayout>
      <img
        alt=""
        className="mx-auto h-auto w-[140px] lg:w-[180px]"
        src="/assets/auth/carousel/success.png"
      />
      <h2 className="pt-4 text-center font-clash text-[28px] font-semibold leading-none tracking-[-0.28px] text-foreground lg:pt-6">
        Success
      </h2>
      <p className="pt-2 text-center font-satoshi text-sm font-normal leading-none text-muted-foreground">
        {v.text}
      </p>
      <Link to={v.to} replace>
        <button type="button" className="appBtn mt-6 w-full">
          {v.cta}
        </button>
      </Link>
      <AuthLogo className="pt-20 2xl:pt-24" />
    </AuthLayout>
  )
}
