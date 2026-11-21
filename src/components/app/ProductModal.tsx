import { createContext, useContext, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Dialog } from "radix-ui"
import { toast } from "react-toastify"
import {
  I_16b24c0,
  I_1b74c57,
  I_41a56d3,
  I_45e1ba1,
  I_57266ef,
  I_8667c9e,
  I_ed10655,
  I_f98f9ba,
  I_fceae9d,
} from "@/components/icons/gen"
import { useApp } from "@/context/AppContext"
import {
  COUPONS,
  describe,
  money,
  moneySpaced,
  priceWithFee,
  sellerStats,
} from "@/mock/helpers"
import type { Product } from "@/mock/marketplace"

interface ProductModalContextType {
  openProduct: (product: Product) => void
}

const ProductModalContext = createContext<ProductModalContextType>({
  openProduct: () => {},
})

// eslint-disable-next-line react-refresh/only-export-components
export const useProductModal = () => useContext(ProductModalContext)

export function ProductModalProvider({ children }: { children: React.ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null)

  return (
    <ProductModalContext.Provider value={{ openProduct: setProduct }}>
      {children}
      <ProductModal product={product} onClose={() => setProduct(null)} />
    </ProductModalContext.Provider>
  )
}

function Trusted() {
  return (
    <div className="flex items-center gap-1">
      <div
        className="flex h-4 w-4 items-center justify-center rounded-full bg-success-surface text-success"
        title="Trusted"
      >
        <I_ed10655 className="h-[10px] w-[10px]" />
      </div>
    </div>
  )
}

function ProductModal({
  product,
  onClose,
}: {
  product: Product | null
  onClose: () => void
}) {
  const navigate = useNavigate()
  const { user, addToCart, placeOrder } = useApp()
  const [selected, setSelected] = useState<number[]>([0])
  const [coupon, setCoupon] = useState("")
  const [discount, setDiscount] = useState(0)

  // Reset state whenever a different product is opened.
  useEffect(() => {
    setSelected([0])
    setCoupon("")
    setDiscount(0)
  }, [product?.id])

  if (!product) return null

  const stats = sellerStats(product.seller)
  const instant = product.delivery === "instant"
  const units = Math.max(1, Math.min(product.available, 10))
  const subtotal = product.price * selected.length
  const total = priceWithFee(subtotal, discount)

  const toggle = (i: number) =>
    setSelected((prev) =>
      prev.includes(i) ? (prev.length > 1 ? prev.filter((x) => x !== i) : prev) : [...prev, i].sort()
    )

  const applyCoupon = () => {
    const pct = COUPONS[coupon.trim().toUpperCase()]
    if (!pct) return void toast.error("Invalid coupon code")
    setDiscount(pct)
    toast.success(`Coupon applied: ${pct}% off`)
  }

  const pay = () => {
    const res = placeOrder([
      {
        id: product.id,
        title: product.title.trim(),
        price: Math.round((total / selected.length) * 100) / 100,
        quantity: selected.length,
        image: product.image,
        seller: product.seller.trim(),
      },
    ])
    if (!res.ok) return void toast.error(res.error)
    toast.success("Purchase successful")
    onClose()
    navigate("/my-purchase")
  }

  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-overlay-show data-[state=closed]:animate-overlay-hide" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-[586px] -translate-x-1/2 -translate-y-1/2 rounded-[30px] border-0 border-border-light bg-background p-6 px-[30px] pb-[30px] pt-[49px] text-foreground shadow-lg focus:outline-none data-[state=open]:animate-content-show data-[state=closed]:animate-content-hide"
        >
          <Dialog.Title className="title sr-only text-xl text-foreground">
            Buy {product.title}
          </Dialog.Title>
          <div className="max-h-[80vh] overflow-y-auto">
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-2">
                  <div className="relative h-[59px] w-[59px] shrink-0">
                    <img alt={product.title} className="absolute inset-0 size-full object-contain" src={product.image} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-base font-bold leading-tight text-foreground">
                      {product.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-[2px]">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <I_16b24c0
                            key={i}
                            className={`h-2 w-2 ${i < product.stars ? "text-warning" : "text-border"}`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-foreground">By</span>
                        <span className="text-[10px] font-bold text-foreground">{product.seller}</span>
                        <Trusted />
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="h-[5px] w-[5px] rounded-full bg-success"></div>
                        <span className="text-[10px] font-medium text-success">
                          {product.available} available
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-[5px]">
                      {instant ? (
                        <div className="flex items-center gap-[2px] rounded-[85px] bg-[#f4fff0] px-1 py-1">
                          <I_41a56d3 className="h-2 w-2 text-[#2ab811]" />
                          <span className="whitespace-nowrap text-[8px] font-medium text-[#2ab811]">
                            Instant Delivery
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-[2px] rounded-[85px] px-1 py-1">
                          <I_8667c9e className="h-[9px] w-[9px]" />
                          <span className="whitespace-nowrap text-[8px] font-medium text-info">
                            Delivery in 5 minutes
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <span className="whitespace-nowrap text-base font-bold text-foreground">
                  {moneySpaced(product.price)}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-[16px] bg-destructive-surface p-2 shadow-[0px_4px_25.6px_rgba(169,174,177,0.2)]">
                <div className="relative h-[45px] w-[45px] shrink-0 overflow-hidden rounded-full border-[0.83px] border-primary">
                  <img alt={product.seller} className="absolute inset-0 size-full object-cover" src={stats.image} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="truncate text-sm font-bold text-foreground">{product.seller}</span>
                    <Trusted />
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-foreground">
                    <span>{stats.sales} Sales</span>
                    <span className="h-[3px] w-[3px] rounded-full bg-foreground"></span>
                    <span>{stats.successRate} Success Rate</span>
                  </div>
                </div>
                <Link
                  className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
                  to={`/seller/${stats.id}`}
                  onClick={onClose}
                >
                  View store
                  <I_45e1ba1 className="h-4 w-4" />
                </Link>
              </div>

              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-[4.66px]">
                    <div className="rounded bg-destructive-surface p-1">
                      <I_57266ef className="h-2.5 w-2.5 text-foreground" />
                    </div>
                    <span className="text-xs font-bold text-foreground">Description</span>
                  </div>
                  <p className="text-[10px] leading-relaxed text-foreground">{describe(product)}</p>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">Select account</span>
                  <span className="text-xs font-bold text-primary">
                    ({selected.length} of {units} selected)
                  </span>
                </div>
                <div className="flex max-h-[220px] flex-col gap-2 overflow-y-auto pr-1">
                  {Array.from({ length: units }, (_, i) => {
                    const on = selected.includes(i)
                    return (
                      <div
                        key={i}
                        onClick={() => toggle(i)}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-[16px] border p-2 transition-all ${
                          on
                            ? "border-primary bg-destructive-surface shadow-[0px_4px_25.6px_rgba(169,174,177,0.2)]"
                            : "border-card-border bg-background shadow-[0px_4px_51.2px_rgba(169,174,177,0.2)]"
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-2">
                          <div className="shrink-0 pt-0.5">
                            {on ? (
                              <div className="flex h-[15px] w-[15px] items-center justify-center rounded-full bg-primary">
                                <I_f98f9ba />
                              </div>
                            ) : (
                              <div className="h-[15px] w-[15px] rounded-full border border-card-border"></div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-xs font-bold uppercase text-foreground">
                              {product.title}
                            </p>
                            <p className="mt-[7px] text-xs font-bold text-primary">
                              {moneySpaced(product.price)}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {on && (
                            <button
                              className="shrink-0 rounded-[75px] bg-primary px-[6px] py-1 text-xs font-medium text-white transition-colors"
                              onClick={(e) => {
                                e.stopPropagation()
                                addToCart({
                                  id: `${product.id}-${i}`,
                                  title: product.title.trim(),
                                  price: product.price,
                                  image: product.image,
                                  seller: product.seller.trim(),
                                  available: 1,
                                })
                                toast.success("Added to cart")
                              }}
                            >
                              Add to cart
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-foreground">Coupon code</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Enter coupon"
                    value={coupon}
                    disabled={discount > 0}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="flex-1 rounded-[100px] bg-gray20 px-3 py-3 text-xs font-medium text-foreground placeholder:text-zinc focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <button
                    disabled={!coupon.trim() && discount === 0}
                    onClick={() =>
                      discount > 0
                        ? (setDiscount(0), setCoupon(""))
                        : applyCoupon()
                    }
                    className={`h-[34px] w-[77px] shrink-0 rounded-[75px] px-[6px] py-1 text-xs font-medium text-white transition-colors hover:bg-primary disabled:opacity-60 ${
                      coupon.trim() || discount > 0 ? "bg-primary" : "bg-[#e3e3e3]"
                    }`}
                  >
                    {discount > 0 ? "Remove" : "Apply"}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-[15px] rounded-[12px] bg-destructive-surface px-3 py-[14px]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-foreground">
                      Total ({selected.length} item{selected.length > 1 ? "s" : ""})
                    </p>
                    <p className="text-sm font-bold text-primary">{moneySpaced(total)}</p>
                  </div>
                  <Link
                    className="flex w-[225px] max-w-[70%] items-center justify-between gap-2 rounded-[6px] bg-background p-2 transition-shadow hover:shadow-sm lg:max-w-[60%]"
                    to="/account/wallet"
                    onClick={onClose}
                  >
                    <div className="flex items-center gap-[5px]">
                      <div className="rounded bg-destructive-surface p-1">
                        <I_fceae9d className="h-2.5 w-2.5 text-foreground" />
                      </div>
                      <span className="text-xs font-medium text-foreground">Wallet Balance</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-foreground">{money(user.balance)}</span>
                      <I_45e1ba1 className="h-4 w-4 text-foreground" />
                    </div>
                  </Link>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={pay}
                    className="flex w-full items-center justify-center rounded-[75px] bg-primary py-4 text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:bg-primary/60"
                  >
                    Pay {moneySpaced(total)} Securely
                  </button>
                  <p className="text-center text-[10px] text-foreground">
                    ✅ Your payment is protected by GoFlexa Buyer Protection
                  </p>
                </div>
              </div>
            </div>
          </div>
          <Dialog.Close
            aria-label="Close"
            className="absolute right-4 top-4 text-foreground/70 transition-colors hover:text-foreground"
          >
            <I_1b74c57 className="h-[37px] w-[37px]" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
