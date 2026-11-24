import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { BrandLogo } from "@/components/BrandLogo"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { API_BASE_URL } from "@/lib/api/client"
import { apiTiers, tierName, usePublicConfig } from "@/lib/api/config"
import { ABILITY_LABEL, loadOpenApi, OPENAPI_URL, type DeveloperAbility, type OpenApiDocument } from "@/lib/api/developer"
import { CopyButton } from "@/pages/app/developer/CopyButton"
import { CodePanel, Endpoint, MethodBadge, type Language } from "./Endpoint"
import { groupEndpoints, tagLabel } from "./openapi"

const GUIDES = [
  { id: "start", label: "Getting started" },
  { id: "auth", label: "Authentication" },
  { id: "responses", label: "Requests and responses" },
  { id: "buying", label: "Buying safely" },
  { id: "orders", label: "Following orders" },
  { id: "limits", label: "Rate limits" },
  { id: "errors", label: "Errors" },
] as const

const LANGUAGE_KEY = "devdocs.language"

function savedLanguage(): Language {
  try {
    const v = localStorage.getItem(LANGUAGE_KEY)
    return v === "js" || v === "python" ? v : "curl"
  } catch {
    return "curl"
  }
}

/** Public API reference, built from the backend's OpenAPI document. */
export function DevelopersPage() {
  const [spec, setSpec] = useState<OpenApiDocument | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [language, setLanguage] = useState<Language>(savedLanguage)
  const [filter, setFilter] = useState("")

  useEffect(() => {
    let live = true
    loadOpenApi()
      .then((s) => live && setSpec(s))
      .catch((err: Error) => live && setError(err.message))
    return () => {
      live = false
    }
  }, [attempt])

  useEffect(() => {
    if (spec) document.title = `${spec.info.title} reference`
  }, [spec])

  // Jump to the #anchor once the content exists.
  useEffect(() => {
    if (!spec || !window.location.hash) return
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
  }, [spec])

  const chooseLanguage = (l: Language) => {
    setLanguage(l)
    try {
      localStorage.setItem(LANGUAGE_KEY, l)
    } catch {
      /* not remembered */
    }
  }

  const groups = useMemo(() => (spec ? groupEndpoints(spec) : []), [spec])
  const needle = filter.trim().toLowerCase()
  const navGroups = groups
    .map((g) => ({
      ...g,
      endpoints: g.endpoints.filter(
        (e) => !needle || e.path.toLowerCase().includes(needle) || e.op.summary.toLowerCase().includes(needle)
      ),
    }))
    .filter((g) => g.endpoints.length > 0)

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <DocsHeader />
      {error && (
        <div className="mx-auto max-w-md space-y-3 px-4 py-24 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <button
            type="button"
            className="appOutlineBtn mx-auto w-auto!"
            onClick={() => {
              setError(null)
              setAttempt((n) => n + 1)
            }}
          >
            Try again
          </button>
        </div>
      )}
      {!error && !spec && (
        <div className="flex justify-center py-32 text-primary">
          <Spinner className="size-7" />
        </div>
      )}
      {spec && (
        <div className="mx-auto flex max-w-[1500px] gap-8 px-4 lg:px-8">
          <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto py-8 lg:block">
            <nav className="space-y-6 text-sm">
              <div className="space-y-1">
                <p className="px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Guides</p>
                {GUIDES.map((g) => (
                  <a key={g.id} href={`#${g.id}`} className="block rounded px-2 py-1 hover:bg-border-light hover:text-primary">
                    {g.label}
                  </a>
                ))}
              </div>
              <div className="space-y-3">
                <p className="px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Reference</p>
                <input
                  type="search"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter endpoints"
                  className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
                />
                {navGroups.map((g) => (
                  <div key={g.tag} className="space-y-0.5">
                    <a href={`#tag-${g.tag}`} className="block px-2 py-1 font-semibold hover:text-primary">
                      {tagLabel(g.tag)}
                    </a>
                    {g.endpoints.map((e) => (
                      <a
                        key={e.id}
                        href={`#${e.id}`}
                        className="flex items-center gap-2 rounded px-2 py-1 text-muted-foreground hover:bg-border-light hover:text-foreground"
                      >
                        <MethodBadge method={e.method} small />
                        <span className="truncate">{e.op.summary}</span>
                      </a>
                    ))}
                  </div>
                ))}
                {navGroups.length === 0 && <p className="px-2 text-muted-foreground">No endpoint matches.</p>}
              </div>
            </nav>
          </aside>

          <main className="min-w-0 flex-1 py-8 lg:py-10">
            <MobileContents groups={groups} />
            <Intro spec={spec} />
            <Guides spec={spec} language={language} onLanguage={chooseLanguage} />
            {groups.map((g) => (
              <section key={g.tag} id={`tag-${g.tag}`} className="scroll-mt-20 pt-14">
                <h2 className="font-clash text-2xl font-semibold md:text-3xl">{tagLabel(g.tag)}</h2>
                {g.description && <p className="mt-2 max-w-3xl text-muted-foreground">{g.description}</p>}
                <div className="mt-4">
                  {g.endpoints.map((e) => (
                    <Endpoint key={e.id} endpoint={e} baseUrl={API_BASE_URL} language={language} onLanguage={chooseLanguage} />
                  ))}
                </div>
              </section>
            ))}
            <p className="mt-16 border-t border-border-light pt-6 text-xs text-muted-foreground">
              API version {spec.info.version}. Machine-readable:{" "}
              <a className="underline hover:text-primary" href={OPENAPI_URL} target="_blank" rel="noreferrer">
                OpenAPI 3.1 document
              </a>
              .
            </p>
          </main>
        </div>
      )}
    </div>
  )
}

function DocsHeader() {
  const { status } = useAuth()

  return (
    <header className="sticky top-0 z-40 border-b border-border-light bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-3 px-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="shrink-0">
            <BrandLogo className="h-7" />
          </Link>
          <span className="hidden h-5 w-px bg-border sm:block" />
          <span className="hidden truncate font-semibold sm:block">API reference</span>
        </div>
        <div className="flex items-center gap-2">
          {status === "authenticated" ? (
            <>
              <Link to="/home" className="hidden rounded-md px-3 py-1.5 text-sm font-medium hover:text-primary sm:block">
                Open app
              </Link>
              <Link to="/account/developer" className="appBtn w-auto! px-4! py-1.5!">
                Your tokens
              </Link>
            </>
          ) : (
            <>
              <Link to="/auth/sign-in" className="rounded-md px-3 py-1.5 text-sm font-medium hover:text-primary">
                Sign in
              </Link>
              <Link to="/auth/sign-up" className="appBtn w-auto! px-4! py-1.5!">
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

/** Phones and tablets: one select instead of the sidebar. */
function MobileContents({ groups }: { groups: ReturnType<typeof groupEndpoints> }) {
  return (
    <select
      aria-label="Jump to"
      className="mb-6 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm lg:hidden"
      value=""
      onChange={(e) => {
        if (e.target.value) document.getElementById(e.target.value)?.scrollIntoView()
      }}
    >
      <option value="">Jump to…</option>
      <optgroup label="Guides">
        {GUIDES.map((g) => (
          <option key={g.id} value={g.id}>
            {g.label}
          </option>
        ))}
      </optgroup>
      {groups.map((g) => (
        <optgroup key={g.tag} label={tagLabel(g.tag)}>
          {g.endpoints.map((e) => (
            <option key={e.id} value={e.id}>
              {e.method.toUpperCase()} {e.path}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}

function Intro({ spec }: { spec: OpenApiDocument }) {
  return (
    <section className="max-w-3xl space-y-4">
      <h1 className="font-clash text-3xl font-semibold md:text-4xl">{spec.info.title}</h1>
      <p className="text-lg text-muted-foreground">
        Buy foreign numbers, social boosts, data bundles, eSIMs and accounts from your own app, bot or shop. Every
        purchase is paid from your wallet, at your plan's prices.
      </p>
      <div className="space-y-1.5">
        <p className="text-sm font-semibold">Base URL</p>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-border-light px-3 py-2">
          <code className="min-w-0 flex-1 truncate font-mono text-sm">{API_BASE_URL}</code>
          <CopyButton text={API_BASE_URL} />
        </div>
      </div>
    </section>
  )
}

function Guide({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="max-w-3xl scroll-mt-20 space-y-3 pt-12">
      <h2 className="font-clash text-2xl font-semibold">{title}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed text-secondary-foreground">{children}</div>
    </section>
  )
}

const Code = ({ children }: { children: React.ReactNode }) => (
  <code className="rounded bg-border-light px-1.5 py-0.5 font-mono text-[13px]">{children}</code>
)

const ORDER_STATUSES: [string, string][] = [
  ["pending", "Accepted and being placed with the supplier."],
  ["active", "In progress: a number waiting for its SMS, a boost being delivered, an eSIM being prepared."],
  ["needs_review", "The supplier's answer was unclear and we are checking it. Don't buy again; it settles on its own."],
  ["completed", "Delivered. The details hold the code, credentials, eSIM profile or progress."],
  ["cancelled", "Cancelled before delivery. A refund follows."],
  ["refunded", "Money returned to your wallet, in full or in part (see refunded)."],
  ["failed", "The supplier refused it. Any charge is refunded automatically."],
]

function Guides({
  spec,
  language,
  onLanguage,
}: {
  spec: OpenApiDocument
  language: Language
  onLanguage: (l: Language) => void
}) {
  const config = usePublicConfig()
  const dev = spec["x-developer"]
  const plans = apiTiers(config).map((t) => tierName(config, t)).join(" or ")
  const errors = spec["x-error-codes"] ?? []
  const errorGroups = [...new Set(errors.map((e) => e.group))]
  const firstCall = {
    curl: `curl "${API_BASE_URL}/wallet" \\\n  -H "Authorization: Bearer $API_TOKEN" \\\n  -H "Accept: application/json"`,
    js: `const res = await fetch("${API_BASE_URL}/wallet", {\n  headers: {\n    Authorization: \`Bearer \${process.env.API_TOKEN}\`,\n    Accept: "application/json",\n  },\n})\nconst { data } = await res.json()\nconsole.log(data.balance) // { amount: "100.00", currency: "USD" }`,
    python: `import os\nimport requests\n\nres = requests.get(\n    "${API_BASE_URL}/wallet",\n    headers={"Authorization": f"Bearer {os.environ['API_TOKEN']}", "Accept": "application/json"},\n    timeout=30,\n)\nprint(res.json()["data"]["balance"])`,
  }[language]

  return (
    <>
      <Guide id="start" title="Getting started">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <Link className="font-medium text-primary hover:underline" to="/auth/sign-up">
              Create an account
            </Link>{" "}
            and add funds to your wallet. The API spends the same balance as the app.
          </li>
          <li>
            Move to the <strong>{plans}</strong> plan on the{" "}
            <Link className="font-medium text-primary hover:underline" to="/account/plans">
              Plans
            </Link>{" "}
            page. API access comes with it.
          </li>
          <li>
            Create a token under{" "}
            <Link className="font-medium text-primary hover:underline" to="/account/developer">
              Account → Developer API
            </Link>
            . Copy it when it's shown: it is shown only once.
          </li>
          <li>Make your first call, which reads your balance:</li>
        </ol>
        <CodePanel header={<LanguageTabs language={language} onLanguage={onLanguage} />} code={firstCall} />
      </Guide>

      <Guide id="auth" title="Authentication">
        <p>
          Send your token in the <Code>Authorization</Code> header as <Code>Bearer YOUR_TOKEN</Code> on every request.
          Keep it on your server: anyone holding it can spend your balance.
        </p>
        <div className="overflow-hidden rounded-xl border border-border-light">
          {(Object.entries(dev?.abilities ?? {}) as [DeveloperAbility, string][]).map(([ability, text]) => (
            <div key={ability} className="flex gap-3 border-b border-border-light px-3 py-2.5 text-sm last:border-b-0">
              <span className="w-20 shrink-0 font-semibold">{ABILITY_LABEL[ability]?.label ?? ability}</span>
              <span className="text-muted-foreground">{text}</span>
            </div>
          ))}
        </div>
        <p>
          Each token has the permissions you gave it, and may be limited to your server's IP addresses or set to
          expire. Tokens work on the endpoints in this reference only: funding, support and account settings stay in
          the app. A wrong or revoked token gets <Code>401 UNAUTHENTICATED</Code>; a missing permission gets{" "}
          <Code>403 DEVAPI_ABILITY_MISSING</Code>.
        </p>
      </Guide>

      <Guide id="responses" title="Requests and responses">
        <p>
          Send and expect JSON, with <Code>Accept: application/json</Code>. Every response has the same envelope:
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          <CodePanel header={<PanelLabel>Success</PanelLabel>} code={`{\n  "success": true,\n  "data": { … },\n  "meta": { … }\n}`} />
          <CodePanel
            header={<PanelLabel>Error</PanelLabel>}
            code={`{\n  "success": false,\n  "message": "Your wallet balance is too low…",\n  "code": "INSUFFICIENT_FUNDS",\n  "errors": { "balance": ["2.00"] }\n}`}
          />
        </div>
        <p>
          Money is always a string with two decimals and a currency, like{" "}
          <Code>{`{"amount": "12.50", "currency": "USD"}`}</Code>, so it never loses precision. Send amounts such as{" "}
          <Code>max_price</Code> as strings too.
        </p>
        <p>
          Lists are paged: pass <Code>page</Code> and <Code>per_page</Code>, and read <Code>meta.current_page</Code>,{" "}
          <Code>meta.last_page</Code> and <Code>meta.total</Code>. Prices in catalogs are already your plan's prices.
        </p>
      </Guide>

      <Guide id="buying" title="Buying safely">
        <p>
          Purchases take an <Code>Idempotency-Key</Code> header: a value you make up per purchase, such as a UUID or
          your own order id (letters, digits, <Code>-</Code> and <Code>_</Code>, up to 64 characters). If a request
          times out, send it again with the same key and body: for {dev?.idempotency_hours ?? 24} hours you get the
          first answer back instead of a second purchase. The same key with a different body is refused with{" "}
          <Code>IDEMPOTENCY_MISMATCH</Code>.
        </p>
        <p>
          Send <Code>max_price</Code>, the most you will pay in total. If the price has gone above it, nothing is
          charged and you get <Code>409 PRICE_CHANGED</Code> with the new total in <Code>errors.total</Code>. A
          purchase is charged in one step; if your balance is too low you get <Code>402 INSUFFICIENT_FUNDS</Code>.
        </p>
      </Guide>

      <Guide id="orders" title="Following orders">
        <p>
          A purchase answers with the order straight away. Most finish within seconds; some take longer (an SMS code,
          a boost delivered over hours). Ask for the order again with <Code>GET /orders/{"{uuid}"}</Code> or the
          product's own order endpoint every 10 to 30 seconds while it is <Code>pending</Code>, <Code>active</Code> or{" "}
          <Code>needs_review</Code>, and stop when it reaches any other status.
        </p>
        <div className="overflow-hidden rounded-xl border border-border-light">
          {ORDER_STATUSES.map(([status, text]) => (
            <div key={status} className="flex gap-3 border-b border-border-light px-3 py-2.5 text-sm last:border-b-0">
              <code className="w-28 shrink-0 font-mono text-[13px] font-semibold">{status}</code>
              <span className="text-muted-foreground">{text}</span>
            </div>
          ))}
        </div>
        <p>Refunds go back to your wallet automatically; you never need to ask for one over the API.</p>
      </Guide>

      <Guide id="limits" title="Rate limits">
        <p>
          Each token may make <strong>{dev?.rate_per_minute ?? 60} requests per minute</strong>. Every response carries{" "}
          <Code>X-RateLimit-Limit</Code> and <Code>X-RateLimit-Remaining</Code>. Over the limit you get{" "}
          <Code>429 TOO_MANY_REQUESTS</Code> with a <Code>Retry-After</Code> header in seconds; wait that long before
          trying again. Purchases have a separate, per-account limit.
        </p>
      </Guide>

      <Guide id="errors" title="Errors">
        <p>
          Use the HTTP status for the broad outcome and <Code>code</Code> for the exact reason; the{" "}
          <Code>message</Code> is written for people and may change. Field problems come back as{" "}
          <Code>422 VALIDATION_FAILED</Code> with <Code>errors</Code> naming each field.
        </p>
        {errorGroups.map((group) => (
          <div key={group} className="space-y-2">
            <h3 className="pt-2 font-semibold">{group}</h3>
            <div className="overflow-hidden rounded-xl border border-border-light">
              {errors
                .filter((e) => e.group === group)
                .map((e) => (
                  <div
                    key={e.code}
                    className="grid gap-1 border-b border-border-light px-3 py-2.5 text-sm last:border-b-0 md:grid-cols-[minmax(0,15rem)_3.5rem_minmax(0,1fr)] md:gap-3"
                  >
                    <code className="font-mono text-[13px] font-semibold break-all">{e.code}</code>
                    <span className="font-mono text-xs text-muted-foreground md:text-[13px]">{e.statuses.join(", ")}</span>
                    <span className="text-muted-foreground">{e.description}</span>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </Guide>
    </>
  )
}

function PanelLabel({ children }: { children: React.ReactNode }) {
  return <span className="text-xs font-medium text-white/70">{children}</span>
}

function LanguageTabs({ language, onLanguage }: { language: Language; onLanguage: (l: Language) => void }) {
  const tabs: [Language, string][] = [
    ["curl", "cURL"],
    ["js", "JavaScript"],
    ["python", "Python"],
  ]
  return (
    <div className="flex gap-1">
      {tabs.map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => onLanguage(id)}
          className={`rounded px-2 py-1 text-xs font-medium ${
            language === id ? "bg-white/15 text-white" : "text-white/60 hover:text-white"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
