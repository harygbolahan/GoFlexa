import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import {
  I_02fc921,
  I_160745e,
  I_18a6e45,
  I_39bf426,
  I_4235ee4,
  I_7926f34,
  I_8a191ae,
  I_e8a6170,
  I_f219f2d,
  I_f36f16c,
} from "@/components/icons/gen"
import { useApp } from "@/context/AppContext"
import { useUserState } from "@/lib/useUserState"
import { money, shortDate } from "@/mock/helpers"

type TileKind = { img: string } | { icon: React.ComponentType<{ className?: string }>; cls: string }

const FEATURED: { name: string; tile: TileKind }[] = [
  { name: "Apple", tile: { img: "apple.png" } },
  { name: "Audiomack", tile: { img: "audio-mac.png" } },
  { name: "Bluesky", tile: { img: "bluesky.png" } },
  { name: "Discord", tile: { img: "discord.png" } },
  { name: "Facebook", tile: { img: "facebook.png" } },
  { name: "Google", tile: { icon: I_e8a6170, cls: "border border-border-light bg-white text-[#4285F4]" } },
  { name: "Instagram", tile: { img: "instagram.png" } },
  { name: "Kick", tile: { img: "kick.jpg" } },
  { name: "Likee", tile: { icon: I_f36f16c, cls: "bg-[#FE2C55] text-white" } },
  { name: "LinkedIn", tile: { img: "linkedin.png" } },
  { name: "Pinterest", tile: { img: "pinterest.png" } },
  { name: "Quora", tile: { img: "quora.png" } },
  { name: "Reddit", tile: { img: "reddit.png" } },
  { name: "Shopee", tile: { img: "shopee.png" } },
  { name: "Snapchat", tile: { img: "snapchat.png" } },
  { name: "Spotify", tile: { img: "spotify.png" } },
  { name: "Telegram", tile: { img: "telegram.png" } },
  { name: "TikTok", tile: { img: "tiktok.png" } },
  { name: "Twitch", tile: { icon: I_8a191ae, cls: "bg-[#9146FF] text-white" } },
  { name: "Website", tile: { img: "website.png" } },
  { name: "WhatsApp", tile: { img: "whatsapp.png" } },
  { name: "X (Twitter)", tile: { icon: I_02fc921, cls: "bg-black text-white" } },
  { name: "Yandex", tile: { img: "yandex.png" } },
  { name: "YouTube", tile: { img: "youtube.png" } },
]

const MORE = [
  "Amazon", "Clubhouse", "Dailymotion", "Deezer", "Dribbble", "eBay", "Etsy", "Flickr", "GitHub",
  "Goodreads", "Imgur", "Medium", "Mixcloud", "Naver", "Odnoklassniki", "OnlyFans", "Patreon",
  "Rumble", "Signal", "SoundCloud", "Steam", "Threads", "Tinder", "Tumblr", "Vimeo", "VK", "Weibo",
  "Zalo", "Other",
].map((name) => ({ name, tile: { letter: name[0] } }))

const SUBCATEGORIES = ["Followers", "Likes", "Views", "Comments", "Shares", "Subscribers"]

const SERVICE_TYPES = [
  { id: "std", name: "Standard · mixed quality", per1000: 1.2, min: 50, max: 50000, note: "Starts in ~1 hour" },
  { id: "hq", name: "Premium · high quality", per1000: 3.4, min: 50, max: 20000, note: "Starts in ~10 minutes" },
  { id: "fast", name: "Instant · no drop", per1000: 5.9, min: 100, max: 10000, note: "Starts instantly, 30-day refill" },
]

const STEPS = ["Category", "Sub category", "Service", "Details"]

interface BoostOrder {
  id: string
  platform: string
  subcategory: string
  service: string
  link: string
  quantity: number
  price: number
  createdAt: string
}

export function BoostPage() {
  const navigate = useNavigate()
  const { spend } = useApp()
  const [orders, setOrders] = useUserState<BoostOrder[]>("boost", [])
  const [wizard, setWizard] = useState(false)
  const [step, setStep] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [q, setQ] = useState("")
  const [platform, setPlatform] = useState<string | null>(null)
  const [sub, setSub] = useState<string | null>(null)
  const [service, setService] = useState<(typeof SERVICE_TYPES)[number] | null>(null)
  const [link, setLink] = useState("")
  const [quantity, setQuantity] = useState("")

  const platforms = useMemo(() => {
    const all = showAll || q ? [...FEATURED, ...MORE] : FEATURED
    return all.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))
  }, [showAll, q])

  const qty = Number(quantity) || 0
  const total = service ? Math.round(((service.per1000 * qty) / 1000) * 100) / 100 : 0

  const reset = () => {
    setStep(0)
    setPlatform(null)
    setSub(null)
    setService(null)
    setLink("")
    setQuantity("")
    setQ("")
    setShowAll(false)
  }

  const open = () => {
    reset()
    setWizard(true)
  }

  const goBack = () => {
    if (step === 0) setWizard(false)
    else setStep(step - 1)
  }

  const place = () => {
    if (!platform || !sub || !service) return
    if (!/^(https?:\/\/|@)\S+/i.test(link.trim())) return void toast.error("Enter a valid link or @username")
    if (qty < service.min || qty > service.max) {
      return void toast.error(`Quantity must be between ${service.min} and ${service.max}`)
    }
    if (!spend(total)) return void toast.error("Insufficient balance. Please fund your wallet.")
    setOrders((prev) => [
      {
        id: crypto.randomUUID(),
        platform,
        subcategory: sub,
        service: service.name,
        link: link.trim(),
        quantity: qty,
        price: total,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
    toast.success("Boost order placed")
    setWizard(false)
  }

  if (wizard) {
    return (
      <div className="flex w-full flex-col gap-4">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back button"
              onClick={goBack}
              className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:size-10 lg:size-12"
            >
              <I_7926f34 className="size-4 lg:size-5" />
            </button>
            <div className="flex flex-col">
              <p className="font-satoshi text-xl font-bold text-foreground md:text-2xl lg:text-[28px]">
                Boost Service
              </p>
              <p className="text-xs text-muted-foreground sm:hidden">
                Step {step + 1} of 4 — {STEPS[step]}
              </p>
            </div>
          </div>
          <ol className="hidden items-center gap-2 sm:flex">
            {STEPS.map((label, i) => {
              const done = i <= step
              return (
                <li key={label} className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={i > step}
                    onClick={() => setStep(i)}
                    className={`flex items-center gap-2 rounded-full px-2 py-1 text-sm transition ${
                      done ? "cursor-pointer text-foreground" : "cursor-not-allowed text-muted-foreground"
                    }`}
                  >
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                        done ? "border-primary bg-primary text-white" : "border-border-light text-muted-foreground"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className={i === step ? "font-semibold" : "font-medium"}>{label}</span>
                  </button>
                  {i < STEPS.length - 1 && <I_160745e className="size-4 shrink-0 text-border-light" />}
                </li>
              )
            })}
          </ol>

          <div className="flex w-full flex-col gap-4 bg-background lg:rounded-2xl lg:p-6">
            {step === 0 && (
              <>
                <div className="flex flex-col gap-1">
                  <p className="text-[15px] font-semibold text-foreground">Choose a platform</p>
                  <p className="text-xs text-muted-foreground">
                    Pick the platform you want to boost. Not listed? Choose &quot;Other&quot;.
                  </p>
                </div>
                <div className="relative w-full">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground 2xl:left-4">
                    <I_39bf426 className="size-4" />
                  </span>
                  <input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    className="block h-11 w-full appearance-none rounded-full border border-border bg-background px-2 py-2 pr-10 pl-10 text-sm shadow-sm focus:border-primary focus:outline-none"
                    placeholder="Search platform"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                  {platforms.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => {
                        setPlatform(p.name)
                        setStep(1)
                      }}
                      className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                    >
                      {"img" in p.tile ? (
                        <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                          <img
                            alt={p.name}
                            className="absolute inset-0 size-full object-contain"
                            src={`/assets/product/${p.tile.img}`}
                          />
                        </span>
                      ) : "icon" in p.tile ? (
                        <span
                          className={`flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm transition group-hover:scale-105 lg:size-10 ${p.tile.cls}`}
                        >
                          <p.tile.icon className="size-1/2" />
                        </span>
                      ) : (
                        <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-bold text-muted-foreground transition group-hover:scale-105 lg:size-10">
                          {p.tile.letter}
                        </span>
                      )}
                      <span className="line-clamp-1 w-full text-xs font-medium text-foreground">{p.name}</span>
                    </button>
                  ))}
                </div>
                {!q && (
                  <button
                    type="button"
                    onClick={() => setShowAll((s) => !s)}
                    className="mx-auto flex items-center gap-1.5 rounded-full border border-border-light px-4 py-2 text-xs font-medium text-foreground transition hover:bg-muted"
                  >
                    {showAll ? "Show fewer platforms" : `Show ${MORE.length} more platforms`}
                    <I_18a6e45 className={`size-4 transition ${showAll ? "rotate-180" : ""}`} />
                  </button>
                )}
              </>
            )}

            {step === 1 && (
              <>
                <p className="text-[15px] font-semibold text-foreground">What do you want on {platform}?</p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {SUBCATEGORIES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setSub(s)
                        setStep(2)
                      }}
                      className="rounded-2xl border border-border-light p-4 text-sm font-medium text-foreground transition hover:border-primary/40 hover:bg-primary/5"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <p className="text-[15px] font-semibold text-foreground">
                  {platform} {sub} — choose a service
                </p>
                <div className="flex flex-col gap-2.5">
                  {SERVICE_TYPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setService(s)
                        setStep(3)
                      }}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-border-light p-4 text-left transition hover:border-primary/40 hover:bg-primary/5"
                    >
                      <span>
                        <span className="block text-sm font-semibold text-foreground">{s.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {s.note} · min {s.min} · max {s.max.toLocaleString()}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm font-bold text-primary">{money(s.per1000)}/1000</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 3 && service && (
              <>
                <p className="text-[15px] font-semibold text-foreground">
                  {platform} · {sub} · {service.name}
                </p>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-foreground">Link or username</label>
                  <input
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https://… or @username"
                    className="w-full rounded-xl border border-border-light bg-background p-4 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-foreground">
                    Quantity ({service.min} – {service.max.toLocaleString()})
                  </label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder={String(service.min)}
                    className="w-full rounded-xl border border-border-light bg-background p-4 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-secondary p-4 text-sm">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-bold text-primary">{money(total)}</span>
                </div>
                <button
                  type="button"
                  disabled={!qty}
                  onClick={place}
                  className="flex h-[50px] w-full items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white disabled:opacity-60"
                >
                  Place order
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Back button"
            onClick={() => navigate(-1)}
            className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden md:size-10 lg:size-12"
          >
            <I_7926f34 className="size-4 lg:size-5" />
          </button>
          <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
            Boost Service
          </p>
        </div>
        <button
          type="button"
          onClick={open}
          className="flex h-9 shrink-0 items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-xs text-white lg:h-[50px] lg:px-12 lg:text-sm"
        >
          Boost Service
        </button>
      </div>
      <div className="flex w-full flex-col gap-5">
        <a
          href="https://youtu.be/gRisMI-7V_E?si=dBe0KeBAJweHsGep"
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
        >
          <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
          <span className="flex-1 text-xs font-medium text-foreground">
            Watch how to boost your social media services
          </span>
          <I_f219f2d className="size-5 shrink-0 text-primary" />
        </a>
        <div className="flex w-full flex-col items-center rounded-[32px] py-6 md:bg-background md:px-4">
          {orders.length === 0 ? (
            <div className="flex w-full flex-col items-center gap-5 py-16">
              <div className="flex size-16 items-center justify-center rounded-full bg-gray20">
                <I_39bf426 className="size-6 text-muted-foreground" />
              </div>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <p className="text-[15px] font-medium text-foreground">No boosted services</p>
                <p className="text-xs text-muted-foreground">All boosted service will show here</p>
              </div>
              <button
                type="button"
                onClick={open}
                className="flex h-[50px] w-full max-w-[354px] items-center justify-center rounded-full bg-primary px-6 py-3 font-satoshi text-sm text-white"
              >
                Boost Service
              </button>
            </div>
          ) : (
            <div className="flex w-full flex-col gap-3 px-2 md:px-0">
              {orders.map((o) => (
                <div key={o.id} className="flex flex-col gap-1.5 rounded-[22px] border border-card-border bg-gray20/50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-medium text-foreground">
                      {o.platform} {o.subcategory}
                    </h3>
                    <span className="rounded-full bg-warning-surface px-2 py-0.5 text-[11px] font-medium text-warning">
                      In progress
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{o.link}</p>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      {o.quantity.toLocaleString()} · {money(o.price)}
                    </span>
                    <span>{shortDate(o.createdAt)}</span>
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
