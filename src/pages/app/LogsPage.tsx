import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { I_7926f34, I_dbd8e5e } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import {
  accountsApi,
  formatWarranty,
  type AccountCategory,
  type AccountListing,
  type ListingSort,
} from "@/lib/api/accounts"
import { errorMessage } from "@/lib/api/client"
import { logsEnabled, usePublicConfig } from "@/lib/api/config"
import { formatMoney, toNumber } from "@/lib/api/wallet"
import { usePagedList } from "@/lib/usePagedList"
import { BuyListing } from "@/pages/app/accounts/BuyListing"

const SORTS: { value: ListingSort; label: string }[] = [
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "stock", label: "Most in stock" },
  { value: "newest", label: "Newest" },
]

/** Logs & accounts: browse the catalogue by category, then buy from your wallet. */
export function LogsPage() {
  const navigate = useNavigate()
  const config = usePublicConfig()
  const { wallet, refreshWallet } = useApp()

  const [categories, setCategories] = useState<AccountCategory[] | null>(null)
  const [categoriesError, setCategoriesError] = useState<string>()
  const [category, setCategory] = useState<number | null>(null)
  const [search, setSearch] = useState("")
  const [q, setQ] = useState("")
  const [sort, setSort] = useState<ListingSort>("price_asc")
  const [version, setVersion] = useState(0)
  const [buying, setBuying] = useState<AccountListing | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), 350)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let live = true
    accountsApi.categories().then(
      (list) => {
        if (!live) return
        setCategories(list)
        setCategoriesError(undefined)
      },
      (err) => live && setCategoriesError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [version])

  const fetchListings = useCallback(
    (page: number) => accountsApi.listings({ category, q, sort, page }),
    [category, q, sort]
  )
  const list = usePagedList(fetchListings, version)

  if (config && !logsEnabled(config)) {
    return (
      <div className="flex w-full flex-col items-center gap-2 py-24 text-center">
        <h1 className="font-satoshi text-xl font-bold text-foreground">Logs & accounts isn't available</h1>
        <p className="text-sm text-muted-foreground">This service is switched off right now. Please check back later.</p>
        <Link to="/home" className="appOutlineBtn mt-3">
          Back to home
        </Link>
      </div>
    )
  }

  const filtering = category !== null || q !== ""
  const shown = (categories ?? []).filter((c) => c.listings > 0)

  let body: React.ReactNode
  if (list.error) {
    body = (
      <div className="flex flex-col items-center gap-3 py-12 text-center text-sm text-muted-foreground">
        <p>{list.error}</p>
        <button type="button" className="appOutlineBtn" onClick={() => setVersion((v) => v + 1)}>
          Try again
        </button>
      </div>
    )
  } else if (!list.items) {
    body = (
      <div className="flex justify-center py-16 text-primary">
        <Spinner className="size-7" />
      </div>
    )
  } else if (list.items.length === 0) {
    body = (
      <p className="rounded-lg border border-dashed border-border-light px-4 py-10 text-center text-sm text-muted-foreground">
        {filtering
          ? "No accounts match your search."
          : "No accounts are available right now. Please check back later."}
      </p>
    )
  } else {
    body = (
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.items.map((l) => (
            <ListingCard key={l.id} listing={l} onBuy={() => setBuying(l)} />
          ))}
        </div>
        {list.hasMore && (
          <button
            type="button"
            disabled={list.loadingMore}
            onClick={() => void list.loadMore()}
            className="mx-auto flex items-center gap-1 py-1 text-xs font-medium text-primary disabled:opacity-50"
          >
            {list.loadingMore ? "Loading…" : "Load more"}
            <I_dbd8e5e className="size-4" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => navigate(-1)}
            className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden"
          >
            <I_7926f34 className="size-4" />
          </button>
          <h1 className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
            Logs & accounts
          </h1>
        </div>
        <Link
          to="/my-purchase"
          className="flex h-9 items-center justify-center rounded-full border border-primary px-4 font-satoshi text-sm text-primary lg:h-[50px] lg:px-8"
        >
          My purchases
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-[32px] bg-background px-4 py-5 md:px-6">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search accounts"
            aria-label="Search accounts"
            className="w-full rounded-lg border border-border-light bg-background px-4 py-3 text-[15px] text-foreground focus:border-primary focus:outline-none"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as ListingSort)}
            aria-label="Sort"
            className="rounded-lg border border-border-light bg-background px-4 py-3 text-[15px] text-foreground focus:border-primary focus:outline-none sm:w-56"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {categoriesError ? (
          <p className="text-xs text-muted-foreground">Couldn't load categories. {categoriesError}</p>
        ) : (
          shown.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              <Chip active={category === null} onClick={() => setCategory(null)}>
                All
              </Chip>
              {shown.map((c) => (
                <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
                  {c.name} <span className="opacity-60">{c.listings}</span>
                </Chip>
              ))}
            </div>
          )
        )}

        {body}
      </div>

      <Modal open={buying !== null} onClose={() => setBuying(null)} width={460}>
        {buying && (
          <BuyListing
            key={buying.id}
            listing={buying}
            balance={toNumber(wallet?.balance)}
            balanceLabel={formatMoney(wallet?.balance ?? null)}
            onClose={() => setBuying(null)}
            onStale={() => setVersion((v) => v + 1)}
            onBought={(order) => {
              void refreshWallet()
              setBuying(null)
              navigate(`/my-purchase?order=${order.uuid}`)
            }}
          />
        )}
      </Modal>
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-4 py-2 font-satoshi text-sm transition-colors ${
        active
          ? "border-primary bg-primary text-white"
          : "border-border-light bg-background text-foreground hover:border-primary"
      }`}
    >
      {children}
    </button>
  )
}

function ListingCard({ listing: l, onBuy }: { listing: AccountListing; onBuy: () => void }) {
  const low = l.stock !== null && l.stock <= 5
  return (
    <button
      type="button"
      onClick={onBuy}
      className="flex flex-col gap-2 rounded-[22px] border border-card-border bg-gray20/40 p-4 text-left transition-colors hover:border-primary/50"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="line-clamp-2 text-sm font-medium text-foreground">{l.title}</span>
        <span className="shrink-0 text-sm font-bold text-primary">{formatMoney(l.price)}</span>
      </span>
      {l.description && <span className="line-clamp-2 text-xs text-muted-foreground">{l.description}</span>}
      <span className="mt-auto flex flex-wrap gap-1.5 pt-1 text-[11px] font-medium">
        <span className="rounded-full bg-success-surface px-2 py-0.5 text-success">
          {l.is_instant ? "Instant" : "On confirmation"}
        </span>
        <span className="rounded-full bg-info-surface px-2 py-0.5 text-info">{formatWarranty(l.warranty_hours)}</span>
        {l.stock !== null && (
          <span className={`rounded-full px-2 py-0.5 ${low ? "bg-warning-surface text-warning" : "bg-gray20 text-muted-foreground"}`}>
            {low ? `Only ${l.stock} left` : `${l.stock.toLocaleString()} in stock`}
          </span>
        )}
      </span>
    </button>
  )
}
