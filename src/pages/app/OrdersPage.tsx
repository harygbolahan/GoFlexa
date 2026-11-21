import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { I_506a6de, I_62b828b } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { useApp, type Order } from "@/context/AppContext"
import { money } from "@/mock/helpers"

const TABS = ["All", "Pending", "Completed", "Cancelled"] as const
type Tab = (typeof TABS)[number]

const STATUS_STYLE: Record<Order["status"], string> = {
  completed: "bg-success-surface text-success",
  pending: "bg-warning-surface text-warning",
  cancelled: "bg-destructive-surface text-destructive",
  refunded: "bg-info-surface text-info",
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  })

export function OrdersPage() {
  const navigate = useNavigate()
  const { orders } = useApp()
  const [tab, setTab] = useState<Tab>("All")
  const [query, setQuery] = useState("")
  const [active, setActive] = useState<Order | null>(null)

  const visible = useMemo(
    () =>
      orders.filter(
        (o) =>
          (tab === "All" || o.status === tab.toLowerCase()) &&
          `${o.title} ${o.seller}`
            .toLowerCase()
            .includes(query.trim().toLowerCase())
      ),
    [orders, tab, query]
  )

  return (
    <div>
      <div className="layout xl:max-w-5xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex w-full max-w-[676px] items-center gap-2">
            <button
              className="-ml-2 flex shrink-0 items-center justify-center p-2 text-foreground transition-opacity hover:opacity-80 md:hidden dark:text-white"
              aria-label="Go back"
              onClick={() => navigate(-1)}
            >
              <I_506a6de className="size-5 sm:size-6 md:h-7 md:w-7" />
            </button>
            <div className="flex flex-1 flex-col items-start justify-center gap-0.5">
              <h1 className="font-satoshi text-sm leading-normal font-bold text-foreground md:text-[28px] dark:text-white">
                My Purchase
              </h1>
              <p className="font-satoshi text-xs leading-normal font-normal text-muted-foreground md:text-base md:leading-[1.5rem] dark:text-muted-foreground">
                All orders placed on your platform
              </p>
            </div>
          </div>
          <div className="flex w-full items-center gap-2 md:w-[295px]">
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
        </div>
        <div className="mt-2 w-full rounded-2xl bg-background py-2 md:mt-4 md:p-6">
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
          <div className="space-y-4 pt-4 md:px-6">
            {visible.length === 0 ? (
              <div className="flex min-h-[48vh] w-full flex-col items-center justify-center rounded-2xl bg-background">
                <img
                  alt="order image"
                  width="120"
                  height="120"
                  className="size-[84px] md:size-28"
                  src="/assets/account/orders.png"
                />
                <h3 className="subTitle pt-5">No Purchases Found</h3>
                <p className="pt-1 text-center text-muted-foreground">
                  Your completed and pending purchases show here
                </p>
              </div>
            ) : (
              visible.map((o) => (
                <div
                  key={o.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActive(o)}
                  onKeyDown={(e) => e.key === "Enter" && setActive(o)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-[22px] border border-card-border bg-gray20/50 p-2.5 outline-none focus-visible:ring-2 focus-visible:ring-primary md:p-4"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-3">
                    <div className="relative size-12 shrink-0 md:size-16">
                      <img
                        alt={o.title}
                        className="absolute inset-0 size-full object-contain"
                        src={o.image ?? "/assets/product/other.png"}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
                      <h3 className="truncate text-base font-medium text-foreground">
                        {o.title}
                      </h3>
                      <span className="text-xs text-foreground">
                        <span className="font-normal">By </span>
                        <span className="font-medium">{o.seller}</span>
                        <span className="text-muted-foreground">
                          {" "}
                          · Qty {o.quantity}
                        </span>
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(o.createdAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-[17px] font-medium whitespace-nowrap text-foreground">
                      {money(o.amount)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${STATUS_STYLE[o.status]}`}
                    >
                      {o.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Modal open={!!active} onClose={() => setActive(null)} width={460}>
        {active && (
          <div className="flex flex-col gap-4 p-6">
            <div className="flex items-center gap-3">
              <img
                alt=""
                className="size-14 object-contain"
                src={active.image ?? "/assets/product/other.png"}
              />
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-foreground">
                  {active.title}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {active.seller} · {formatDate(active.createdAt)}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-gray20 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order ID</span>
                <span className="font-medium text-foreground">
                  {active.id.slice(0, 8)}
                </span>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-muted-foreground">Quantity</span>
                <span className="font-medium text-foreground">
                  {active.quantity}
                </span>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-muted-foreground">Amount paid</span>
                <span className="font-medium text-foreground">
                  {money(active.amount)}
                </span>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLE[active.status]}`}
                >
                  {active.status}
                </span>
              </div>
            </div>
            {active.delivery && (
              <div className="rounded-xl border border-card-border p-4 text-sm text-foreground">
                <p className="mb-1 text-xs font-bold">Delivery details</p>
                {active.delivery}
              </div>
            )}
            <div className="flex gap-3">
              <button
                className="appOutlineBtn w-full"
                onClick={() => {
                  toast.info(
                    "Support request noted. Our team will reach out shortly."
                  )
                  setActive(null)
                }}
              >
                Report issue
              </button>
              <button className="appBtn w-full" onClick={() => setActive(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
