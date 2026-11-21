import { I_16b24c0, I_41a56d3, I_8667c9e, I_b955c89 } from "@/components/icons/gen"
import { useApp } from "@/context/AppContext"
import { useProductModal } from "@/components/app/ProductModal"
import { money } from "@/mock/helpers"
import type { Product } from "@/mock/marketplace"

export function ProductCard({ product }: { product: Product }) {
  const { favourites, toggleFavourite } = useApp()
  const { openProduct } = useProductModal()
  const fav = favourites.includes(product.id)
  const instant = product.delivery === "instant"

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => openProduct(product)}
      onKeyDown={(e) => e.key === "Enter" && openProduct(product)}
      className="flex cursor-pointer items-center justify-between rounded-[22px] border border-card-border bg-gray20/50 p-2.5 outline-none focus-visible:ring-2 focus-visible:ring-primary md:p-4"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-3">
        <div className="relative size-12 shrink-0 md:size-16">
          <img alt={product.title} className="absolute inset-0 size-full object-contain" src={product.image} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
          <h3 className="truncate text-base font-medium text-foreground">
            {product.title}
          </h3>
          <div className="flex flex-wrap items-center gap-[5px]">
            <div className="flex items-center gap-[2px]">
              {[0, 1, 2, 3, 4].map((i) => (
                <I_16b24c0
                  key={i}
                  className={`h-[10px] w-[10px] ${i < product.stars ? "text-warning" : "text-border"}`}
                />
              ))}
            </div>
            <span className="text-xs whitespace-nowrap text-foreground">
              <span className="font-normal">By </span>
              <span className="font-medium">{product.seller}</span>
            </span>
            <div className="flex items-center gap-1"></div>
            <div
              className={`flex h-4 w-4 items-center justify-center rounded-full ${
                instant
                  ? "bg-success/10 text-success"
                  : "bg-muted-foreground/20 text-foreground"
              }`}
              title={instant ? "Instant delivery" : "Manual delivery"}
            >
              {instant ? (
                <I_41a56d3 className="h-[10px] w-[10px]" />
              ) : (
                <I_8667c9e className="h-[9px] w-[9px]" />
              )}
            </div>
          </div>
          <div className="flex items-center gap-[5px]">
            <div className="h-[7px] w-[7px] shrink-0 rounded-full bg-success"></div>
            <span className="text-xs font-medium whitespace-nowrap text-success">
              {product.available} available
            </span>
          </div>
        </div>
      </div>
      <div className="flex w-[70px] shrink-0 flex-col items-end gap-2.5">
        <button
          aria-label={fav ? "Remove from favourites" : "Add to favourites"}
          onClick={(e) => {
            e.stopPropagation()
            toggleFavourite(product.id)
          }}
        >
          <I_b955c89
            className={`h-5 w-5 ${fav ? "text-primary" : "text-foreground"}`}
          />
        </button>
        <span className="text-[17px] font-medium whitespace-nowrap text-foreground">
          {money(product.price)}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation()
            openProduct(product)
          }}
          className="w-[58.7px] rounded-full bg-primary py-[5.5px] text-center text-[11px] font-medium text-white transition-colors hover:bg-primary/90"
        >
          Buy now
        </button>
      </div>
    </div>
  )
}
