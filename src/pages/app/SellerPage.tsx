import { useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Pagination } from "antd"
import { toast } from "react-toastify"
import {
  I_06cfdc1,
  I_382383f,
  I_442eb79,
  I_583c8b1,
  I_5572693,
  I_5c6cc09,
  I_62d600a,
  I_8667c9e,
  I_9920287,
  I_a4742b6,
  I_b955c89,
  I_d4c2029,
} from "@/components/icons/gen"
import { useProductModal } from "@/components/app/ProductModal"
import { useApp } from "@/context/AppContext"
import { useAuth } from "@/context/AuthContext"
import { useUserState } from "@/lib/useUserState"
import { sellerStats } from "@/mock/helpers"
import { products, sellers, type Seller } from "@/mock/marketplace"
import type { Ad } from "@/pages/app/SellPage"

const PAGE_SIZE = 10
const DEFAULT_COVER = "/assets/seller-default-cover.png"

/** Richer profile details for the sellers we captured in full; others get derived values. */
const PROFILES: Record<string, { name: string; country: string; joined: string; bio: string; cover: string; reviews: number; positive: number; sold: number; cancelled: number }> = {
  "688dcae4-174f-45aa-82db-65947ca94037": {
    name: "LT Digital 🥷🏾",
    country: "Nigeria",
    joined: "8/30/2026",
    bio: "Welcome to LeoTech Digital Logs! 🛍️ We specialize in all types of digital products, from premium accounts to specialized logs. Retail, Bulk & Pre-orders accepted.🥷🏻",
    cover: "/mock/ext/b9c92fe451.jpg",
    reviews: 35,
    positive: 63,
    sold: 117,
    cancelled: 4,
  },
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

function profileFor(s: Seller) {
  const known = PROFILES[s.id]
  if (known) return known
  const h = hash(s.id)
  const sold = parseFloat(s.sales) * (s.sales.includes("k") ? 1000 : 1) || 0
  return {
    name: s.name.trim(),
    country: "Nigeria",
    joined: `${(h % 12) + 1}/${(h % 27) + 1}/2026`,
    bio: "",
    cover: DEFAULT_COVER,
    reviews: Math.max(1, Math.round(sold / 4)),
    positive: Math.round((s.rating / 5) * 100),
    sold: Math.round(sold),
    cancelled: h % 6,
  }
}

interface StatCardsProps {
  reviews: number
  positive: number
  sold: number
  ads: number
  cancelled: number
}

function StatCards({ reviews, positive, sold, ads, cancelled }: StatCardsProps) {
  const progress = Math.min(100, sold > 0 ? Math.round((sold / Math.max(sold, 120)) * 100) : 0)
  return (
    <div className="grid w-full max-w-[1025px] grid-cols-4 gap-2 font-satoshi sm:gap-4">
      <div className="group flex cursor-pointer flex-col justify-between gap-3 rounded-[16px] border border-card-border bg-background p-2 shadow-sm transition-all hover:border-primary/40 sm:p-[14px]">
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex h-[45px] w-[45px] shrink-0 items-center justify-center rounded-[23px] bg-info-surface p-2.5">
            <I_a4742b6 className="h-6 w-6 text-info" />
          </div>
          <p className="text-[12px] font-medium text-muted-foreground">Feedback</p>
        </div>
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex flex-col justify-center gap-0.5 leading-normal">
            <p className="text-[16px] leading-none font-bold text-foreground sm:text-[32px]">{reviews}</p>
            <p className="text-[12px] font-medium text-muted-foreground">Total Reviews</p>
          </div>
          <div className="flex w-full flex-col items-start gap-2 text-xs font-medium sm:flex-row sm:items-center sm:gap-4">
            <div className="flex items-center gap-1.5 text-success">
              <I_62d600a className="h-4 w-4" />
              <span>{reviews ? positive : 0}%</span>
            </div>
            <div className="flex items-center gap-1.5 text-destructive">
              <I_382383f className="h-4 w-4" />
              <span>{reviews ? 100 - positive : 0}%</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-[16px] border border-card-border bg-background p-2 shadow-sm sm:p-[14px] md:justify-between">
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex h-[45px] w-[45px] shrink-0 items-center justify-center rounded-[23px] bg-success/10 p-2.5">
            <I_a4742b6 className="h-6 w-6 text-success" />
          </div>
          <p className="text-[12px] font-medium text-muted-foreground">Performance</p>
        </div>
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex flex-col justify-center gap-0.5 leading-normal">
            <p className="text-[16px] leading-none font-bold text-foreground sm:text-[32px]">{sold}</p>
            <p className="text-[12px] font-medium text-muted-foreground">Total sold</p>
          </div>
          <div className="h-[5px] w-full shrink-0 overflow-hidden rounded-full bg-card-border">
            <div className="h-full rounded-full bg-success transition-all duration-500" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-[16px] border border-card-border bg-background p-2 shadow-sm sm:p-[14px] md:justify-between">
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex h-[45px] w-[45px] shrink-0 items-center justify-center rounded-[23px] bg-destructive-surface p-2.5">
            <I_a4742b6 className="h-6 w-6 text-primary" />
          </div>
          <p className="text-[12px] font-medium text-muted-foreground">Inventory</p>
        </div>
        <div className="flex w-full flex-col items-start">
          <div className="flex flex-col justify-center gap-0.5 leading-normal">
            <p className="text-[16px] leading-none font-bold text-foreground sm:text-[32px]">{ads}</p>
            <p className="text-[12px] font-medium text-muted-foreground">Active Ads</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-[16px] border border-card-border bg-background p-2 shadow-sm sm:p-[14px] md:justify-between">
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex h-[45px] w-[45px] shrink-0 items-center justify-center rounded-[23px] bg-destructive-surface p-2.5">
            <I_a4742b6 className="h-6 w-6 text-warning" />
          </div>
          <p className="text-[12px] font-medium text-muted-foreground">Reliability</p>
        </div>
        <div className="flex w-full flex-col items-start gap-1">
          <div className="flex flex-col justify-center gap-0.5 leading-normal">
            <p className="text-[16px] leading-none font-bold text-foreground sm:text-[32px]">{cancelled}</p>
            <p className="text-[12px] font-medium text-muted-foreground">Cancelled Orders</p>
          </div>
          <p className="text-[8px] leading-none text-muted-foreground">Lower is better for trust</p>
        </div>
      </div>
    </div>
  )
}

function NotFound() {
  return (
    <div className="acct-wrap mx-auto flex min-h-[60vh] max-w-[1025px] flex-col items-center justify-center gap-4 py-12 text-center">
      <h2 className="font-satoshi text-xl font-bold text-foreground">Seller not found</h2>
      <p className="text-sm text-muted-foreground">This merchant profile doesn't exist or has been removed.</p>
      <Link to="/merchants" className="appBtn">
        Browse merchants
      </Link>
    </div>
  )
}

export function SellerPage() {
  const { id = "" } = useParams()
  const { user } = useAuth()
  const { favourites, toggleFavourite } = useApp()
  const { openProduct } = useProductModal()
  const [ads] = useUserState<Ad[]>("ads", [])
  const [page, setPage] = useState(1)

  const isMe = !!user && user.uuid === id
  const seller = sellers.find((s) => s.id === id)

  const list = useMemo(
    () => (seller ? products.filter((p) => sellerStats(p.seller).id === seller.id) : []),
    [seller]
  )

  if (!isMe && !seller) return <NotFound />

  const profile = seller ? profileFor(seller) : null
  const activeAds = ads.filter((a) => a.status === "active").length
  const link = `app.goflexa.co/seller/${id}`
  const visible = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const copyLink = async () => {
    await navigator.clipboard?.writeText(link)
    toast.success("Merchant link copied")
  }

  const name = isMe ? user!.full_name : profile!.name
  const cover = isMe ? DEFAULT_COVER : profile!.cover
  const avatar = isMe ? "/assets/demo-user.png" : seller!.image
  const joined = isMe
    ? user!.created_at
      ? new Date(user!.created_at).toLocaleDateString("en-US")
      : ""
    : profile!.joined

  return (
    <div className="py-8 md:py-12">
      <div className="acct-wrap mx-auto flex max-w-[1025px] flex-col items-center gap-6 md:gap-8">
        <div className="flex w-full max-w-[1025px] flex-col items-start">
          <div className="relative mb-[-32px] h-[144px] w-full shrink-0 overflow-clip rounded-[16px] bg-secondary md:h-[206px]">
            <img alt="Cover Banner" className="pointer-events-none absolute inset-0 h-full w-full max-w-none rounded-[16px] object-cover" src={cover} />
            <Link
              aria-label="Upload Cover Banner"
              className="absolute top-[92px] right-[11px] flex h-[41px] w-[41px] items-center justify-center rounded-full border border-card-border bg-gray20 text-muted-foreground shadow-sm transition-colors hover:bg-secondary md:top-[152px]"
              to="/account/account-setting"
            >
              <I_d4c2029 className="h-[20px] w-[20px]" />
            </Link>
          </div>
          <div className="relative z-10 flex w-full flex-col items-start gap-4 md:px-8">
            <div className="group relative max-md:ml-4">
              <div className={`rounded-full p-1 ${isMe ? "bg-background" : "relative cursor-pointer bg-primary"}`} title={isMe ? undefined : "View stories"}>
                <div className="rounded-full bg-background p-1">
                  <div className="size-16 shrink-0 overflow-hidden rounded-full bg-muted shadow-[0px_4px_11.4px_0px_rgba(159,160,161,0.25)] sm:size-20 md:h-[96px] md:w-[96px]">
                    <img alt={name} className="h-full w-full object-cover" src={avatar} />
                  </div>
                </div>
              </div>
              {isMe && (
                <button
                  aria-label="Open My Stories"
                  onClick={() => toast.info("Stories are coming soon")}
                  className="absolute right-0 bottom-0 flex h-[28px] w-[28px] items-center justify-center rounded-full border border-card-border bg-gray20 text-muted-foreground shadow-sm transition-colors hover:bg-secondary"
                >
                  <I_9920287 className="h-[16px] w-[16px]" />
                </button>
              )}
            </div>
            <div className="flex w-full flex-col items-start gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-satoshi text-xl leading-normal font-bold text-foreground md:text-2xl md:leading-[2rem]">{name}</h2>
                <div className="flex items-center gap-1"></div>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-satoshi text-xs text-muted-foreground">
                {!isMe && (
                  <div className="flex items-center justify-center gap-1">
                    <I_583c8b1 className="h-4 w-4 text-primary" />
                    <span>{profile!.country}</span>
                  </div>
                )}
                <div className="flex items-center justify-center gap-1">
                  <I_06cfdc1 className="h-4 w-4 text-primary" />
                  <span>Joined {joined}</span>
                </div>
              </div>
              {!isMe && profile!.bio && (
                <p className="mt-1 max-w-[700px] font-satoshi text-sm text-muted-foreground">{profile!.bio}</p>
              )}
            </div>
            <div className="flex w-full items-center justify-between rounded-[16px] border border-primary/10 bg-destructive-surface p-3 transition-colors">
              <div className="flex flex-col items-start font-satoshi">
                <span className="text-[10px] font-bold tracking-wide text-primary uppercase">Merchant Link</span>
                <span className="max-w-[280px] truncate text-sm font-medium text-foreground sm:max-w-md">{link}</span>
              </div>
              <button
                className="flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-sm transition-transform hover:bg-primary/90 active:scale-95"
                aria-label="Copy merchant link"
                onClick={copyLink}
              >
                <I_5572693 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <StatCards
          reviews={isMe ? 0 : profile!.reviews}
          positive={isMe ? 0 : profile!.positive}
          sold={isMe ? 0 : profile!.sold}
          ads={isMe ? activeAds : list.length || (seller ? Math.round(profile!.sold / 0.114) : 0)}
          cancelled={isMe ? 0 : profile!.cancelled}
        />

        <div className="flex min-h-[40vh] w-full flex-col gap-6 rounded-xl border border-border bg-background p-4 shadow-sm md:p-6">
          <div className="flex items-center justify-between border-b border-card-border pb-2 font-satoshi">
            <div className="flex items-center gap-6">
              <button className="relative pb-2 text-sm font-bold text-primary transition-colors">
                Ads
                <div className="absolute bottom-[-9px] left-0 h-[2px] w-full bg-primary"></div>
              </button>
            </div>
          </div>
          <div className="flex w-full flex-col gap-4">
            {visible.length === 0 ? (
              <div className="ant-empty flex min-h-[58dvh] flex-col items-center justify-center gap-4 text-xl font-medium">
                <div className="ant-empty-image">
                  <I_5c6cc09 />
                </div>
                <div className="ant-empty-description">No Data Found</div>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-4">
                  {visible.map((p) => {
                    const fav = favourites.includes(p.id)
                    return (
                      <div key={p.id}>
                        <div className="relative flex w-full items-start justify-between gap-6 overflow-hidden rounded-[16px] border border-border-light bg-background px-[16px] py-[14px] transition-shadow hover:shadow-md">
                          <div className="flex min-w-0 flex-1 items-start gap-[10px]">
                            <div className="mt-0.5 flex size-[32px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E7486D1F] p-1.5 dark:bg-[#E7486D33]">
                              <img alt="platform" className="h-full w-full object-contain" src={p.image} />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col items-start gap-[4px] font-satoshi">
                              <h4 className="w-full truncate text-[13px] leading-normal font-bold text-foreground uppercase dark:text-white">{p.title}</h4>
                              <div className="mt-0.5 flex w-full items-center gap-[8px]">
                                <div className="relative size-[14px] shrink-0 overflow-hidden rounded-full bg-muted">
                                  <img alt="seller avatar" className="h-full w-full object-cover" src={avatar} />
                                </div>
                                <p className="truncate text-[11px] leading-none font-normal text-muted-foreground">{name}</p>
                              </div>
                              <div className="mt-1">
                                <div className="flex flex-row items-center gap-1 py-2 whitespace-nowrap md:gap-2">
                                  <div
                                    className={`flex items-center gap-1 rounded-md px-1 py-[3px] md:px-2 md:py-1 ${
                                      p.delivery === "instant" ? "bg-success/20" : "bg-muted-foreground/20"
                                    }`}
                                  >
                                    {p.delivery === "instant" ? (
                                      <I_442eb79 className="size-2 text-success md:size-4" />
                                    ) : (
                                      <I_8667c9e className="size-2 text-foreground md:size-4" />
                                    )}
                                  </div>
                                  <span className="text-[11px] font-medium text-success">{p.available} available</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex w-[95px] shrink-0 flex-col items-end justify-center gap-2 font-satoshi">
                            <div className="flex items-center justify-end gap-2 py-1 leading-none">
                              <span className="text-[14px] font-bold whitespace-nowrap text-foreground dark:text-white">$ {p.price.toFixed(2)}</span>
                              <button aria-label={fav ? "Remove from favourites" : "Add to favourites"} onClick={() => toggleFavourite(p.id)}>
                                <I_b955c89 className={`h-5 w-5 ${fav ? "text-primary" : "text-foreground"}`} />
                              </button>
                            </div>
                            <button
                              onClick={() => openProduct(p)}
                              className="flex w-full items-center justify-center rounded-[92px] bg-primary p-[6px] text-xs font-medium tracking-wide text-white shadow-sm transition-colors hover:bg-primary/90 active:scale-95"
                            >
                              Buy now
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                {list.length > PAGE_SIZE && (
                  <div className="flex items-center justify-center">
                    <Pagination current={page} pageSize={PAGE_SIZE} total={list.length} showSizeChanger={false} onChange={setPage} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
