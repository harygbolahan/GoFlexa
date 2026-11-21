import { useMemo, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Checkbox, Pagination, Popover } from "antd"
import {
  I_15b85a2,
  I_30bc377,
  I_506a6de,
  I_7254a74,
  I_88307c4,
  I_aaaaf8a,
  I_dde5c9d,
  I_f3b063f,
} from "@/components/icons/gen"
import { SearchBar } from "@/components/app/SearchBar"
import { ProductCard } from "@/components/app/ProductCard"
import {
  DEFAULT_FILTERS,
  FilterDrawer,
  type FilterState,
} from "@/components/app/FilterDrawer"
import { categoryOf, type CategoryKey } from "@/mock/categories"
import { products, sellers } from "@/mock/marketplace"

const PAGE_SIZE = 50

const CHIPS: {
  key: CategoryKey
  label: string
  Icon: React.ComponentType<{ className?: string }>
}[] = [
  { key: "social", label: "Social accounts", Icon: I_15b85a2 },
  { key: "vpn", label: "VPN", Icon: I_30bc377 },
  { key: "numbers", label: "Numbers", Icon: I_88307c4 },
  { key: "subscription", label: "Subscription", Icon: I_aaaaf8a },
  { key: "gaming", label: "Gaming", Icon: I_7254a74 },
  { key: "giftcards", label: "Giftcards", Icon: I_f3b063f },
]

type SellerFlag = "instant" | "p2p" | "verified" | "business"

const FLAGS: { key: SellerFlag; label: string }[] = [
  { key: "instant", label: "Instant" },
  { key: "p2p", label: "P2P" },
  { key: "verified", label: "Verified" },
  { key: "business", label: "Business" },
]

const sellerByName = (name: string) =>
  sellers.find((s) => s.name.trim() === name.trim())

export function MarketplacePage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = (params.get("tab") as CategoryKey | null) ?? null
  const q = params.get("q") ?? ""
  const page = Math.max(1, Number(params.get("page") ?? 1))

  const [query, setQuery] = useState(q)
  const [flags, setFlags] = useState<SellerFlag[]>([])
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [drawer, setDrawer] = useState(false)

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch))
      v === null ? next.delete(k) : next.set(k, v)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return products.filter((p) => {
      const cat = categoryOf(p.title)
      if (needle && !`${p.title} ${p.seller}`.toLowerCase().includes(needle))
        return false
      if (tab && cat !== tab) return false
      if (filters.category && cat !== filters.category) return false
      if (p.price < filters.price[0] || p.price > filters.price[1]) return false
      const s = sellerByName(p.seller)
      if (flags.includes("instant") && p.delivery !== "instant") return false
      if (flags.includes("p2p") && p.delivery !== "manual") return false
      if (flags.includes("verified") && !s) return false
      if (flags.includes("business") && !(s && /k$/.test(s.sales))) return false
      return true
    })
  }, [q, tab, filters, flags])

  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const filterBy = (
    <div className="w-52 p-1">
      <h4 className="mb-2 text-sm font-medium text-foreground">
        Delivery & Seller
      </h4>
      <div className="grid grid-cols-2 gap-2">
        {FLAGS.map((f) => (
          <div key={f.key} className="flex items-center gap-2">
            <Checkbox
              id={f.key}
              checked={flags.includes(f.key)}
              onChange={(e) => {
                setFlags((prev) =>
                  e.target.checked
                    ? [...prev, f.key]
                    : prev.filter((x) => x !== f.key)
                )
                update({ page: null })
              }}
            />
            <label
              htmlFor={f.key}
              className="cursor-pointer text-sm text-secondary-foreground"
            >
              {f.label}
            </label>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <>
      <div className="mb-5 flex w-full max-w-[676px] items-center gap-2 md:mb-6">
        <button
          className="-ml-2 hidden shrink-0 items-center justify-center p-2 text-foreground transition-opacity hover:opacity-80 max-md:flex dark:text-white"
          aria-label="Go back"
          onClick={() => navigate(-1)}
        >
          <I_506a6de className="size-5 sm:size-6 md:h-7 md:w-7" />
        </button>
        <div className="flex flex-1 flex-col items-start justify-center gap-0.5">
          <h1 className="font-satoshi text-sm leading-normal font-semibold text-foreground md:text-[28px] lg:text-3xl lg:leading-9 dark:text-white">
            Marketplace
          </h1>
          <p className="font-satoshi text-xs leading-normal font-normal text-muted-foreground md:text-base dark:text-muted-foreground">
            Access all products by our verified sellers
          </p>
        </div>
      </div>
      <div className="flex gap-8">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="sticky top-0 z-50 -mx-4 space-y-4 border-b border-border/20 bg-background px-4 py-2 md:top-16 lg:-mt-5 lg:bg-secondary lg:py-5">
            <SearchBar
              bare
              value={query}
              onChange={(v) => {
                setQuery(v)
                update({ q: v.trim() || null, page: null })
              }}
              onFilter={() => setDrawer(true)}
            />
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-4 md:overflow-hidden">
              <div className="md:min-w-0 md:flex-1">
                <div className="group relative flex items-center">
                  <div className="no-scrollbar flex flex-1 cursor-grab touch-pan-x snap-x snap-mandatory items-center gap-2 overflow-x-auto scroll-smooth pb-1">
                    {CHIPS.map((c) => {
                      const on = tab === c.key
                      return (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() =>
                            update({ tab: on ? null : c.key, page: null })
                          }
                          className={`flex shrink-0 snap-start items-center gap-1 rounded-full px-2.5 py-2 transition-colors ${
                            on
                              ? "bg-primary text-white"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <c.Icon className="h-3.5 w-3.5" />
                          <span
                            className={`text-xs whitespace-nowrap md:text-sm ${on ? "font-bold" : "font-medium"}`}
                          >
                            {c.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 md:shrink-0 md:justify-start">
                <span className="text-xs font-medium text-muted-foreground">
                  {filtered.length} results found
                </span>
                <Popover
                  trigger="click"
                  placement="bottomRight"
                  content={filterBy}
                >
                  <button className="flex items-center gap-1 rounded-full border border-card-border px-2 py-1 transition-colors hover:bg-gray20">
                    <span className="text-xs font-medium text-foreground">
                      Filter By
                    </span>
                    <I_dde5c9d />
                  </button>
                </Popover>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            {shown.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">
                No products match your search.
              </p>
            ) : (
              shown.map((p) => <ProductCard key={p.id} product={p} />)
            )}
          </div>
          {filtered.length > PAGE_SIZE && (
            <div className="mt-5 flex items-center justify-center">
              <Pagination
                current={page}
                total={filtered.length}
                pageSize={PAGE_SIZE}
                showSizeChanger={false}
                onChange={(p) => {
                  update({ page: p === 1 ? null : String(p) })
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }}
              />
            </div>
          )}
        </div>
      </div>
      <FilterDrawer
        open={drawer}
        onOpenChange={setDrawer}
        value={filters}
        onChange={(f) => {
          setFilters(f)
          update({ page: null })
        }}
      />
    </>
  )
}
