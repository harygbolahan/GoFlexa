import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import { I_160745e, I_18a6e45, I_39bf426, I_7926f34 } from "@/components/icons/gen"
import { PickerModal } from "@/components/app/PickerModal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import {
  boostingApi,
  type BoostCategory,
  type BoostField,
  type BoostFields,
  type BoostOrder,
  type BoostQuote,
  type BoostServer,
  type BoostService,
} from "@/lib/api/boosting"
import { ApiError, errorMessage } from "@/lib/api/client"
import { formatMoney, toNumber } from "@/lib/api/wallet"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"
import { groupByPlatform, PlatformIcon, type Platform } from "./platforms"
import { QualityLegend } from "./QualityLegend"

const STEPS = ["Platform", "Category", "Service", "Details"]

/** Minutes between posts the panels accept for subscriptions. */
const SUBSCRIPTION_DELAYS = [0, 5, 10, 15, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 360, 420, 480, 540, 600]

const FIELD_LABEL: Record<string, string> = {
  link: "Link",
  quantity: "Quantity",
  comments: "Comments",
  usernames: "Usernames",
  hashtags: "Hashtags",
  hashtag: "Hashtag",
  username: "Username",
  media: "Media link",
  answer_number: "Answer number",
  min: "Minimum per post",
  max: "Maximum per post",
  posts: "New posts to cover",
  old_posts: "Old posts to cover",
  delay: "Delay between posts",
  expiry: "End date",
  groups: "Groups",
  country: "Country",
  device: "Device",
  type_of_traffic: "Traffic source",
  google_keyword: "Google keyword",
  referring_url: "Referring URL",
}

const FIELD_HINT: Record<string, string> = {
  link: "The post, profile or channel link",
  comments: "One comment per line",
  usernames: "One username per line",
  hashtags: "One hashtag per line",
  groups: "One group link per line",
  country: "Country code or name, e.g. US",
  google_keyword: "The search term visitors arrive from",
  referring_url: "The page visitors arrive from",
  old_posts: "Optional",
  expiry: "Optional",
}

const lines = (v: string | undefined) =>
  (v ?? "")
    .split(/\r\n|\r|\n/)
    .map((l) => l.trim())
    .filter(Boolean)

/** The fields that apply to the current values: a field with `when` only while that condition holds. */
const activeFields = (service: BoostService, values: Record<string, string>) =>
  service.fields.filter((f) => !f.when || Number(values[f.when.field]) === f.when.equals)

const priceLabel = (s: BoostService) => `${formatMoney(s.price)} ${s.price_per === "order" ? "per order" : "per 1,000"}`

/** The quantity the order is billed on, or null when the price is per order. */
function billedQuantity(service: BoostService, values: Record<string, string>): number | null {
  if (service.pricing === "per_post") {
    return (Number(values.max) || 0) * ((Number(values.posts) || 0) + (Number(values.old_posts) || 0))
  }
  if (!service.quantity_field) return null
  const field = service.fields.find((f) => f.name === service.quantity_field)
  return field?.input === "lines" ? lines(values[field.name]).length : Number(values[service.quantity_field]) || 0
}

function validate(service: BoostService, values: Record<string, string>): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const f of activeFields(service, values)) {
    const v = (values[f.name] ?? "").trim()
    if (f.required && !v) errors[f.name] = `${FIELD_LABEL[f.name] ?? f.name} is required`
  }
  const qf = service.quantity_field
  if (qf && !errors[qf]) {
    const n = billedQuantity(service, values) ?? 0
    if (n < service.min || n > service.max) {
      errors[qf] = `Between ${service.min.toLocaleString()} and ${service.max.toLocaleString()}`
    }
  }
  if (service.pricing === "per_post" && !errors.max && Number(values.max) < Number(values.min)) {
    errors.max = "Must be at least the minimum"
  }
  return errors
}

function toPayload(service: BoostService, values: Record<string, string>): BoostFields {
  const out: BoostFields = {}
  for (const f of activeFields(service, values)) {
    const v = (values[f.name] ?? "").trim()
    if (!v) continue
    if (f.input === "lines") out[f.name] = lines(v)
    else if (f.input === "number" || f.input === "select") out[f.name] = Number(v)
    else if (f.input === "date") {
      const [y, m, d] = v.split("-")
      out[f.name] = `${d}/${m}/${y}`
    } else out[f.name] = v
  }
  return out
}

function FieldInput({
  field,
  service,
  value,
  error,
  onChange,
}: {
  field: BoostField
  service: BoostService
  value: string
  error?: string
  onChange: (v: string) => void
}) {
  const label = FIELD_LABEL[field.name] ?? field.name
  const isQuantity = service.quantity_field === field.name
  const hint = isQuantity
    ? `${FIELD_HINT[field.name] ? FIELD_HINT[field.name] + " · " : ""}${service.min.toLocaleString()} – ${service.max.toLocaleString()}`
    : FIELD_HINT[field.name]
  const cls =
    "w-full rounded-lg border border-border-light bg-background px-4 py-3 text-[15px] text-foreground focus:border-primary focus:outline-none"

  let input: React.ReactNode
  if (field.name === "delay") {
    input = (
      <select className={cls} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose a delay</option>
        {SUBSCRIPTION_DELAYS.map((m) => (
          <option key={m} value={m}>
            {m === 0 ? "No delay" : m < 60 ? `${m} minutes` : `${m / 60} hour${m === 60 ? "" : "s"}`}
          </option>
        ))}
      </select>
    )
  } else if (field.input === "select") {
    input = (
      <select className={cls} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose {label.toLowerCase()}</option>
        {(field.options ?? []).map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    )
  } else if (field.input === "lines") {
    input = (
      <textarea
        rows={5}
        className={cls}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={FIELD_HINT[field.name]}
      />
    )
  } else {
    input = (
      <input
        className={cls}
        type={field.input === "number" ? "number" : field.input === "date" ? "date" : "text"}
        inputMode={field.input === "number" ? "numeric" : undefined}
        min={isQuantity ? service.min : field.input === "number" ? 0 : undefined}
        max={isQuantity ? service.max : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.name === "link" ? "https://…" : isQuantity ? String(service.min) : undefined}
      />
    )
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-foreground">
        {label}
        {!field.required && <span className="ml-1 text-xs font-normal text-muted-foreground">(optional)</span>}
      </label>
      {input}
      {error ? (
        <span className="text-xs text-destructive">{error}</span>
      ) : (
        hint && <span className="text-xs text-muted-foreground">{hint}</span>
      )}
    </div>
  )
}

export function BoostWizard({ onClose, onPlaced }: { onClose: () => void; onPlaced: (order: BoostOrder) => void }) {
  const { wallet, refreshWallet } = useApp()
  const [step, setStep] = useState(0)
  const [servers, setServers] = useState<BoostServer[] | null>(null)
  const [serverId, setServerId] = useState<number | null>(null)
  const [categories, setCategories] = useState<BoostCategory[] | null>(null)
  const [loadError, setLoadError] = useState<string>()
  const [q, setQ] = useState("")
  const [platform, setPlatform] = useState<Platform | null>(null)
  const [category, setCategory] = useState<string | null>(null)
  const [services, setServices] = useState<BoostService[] | null>(null)
  const [service, setService] = useState<BoostService | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [quoted, setQuoted] = useState<{ key: string; quote: BoostQuote | null } | null>(null)
  const [placing, setPlacing] = useState(false)
  const [serverPicker, setServerPicker] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())

  useEffect(() => {
    let live = true
    boostingApi.servers().then(
      (list) => live && setServers(list),
      (err) => live && setLoadError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    if (!servers?.length) return
    let live = true
    boostingApi.categories(serverId).then(
      (list) => live && setCategories(list),
      (err) => live && setLoadError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [servers, serverId])

  useEffect(() => {
    if (!category) return
    let live = true
    boostingApi.services({ server: serverId, category }).then(
      (page) => live && setServices(page.data),
      (err) => {
        if (!live) return
        setServices([])
        toast.error(errorMessage(err))
      }
    )
    return () => {
      live = false
    }
  }, [serverId, category])

  const groups = useMemo(() => groupByPlatform(categories ?? []), [categories])
  const shownGroups = groups.filter((g) => g.platform.name.toLowerCase().includes(q.trim().toLowerCase()))
  const platformCategories = groups.find((g) => g.platform === platform)?.categories ?? []

  // Live price for the current quantity (debounced).
  const qty = service ? billedQuantity(service, values) : null
  const priceable =
    !!service && (qty === null || (service.pricing === "per_post" ? qty > 0 : qty >= service.min && qty <= service.max))
  const quoteKey = service && priceable ? `${service.id}:${qty ?? "flat"}` : null
  useEffect(() => {
    if (!service || !quoteKey) return
    let live = true
    const timer = setTimeout(() => {
      boostingApi.price(service.id, qty).then(
        (quote) => live && setQuoted({ key: quoteKey, quote }),
        (err) => {
          if (!live) return
          setQuoted({ key: quoteKey, quote: null })
          toast.error(errorMessage(err))
        }
      )
    }, 400)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [service, quoteKey, qty])
  const quote = quoted?.key === quoteKey ? quoted.quote : null
  const quoting = quoteKey !== null && quoted?.key !== quoteKey
  const short = quote !== null && toNumber(quote.price) > toNumber(wallet?.balance)

  const pickServer = (id: number | null) => {
    setServerId(id)
    setCategories(null)
    setPlatform(null)
    setCategory(null)
    setServices(null)
    setService(null)
    setStep(0)
  }

  const pickService = (s: BoostService) => {
    setService(s)
    setValues(s.fields.some((f) => f.name === "delay") ? { delay: "0" } : {})
    setErrors({})
    setIdempotencyKey(crypto.randomUUID())
    setStep(3)
  }

  const place = async () => {
    if (!service) return
    const next = validate(service, values)
    setErrors(next)
    if (Object.keys(next).length) return
    setPlacing(true)
    try {
      const order = await boostingApi.order(service.id, toPayload(service, values), quote?.price.amount ?? null, idempotencyKey)
      void refreshWallet()
      toast.success("Boost order placed")
      onPlaced(order)
    } catch (err) {
      if (err instanceof ApiError && err.code === "VALIDATION_FAILED") {
        const fieldErrors: Record<string, string> = {}
        for (const [k, msgs] of Object.entries(err.errors)) fieldErrors[k.split(".")[0]] ??= msgs[0]
        setErrors(fieldErrors)
      } else if (err instanceof ApiError && err.code === "PRICE_CHANGED") {
        const total = err.field("total")
        if (total && quoteKey) {
          setQuoted({ key: quoteKey, quote: { price: { amount: total, currency: "USD" }, expires_at: "" } })
        }
        setIdempotencyKey(crypto.randomUUID())
        toast.warning(err.message)
      } else if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        toast.error(
          <span>
            {err.message}{" "}
            <Link to={VERIFY_EMAIL_PATH} state={{ send: true, from: "/boost" }} className="underline">
              Verify now
            </Link>
          </span>
        )
      } else {
        toast.error(errorMessage(err))
      }
    } finally {
      setPlacing(false)
    }
  }

  const back = () => (step === 0 ? onClose() : setStep(step - 1))
  const serverLabel = servers?.find((s) => s.id === serverId)?.label ?? "All servers"

  let body: React.ReactNode
  if (loadError) {
    body = <p className="py-10 text-center text-sm text-muted-foreground">{loadError}</p>
  } else if (!servers || (servers.length > 0 && !categories)) {
    body = (
      <div className="flex justify-center py-10 text-primary">
        <Spinner className="size-8" />
      </div>
    )
  } else if (!servers.length || !groups.length) {
    body = (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Boosting is unavailable right now. Please check back later.
      </p>
    )
  } else if (step === 0) {
    body = (
      <>
        {servers.length > 1 && (
          <button
            type="button"
            onClick={() => setServerPicker(true)}
            className="flex w-full items-center justify-between rounded-lg border border-border-light px-4 py-3 text-left text-sm"
          >
            <span>
              <span className="text-muted-foreground">Server: </span>
              <span className="font-medium text-foreground">{serverLabel}</span>
            </span>
            <I_18a6e45 className="size-4 text-muted-foreground" />
          </button>
        )}
        <div className="flex flex-col gap-1">
          <p className="text-[15px] font-semibold text-foreground">Choose a platform</p>
          <p className="text-xs text-muted-foreground">Pick the platform you want to boost. Not listed? Look under &quot;Other&quot;.</p>
        </div>
        <div className="relative w-full">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground">
            <I_39bf426 className="size-4" />
          </span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="block h-11 w-full appearance-none rounded-full border border-border bg-background px-10 text-sm shadow-sm focus:border-primary focus:outline-none"
            placeholder="Search platform"
          />
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {shownGroups.map(({ platform: p, categories: cats }) => (
            <button
              key={p.name}
              type="button"
              onClick={() => {
                setPlatform(p)
                setStep(1)
              }}
              className="group flex flex-col items-center gap-2 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
            >
              <PlatformIcon platform={p} />
              <span className="line-clamp-1 w-full text-xs font-medium text-foreground">{p.name}</span>
              <span className="text-[10px] text-muted-foreground">
                {cats.reduce((n, c) => n + c.services, 0)} services
              </span>
            </button>
          ))}
        </div>
      </>
    )
  } else if (step === 1 && platform) {
    body = (
      <>
        <p className="text-[15px] font-semibold text-foreground">What do you want on {platform.name}?</p>
        <div className="flex flex-col gap-2">
          {platformCategories.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => {
                setCategory(c.name)
                setServices(null)
                setStep(2)
              }}
              className="flex items-center justify-between gap-3 rounded-xl border border-border-light px-4 py-3 text-left transition hover:border-primary/40 hover:bg-primary/5"
            >
              <span className="text-sm font-medium text-foreground">{c.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {c.services} service{c.services === 1 ? "" : "s"}
              </span>
            </button>
          ))}
        </div>
      </>
    )
  } else if (step === 2) {
    body = (
      <>
        <QualityLegend />
        <p className="text-[15px] font-semibold text-foreground">{category}</p>
        {!services ? (
          <div className="flex justify-center py-10 text-primary">
            <Spinner className="size-8" />
          </div>
        ) : services.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">No services in this category right now.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {services.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => pickService(s)}
                className="flex flex-col gap-1.5 rounded-xl border border-border-light px-4 py-3 text-left transition hover:border-primary/40 hover:bg-primary/5"
              >
                <span className="text-sm font-medium text-foreground">{s.name}</span>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="font-semibold text-primary">{priceLabel(s)}</span>
                  {s.price_per !== "order" && (
                    <span>
                      Min {s.min.toLocaleString()} · Max {s.max.toLocaleString()}
                    </span>
                  )}
                  {servers.length > 1 && <span>{s.server}</span>}
                  {s.refill && <span className="rounded bg-success-surface px-1.5 py-0.5 text-success">Refill</span>}
                  {s.cancel && <span className="rounded bg-info-surface px-1.5 py-0.5 text-info">Cancel</span>}
                </span>
              </button>
            ))}
          </div>
        )}
      </>
    )
  } else if (step === 3 && service) {
    body = (
      <>
        <div className="flex flex-col gap-1">
          <p className="text-[15px] font-semibold text-foreground">{service.name}</p>
          <p className="text-xs text-muted-foreground">
            {priceLabel(service)}
            {service.refill && " · Refill available"}
            {service.cancel && " · Can be cancelled"}
          </p>
        </div>
        <div className="flex flex-col gap-4">
          {activeFields(service, values).map((f) => (
            <FieldInput
              key={f.name}
              field={f}
              service={service}
              value={values[f.name] ?? ""}
              error={errors[f.name]}
              onChange={(v) => {
                setValues((prev) => ({ ...prev, [f.name]: v }))
                setErrors((prev) => ({ ...prev, [f.name]: "" }))
              }}
            />
          ))}
        </div>
        <div className="flex items-center justify-between rounded-lg bg-gray20 px-4 py-3 text-sm">
          <span className="text-muted-foreground">Total</span>
          <span className="font-semibold text-foreground">
            {quoting ? <Spinner className="size-4" /> : quote ? formatMoney(quote.price) : "—"}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Balance: {formatMoney(wallet?.balance)}</span>
          {short && (
            <Link to="/account/wallet" className="font-medium text-destructive underline">
              Not enough balance – Add funds
            </Link>
          )}
        </div>
        <button
          type="button"
          disabled={placing || quoting || short}
          onClick={() => void place()}
          className="flex h-[50px] w-full items-center justify-center rounded-full bg-primary px-6 font-satoshi text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {placing ? <Spinner /> : quote ? `Pay ${formatMoney(quote.price)}` : "Place order"}
        </button>
      </>
    )
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Back button"
          onClick={back}
          className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:size-10 lg:size-12"
        >
          <I_7926f34 className="size-4 lg:size-5" />
        </button>
        <div className="flex flex-col">
          <p className="font-satoshi text-xl font-bold text-foreground md:text-2xl lg:text-[28px]">Boost Service</p>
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
      <div className="flex w-full flex-col gap-4 bg-background lg:rounded-2xl lg:p-6">{body}</div>

      <PickerModal
        open={serverPicker}
        title="Server"
        placeholder="Search server"
        items={[{ id: "all", label: "All servers" }, ...(servers ?? []).map((s) => ({ id: String(s.id), label: s.label }))]}
        onClose={() => setServerPicker(false)}
        onPick={(i) => {
          pickServer(i.id === "all" ? null : Number(i.id))
          setServerPicker(false)
        }}
      />
    </div>
  )
}
