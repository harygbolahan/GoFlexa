import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { I_3ac8853, I_506a6de, I_62b828b } from "@/components/icons/gen"
import { useUserState } from "@/lib/useUserState"
import { money, shortDate } from "@/mock/helpers"
import type { Ad } from "@/pages/app/SellPage"

const TABS = ["All", "Active", "Pending", "Denied", "Removed"] as const

const STATUS_STYLE: Record<Ad["status"], string> = {
  active: "bg-success-surface text-success",
  pending: "bg-warning-surface text-warning",
  denied: "bg-destructive-surface text-destructive",
  removed: "bg-muted text-muted-foreground",
}

export function AdsPage() {
  const navigate = useNavigate()
  const [ads, setAds] = useUserState<Ad[]>("ads", [])
  const [tab, setTab] = useState<(typeof TABS)[number]>("All")
  const [query, setQuery] = useState("")

  const list = useMemo(
    () =>
      ads.filter(
        (a) =>
          (tab === "All" || a.status === tab.toLowerCase()) &&
          a.title.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [ads, tab, query]
  )

  const remove = (id: string) => {
    setAds((prev) => prev.map((a) => (a.id === id ? { ...a, status: "removed" } : a)))
    toast.success("Ad removed")
  }

  return (
    <div>
      <div>
        <div className="flex justify-between gap-4 max-md:flex-col">
          <div className="flex items-start justify-between gap-1 md:justify-start">
            <div className="flex gap-1">
              <button
                className="-ml-2 flex shrink-0 items-center justify-center p-2 text-foreground transition-opacity hover:opacity-80 md:hidden dark:text-white"
                aria-label="Go back"
                onClick={() => navigate(-1)}
              >
                <I_506a6de className="size-5 sm:size-6 md:h-7 md:w-7" />
              </button>
              <div className="gap-0.5">
                <h2 className="font-satoshi text-sm leading-normal font-bold text-foreground md:text-[28px] dark:text-white">
                  My Ads
                </h2>
                <p className="font-satoshi text-xs leading-normal font-normal text-muted-foreground md:text-base md:leading-[1.5rem] dark:text-muted-foreground">
                  All of your product ads shows here
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center md:w-1/3">
            <div className="flex w-full items-center gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-full border-border bg-gray20 px-3 py-3.5 shadow-[0px_4px_2px_rgba(0,0,0,0.05)] md:border md:shadow-none">
                <I_62b828b className="h-5 w-5 text-secondary-foreground" />
                <input
                  type="text"
                  placeholder="Search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-zinc"
                />
              </div>
            </div>
            <div className="ml-2">
              <Link
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary p-1"
                to="/account/sell-your-account"
              >
                <span className="bg-orange flex items-center justify-center text-white">
                  <I_3ac8853 className="h-3 w-3" />
                </span>
              </Link>
            </div>
          </div>
        </div>
        <div className="w-full rounded-2xl bg-background pt-4 md:mt-4 md:p-6 lg:mt-5 2xl:mt-6 2xl:p-8">
          <div className="no-scrollbar flex justify-stretch gap-1 overflow-x-auto border-b-border sm:gap-2 md:gap-8">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`relative w-full px-4 py-2 text-xs font-medium transition md:text-sm ${
                  tab === t ? "text-primary" : "text-muted-foreground hover:text-primary"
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
          {list.length === 0 ? (
            <div className="flex min-h-[60vh] w-full flex-col items-center justify-center rounded-2xl bg-background">
              <img alt="order image" width="120" height="120" src="/assets/myAds/no-ads.png" />
              <h3 className="subTitle pt-5">No Ads</h3>
              <p className="pt-1 text-muted-foreground">Add products for customers to buy from you</p>
              <div className="flex items-center gap-4 pt-6 2xl:gap-5">
                <Link to="/account/sell-your-account">
                  <button className="appBtn">Start selling</button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 pt-4">
              {list.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-3 rounded-[22px] border border-card-border bg-gray20/50 p-4"
                >
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <h3 className="truncate text-base font-medium text-foreground">{a.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      {a.category} · {a.quantity} in stock · {shortDate(a.createdAt)}
                    </p>
                    <span className={`w-fit rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${STATUS_STYLE[a.status]}`}>
                      {a.status}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-[17px] font-medium text-foreground">{money(a.price)}</span>
                    {a.status !== "removed" && (
                      <button className="text-xs font-medium text-destructive hover:underline" onClick={() => remove(a.id)}>
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
