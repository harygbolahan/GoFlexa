import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { I_0aca21e, I_24d7784, I_8fec7fc } from "@/components/icons/gen"
import { SearchBar } from "@/components/app/SearchBar"
import { ProductCard } from "@/components/app/ProductCard"
import { SellerStrip } from "@/components/app/home/SellerStrip"
import { PromoSlider } from "@/components/app/home/PromoSlider"
import { QuickLinks } from "@/components/app/home/QuickLinks"
import { Spotlight } from "@/components/app/home/Spotlight"
import { products, sellers } from "@/mock/marketplace"

const PROMO = [
  {
    title: "💳 Virtual Cards Are Live!",
    description:
      "Create and fund your virtual card now. Get started and enjoy seamless online payments with GoFlexa.",
  },
  {
    title: "🚨 Official Support Notice",
    description:
      "Our only official Telegram support account is @goflexa. Any other account claiming to represent GoFlexa is fake.",
  },
]

export function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const goSearch = () =>
    navigate(
      query.trim()
        ? `/marketplace?q=${encodeURIComponent(query.trim())}`
        : "/marketplace"
    )

  return (
    <div>
      <div className="hidden flex-col gap-1 md:flex">
        <h1 className="text-xl leading-tight font-semibold text-foreground md:text-[28px] lg:text-3xl lg:leading-9">
          Marketplace
        </h1>
        <p className="text-xs text-muted-foreground md:text-sm">
          Access all products on the marketplace by our verified sellers
        </p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-col gap-4 pt-4 max-md:bg-background max-sm:-mt-[18px] lg:pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <I_24d7784 />
              <h2 className="text-sm font-semibold text-foreground sm:text-base">
                Active Sellers
              </h2>
            </div>
            <Link
              className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              to="/merchants"
            >
              View all
              <I_8fec7fc />
            </Link>
          </div>
          <SellerStrip sellers={sellers} />
        </div>
        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={goSearch}
          onFilter={() => navigate("/marketplace")}
        />
        <PromoSlider slides={PROMO} />
        <QuickLinks />
        <Spotlight />
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <I_0aca21e className="h-4 w-4 text-primary" />
              <h2 className="text-base font-semibold text-primary">
                Trending now
              </h2>
            </div>
            <button
              className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              onClick={() => navigate("/marketplace")}
            >
              View all
              <I_8fec7fc />
            </button>
          </div>
          <div className="flex flex-col gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
