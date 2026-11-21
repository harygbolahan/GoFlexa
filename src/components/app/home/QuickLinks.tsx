import { Link } from "react-router-dom"
import {
  I_034b401,
  I_0f2345a,
  I_50084e1,
  I_558e552,
  I_6838d2b,
  I_84d9824,
  I_c5efb18,
  I_cf4a90b,
  I_e6f727e,
} from "@/components/icons/gen"

export function QuickLinks() {
  return (
    <div className="grid grid-cols-4 gap-2 pb-4 lg:hidden">
      <Link
        className="relative flex flex-col items-center justify-center gap-2 rounded-lg bg-gray20 px-3.5 py-2.5 shadow-[0px_4px_2px_rgba(0,0,0,0.04)]"
        to="/sim"
      >
        <I_0f2345a className="size-5 text-primary" />
        <span className="text-center font-satoshi text-xs text-foreground">
          Sim
        </span>
      </Link>
      <Link
        className="relative flex flex-col items-center justify-center gap-2 rounded-lg bg-gray20 px-3.5 py-2.5 shadow-[0px_4px_2px_rgba(0,0,0,0.04)]"
        to="/sms-service"
      >
        <I_034b401 className="size-5 text-primary" />
        <span className="text-center font-satoshi text-xs text-foreground">
          Virtual Numbers
        </span>
      </Link>
      <Link
        className="relative flex flex-col items-center justify-center gap-2 rounded-lg bg-gray20 px-3.5 py-2.5 shadow-[0px_4px_2px_rgba(0,0,0,0.04)]"
        to="/boost"
      >
        <I_c5efb18 className="size-5 text-primary" />
        <span className="text-center font-satoshi text-xs text-foreground">
          Engagement
        </span>
      </Link>
      <Link
        className="relative flex flex-col items-center justify-center gap-2 rounded-lg bg-gray20 px-3.5 py-2.5 shadow-[0px_4px_2px_rgba(0,0,0,0.04)]"
        to="/virtual-card"
      >
        <I_6838d2b className="size-5 text-primary" />
        <span className="text-center font-satoshi text-xs text-foreground">
          Virtual Card
        </span>
        <span className="absolute top-0 right-1 inline-flex items-center gap-0.5 rounded-[2px] bg-primary px-1 py-0.5 font-satoshi text-[8px] leading-none font-bold tracking-tight text-primary-foreground uppercase">
          <I_84d9824 className="size-[7px]" />
          Hot
        </span>
      </Link>
      <Link
        className="relative flex flex-col items-center justify-center gap-2 rounded-lg bg-gray20 px-3.5 py-2.5 shadow-[0px_4px_2px_rgba(0,0,0,0.04)]"
        to="/giftcards"
      >
        <I_558e552 className="size-5 text-primary" />
        <span className="text-center font-satoshi text-xs text-foreground">
          Giftcard
        </span>
      </Link>
      <Link
        className="relative flex flex-col items-center justify-center gap-2 rounded-lg bg-gray20 px-3.5 py-2.5 shadow-[0px_4px_2px_rgba(0,0,0,0.04)]"
        to="/verification"
      >
        <I_cf4a90b className="size-5 text-primary" />
        <span className="text-center font-satoshi text-xs text-foreground">
          Get Verified
        </span>
      </Link>
      <Link
        className="relative flex flex-col items-center justify-center gap-2 rounded-lg bg-gray20 px-3.5 py-2.5 shadow-[0px_4px_2px_rgba(0,0,0,0.04)]"
        to="/esim"
      >
        <I_e6f727e className="size-5 text-primary" />
        <span className="text-center font-satoshi text-xs text-foreground">
          eSIM
        </span>
      </Link>
      <Link
        className="relative flex flex-col items-center justify-center gap-2 rounded-lg bg-gray20 px-3.5 py-2.5 shadow-[0px_4px_2px_rgba(0,0,0,0.04)]"
        to="/proxy"
      >
        <I_50084e1 className="size-5 text-primary" />
        <span className="text-center font-satoshi text-xs text-foreground">
          Proxy
        </span>
      </Link>
    </div>
  )
}
