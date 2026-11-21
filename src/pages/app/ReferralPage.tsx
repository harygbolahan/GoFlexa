import { useState } from "react"
import { toast } from "react-toastify"
import { useApp } from "@/context/AppContext"
import {
  I_0ffdcfb,
  I_c0cf814,
  I_f2bdce7,
  I_fceae9d,
} from "@/components/icons/gen"

const TABS = ["Pending", "Completed", "Cancel"] as const

export function ReferralPage() {
  const { user } = useApp()
  const [tab, setTab] = useState<(typeof TABS)[number]>("Pending")
  const link = `${window.location.host}/auth/sign-up?referralId=${user.id}`
  const copy = async () => {
    await navigator.clipboard?.writeText(
      `${window.location.origin}/auth/sign-up?referralId=${user.id}`
    )
    toast.success("Referral link copied")
  }
  const share = async () => {
    const url = `${window.location.origin}/auth/sign-up?referralId=${user.id}`
    if (navigator.share)
      await navigator
        .share({ title: "Join me on GoFlexa", url })
        .catch(() => {})
    else await copy()
  }

  return (
    <>
      <div>
        <div className="">
          <h2 className="title">Referral</h2>
          <p className="text-xs text-muted-foreground md:text-sm">
            Earn more when you invite friends to GoFlexa
          </p>
        </div>
        <div className="flex flex-col gap-4 pt-2 md:pt-4 lg:pt-5 2xl:gap-6 2xl:pt-6">
          <div className="w-full rounded bg-background pb-8">
            <div className="flex flex-col items-center justify-center gap-1 py-6 text-center md:px-8 lg:py-8">
              <img
                alt=""
                width="200"
                height="160"
                className="mx-auto mb-4 size-28"
                src="/assets/icons/gift-box.png"
              />
              <h2 className="subTitle">Receive $0 reward instantly</h2>
              <p className="textG">
                When your friend registers, funds wallet with minimum of{" "}
                <span className="textB">$0</span> and purchases at least{" "}
                <span className="textB">one account</span>, you get rewarded
                instantly.
              </p>
            </div>
            <div className="px-4">
              <h4 className="text-center text-base">
                How to use invitation code
              </h4>
              <div className="my-4 flex items-center">
                <img
                  alt=""
                  width="200"
                  height="160"
                  className="mx-auto size-12"
                  src="/assets/icons/link-chain.png"
                />
                <div className="w-12 border border-dashed border-primary md:w-20"></div>
                <img
                  alt=""
                  width="200"
                  height="160"
                  className="mx-auto size-12"
                  src="/assets/icons/order-card.png"
                />
                <div className="w-12 border border-dashed border-primary md:w-20"></div>
                <img
                  alt=""
                  width="200"
                  height="160"
                  className="mx-auto size-12"
                  src="/assets/icons/bag-taka.png"
                />
              </div>
              <div className="flex items-center gap-2 text-center text-xs md:gap-6 md:text-sm">
                <p className="textB">Share invitation link/code with friends</p>
                <p className="textB">
                  Let friends sign up and fund wallet with minimum of $0
                </p>
                <p className="textB">Receive $0 reward instantly</p>
              </div>
            </div>
            <div className="flex flex-col items-center gap-1 pt-10">
              <div className="mx-4 flex flex-col items-center rounded-full border border-border px-4 py-2 md:flex-row">
                <span className="textG min-w-32">Your Referral link:</span>
                <p className="textB flex items-center gap-1">
                  <span className="textB line-clamp-1">{link}</span>
                  <button
                    type="button"
                    onClick={copy}
                    aria-label="Copy referral link"
                  >
                    <I_c0cf814 className="cursor-pointer text-xl 2xl:text-2xl" />
                  </button>
                </p>
              </div>
              <button className="appBtn mt-4 px-12" onClick={share}>
                Share Invitation link
              </button>
            </div>
          </div>
          <div className="min-h-full w-full space-y-4 overflow-y-auto rounded-lg border border-border/50 bg-transparent p-2 md:p-4 lg:p-6 2xl:p-6">
            <h4 className="text-xl font-medium">Referral Record</h4>
            <div className="grid grid-cols-2 rounded-lg bg-background p-4 2xl:p-6">
              <div className="space-y-2">
                <h3 className="flex items-center gap-2">
                  <I_fceae9d />
                  Total Earned
                </h3>
                <h2 className="flex items-center font-bold text-foreground">
                  <I_f2bdce7 />0
                </h2>
              </div>
              <div className="space-y-2">
                <h3 className="flex items-center gap-2">
                  <I_0ffdcfb className="lg:text-lg" />
                  Invitees
                </h3>
                <h2 className="flex items-center font-bold text-foreground">
                  0
                </h2>
              </div>
            </div>
            <div className="min-h-[70%] rounded-lg bg-background p-2 md:p-4 2xl:px-6 2xl:py-5">
              <div className="no-scrollbar flex justify-stretch gap-1 overflow-x-auto border-b-border sm:gap-2 md:gap-8">
                {TABS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`relative w-full px-4 py-2 text-xs font-medium transition md:text-sm ${
                      tab === t
                        ? "text-primary"
                        : "text-muted-foreground hover:text-primary"
                    }`}
                    style={{ WebkitTapHighlightColor: "transparent" }}
                  >
                    {tab === t && (
                      <span className="absolute inset-0 z-10 border-b border-b-primary md:border-b-2"></span>
                    )}
                    {t}
                  </button>
                ))}
              </div>
              <div className="max-h-[55dvh] min-h-60 overflow-auto bg-background pr-1 md:pr-2"></div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
