import { Dialog } from "radix-ui"
import {
  I_0d1950a,
  I_448d97b,
  I_4a6ff24,
  I_6a0da61,
  I_7e252ca,
  I_9c63e40,
  I_9e6ee9d,
  I_b327d95,
  I_bcef605,
  I_c29eeea,
  I_ce8e7b9,
  I_d4aeca1,
  I_f2bdce7,
} from "@/components/icons/gen"
import { PriceRange } from "@/components/app/PriceRange"
import type { CategoryKey } from "@/mock/categories"

export const PRICE_MIN = 0
export const PRICE_MAX = 1000

const CATEGORIES: {
  label: string
  key: CategoryKey
  Icon: React.ComponentType<{ className?: string }>
}[] = [
  { label: "Social Media", key: "social", Icon: I_bcef605 },
  { label: "Emails & Messaging Service", key: "numbers", Icon: I_6a0da61 },
  { label: "Giftcards", key: "giftcards", Icon: I_ce8e7b9 },
  { label: "VPN & PROXYs", key: "vpn", Icon: I_9e6ee9d },
  { label: "Websites", key: "others", Icon: I_b327d95 },
  { label: "E-commerce Platforms", key: "others", Icon: I_448d97b },
  { label: "Gaming", key: "gaming", Icon: I_7e252ca },
  { label: "Accounts & Subscriptions", key: "subscription", Icon: I_0d1950a },
  { label: "Others", key: "others", Icon: I_d4aeca1 },
]

export interface FilterState {
  category: CategoryKey | null
  price: [number, number]
}

export const DEFAULT_FILTERS: FilterState = {
  category: null,
  price: [PRICE_MIN, PRICE_MAX],
}

interface FilterDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  value: FilterState
  onChange: (v: FilterState) => void
}

export function FilterDrawer({
  open,
  onOpenChange,
  value,
  onChange,
}: FilterDrawerProps) {
  const dirty =
    value.category !== null ||
    value.price[0] !== PRICE_MIN ||
    value.price[1] !== PRICE_MAX

  const setPrice = (i: 0 | 1, raw: string) => {
    const n = Math.max(PRICE_MIN, Math.min(PRICE_MAX, Number(raw) || 0))
    onChange({
      ...value,
      price:
        i === 0
          ? [Math.min(n, value.price[1]), value.price[1]]
          : [value.price[0], Math.max(n, value.price[0])],
    })
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[999] bg-black/50 data-[state=closed]:animate-overlay-hide data-[state=open]:animate-overlay-show" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 left-auto z-[1000] flex h-full w-full max-w-[420px] flex-col overflow-y-auto border-none bg-background shadow-lg outline-none data-[state=closed]:animate-slide-out-right data-[state=open]:animate-slide-in-right"
        >
          <div className="flex items-center justify-between border-b border-card-border p-4">
            <Dialog.Title className="title text-base font-semibold text-foreground">
              Filters
            </Dialog.Title>
            <Dialog.Close className="flex size-9 items-center justify-center rounded-full border border-border text-secondary-foreground outline-none">
              <I_9c63e40 className="size-[18px]" />
              <span className="sr-only">Close</span>
            </Dialog.Close>
          </div>
          <div className="p-2">
            <aside className="sticky top-24 w-full shrink-0 overflow-y-auto rounded-xl bg-gray20 lg:max-h-[calc(100vh-140px)]">
              <div className="p-5 pb-2">
                <h3 className="text-base font-semibold text-foreground">
                  Filter
                </h3>
              </div>
              <div className="flex flex-col">
                <h3 className="border-b border-b-card-border px-5 pb-2 font-medium text-foreground">
                  Account Category
                </h3>
                <div className="no-scrollbar overflow-y-auto pt-2">
                  {CATEGORIES.map((c, i) => {
                    const first =
                      CATEGORIES.findIndex((x) => x.key === c.key) === i
                    const on = value.category === c.key && first
                    return (
                      <div key={c.label} className="px-5 py-1.5 2xl:py-2">
                        <div
                          className="flex cursor-pointer items-center justify-between"
                          onClick={() =>
                            onChange({
                              ...value,
                              category: value.category === c.key ? null : c.key,
                            })
                          }
                        >
                          <h2
                            className={`flex items-center gap-1 text-sm font-medium md:text-base 2xl:gap-1.5 ${
                              on ? "text-primary" : "text-sidebar"
                            }`}
                          >
                            <c.Icon className="size-5" /> {c.label}
                          </h2>
                          <div
                            className="cursor-pointer"
                            style={{
                              transform: on ? "rotate(180deg)" : "none",
                              transition: "transform .2s",
                            }}
                          >
                            <I_c29eeea />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="w-full px-5 py-4">
                  <p className="mb-4 text-sm font-medium text-foreground">
                    Price range
                  </p>
                  <PriceRange
                    min={PRICE_MIN}
                    max={PRICE_MAX}
                    value={value.price}
                    onChange={(price) => onChange({ ...value, price })}
                  />
                  <div className="mt-5 flex items-center justify-between gap-2">
                    {(["Minimum", "Maximum"] as const).map((label, i) => (
                      <div key={label} className="contents">
                        {i === 1 && (
                          <div className="h-px w-2 rounded-sm bg-muted-foreground"></div>
                        )}
                        <div className="flex w-[121px] flex-col rounded-lg border border-border px-3 py-2">
                          <span className="text-[10px] text-muted-foreground">
                            {label}
                          </span>
                          <div className="flex items-center gap-0.5">
                            <I_f2bdce7 className="text-sm text-foreground" />
                            <input
                              type="number"
                              value={value.price[i as 0 | 1]}
                              onChange={(e) =>
                                setPrice(i as 0 | 1, e.target.value)
                              }
                              className="w-full [appearance:textfield] border-none bg-transparent p-0 text-base text-foreground outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={!dirty}
                    onClick={() => onChange(DEFAULT_FILTERS)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-[75px] bg-primary py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none"
                  >
                    <I_4a6ff24 className="size-4" />
                    Reset filters
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
