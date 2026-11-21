import { Link, useLocation } from "react-router-dom"
import { AuthLayout, AuthLogo } from "@/components/auth/AuthLayout"

export function SuccessPage() {
  const isReset = useLocation().pathname === "/auth/password-reset-success"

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
        {isReset
          ? "You have successfully reset your password"
          : "You have successfully created an account"}
      </p>
      <Link to={isReset ? "/auth/sign-in" : "/marketplace"}>
        <button type="button" className="appBtn mt-6 w-full">
          {isReset ? "Login" : "Open Marketplace"}
        </button>
      </Link>
      <AuthLogo className="pt-20 2xl:pt-24" />
    </AuthLayout>
  )
}
