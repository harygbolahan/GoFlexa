import { useMemo, useState } from "react"
import { ABILITY_LABEL } from "@/lib/api/developer"
import { CopyButton } from "@/pages/app/developer/CopyButton"
import {
  bodyVariants,
  curlSample,
  fieldRows,
  jsSample,
  parameterRow,
  pythonSample,
  sampleRequest,
  successExample,
  type Endpoint as EndpointData,
  type FieldRow,
} from "./openapi"

const METHOD_STYLE: Record<string, string> = {
  get: "bg-success/15 text-success",
  post: "bg-primary/15 text-primary",
  patch: "bg-warning/15 text-warning",
  put: "bg-warning/15 text-warning",
  delete: "bg-destructive/15 text-destructive",
}

export function MethodBadge({ method, small }: { method: string; small?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 justify-center rounded font-mono font-bold uppercase ${
        small ? "w-11 px-1 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs"
      } ${METHOD_STYLE[method] ?? "bg-border-light text-foreground"}`}
    >
      {method === "delete" ? "del" : method}
    </span>
  )
}

const LANGUAGES = [
  { id: "curl", label: "cURL", build: curlSample },
  { id: "js", label: "JavaScript", build: jsSample },
  { id: "python", label: "Python", build: pythonSample },
] as const

type Language = (typeof LANGUAGES)[number]["id"]

/** One endpoint: what it does, its inputs, a request in three languages and a real response. */
export function Endpoint({
  endpoint,
  baseUrl,
  language,
  onLanguage,
}: {
  endpoint: EndpointData
  baseUrl: string
  language: Language
  onLanguage: (l: Language) => void
}) {
  const { op, method, path } = endpoint
  const variants = bodyVariants(op)
  const [variant, setVariant] = useState(0)
  const params = (op.parameters ?? []).filter((p) => p.in !== "header")
  const idempotent = (op.parameters ?? []).some((p) => p.name === "Idempotency-Key")
  const ability = op["x-required-ability"]
  const example = successExample(op)
  const request = useMemo(() => sampleRequest(baseUrl, endpoint, variant), [baseUrl, endpoint, variant])
  const code = LANGUAGES.find((l) => l.id === language)!.build(request)

  return (
    <article id={endpoint.id} className="scroll-mt-24 border-t border-border-light py-8 first:border-t-0">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <div className="space-y-2">
            <h3 className="font-clash text-xl font-semibold">{op.summary}</h3>
            <div className="flex min-w-0 items-center gap-2">
              <MethodBadge method={method} />
              <code className="truncate font-mono text-sm">{path}</code>
            </div>
            {op.description && <p className="text-sm text-muted-foreground">{op.description}</p>}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {ability ? (
                <Chip title={ABILITY_LABEL[ability]?.hint}>Token permission: {ABILITY_LABEL[ability]?.label ?? ability}</Chip>
              ) : (
                <Chip>No token needed</Chip>
              )}
              {idempotent && <Chip>Accepts Idempotency-Key</Chip>}
            </div>
          </div>

          {params.length > 0 && <FieldTable title="Parameters" rows={params.map(parameterRow)} showWhere={params} />}

          {variants.length > 0 && (
            <div className="space-y-2">
              {variants.length > 1 && (
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold">Body for</p>
                  <div className="flex flex-wrap gap-1.5">
                    {variants.map((v, i) => (
                      <button
                        key={v.title ?? i}
                        type="button"
                        onClick={() => setVariant(i)}
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-xs ${
                          i === variant
                            ? "border-primary bg-primary text-white"
                            : "border-border text-muted-foreground hover:border-primary hover:text-primary"
                        }`}
                      >
                        {v.title ?? `Option ${i + 1}`}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    The service's <code className="font-mono">type</code> decides which body it takes.
                  </p>
                </div>
              )}
              <FieldTable title="JSON body" rows={fieldRows(variants[variant] ?? variants[0])} />
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-3">
          <CodePanel
            header={
              <div className="flex gap-1">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => onLanguage(l.id)}
                    className={`rounded px-2 py-1 text-xs font-medium ${
                      language === l.id ? "bg-white/15 text-white" : "text-white/60 hover:text-white"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            }
            code={code}
          />
          {example && (
            <CodePanel
              header={
                <span className="text-xs font-medium text-white/70">
                  Response <span className="ml-1 rounded bg-success/25 px-1.5 py-0.5 font-mono text-success">{example.status}</span>
                </span>
              }
              code={JSON.stringify(example.example, null, 2)}
              collapsible
            />
          )}
        </div>
      </div>
    </article>
  )
}

function Chip({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <span title={title} className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">
      {children}
    </span>
  )
}

function FieldTable({
  title,
  rows,
  showWhere,
}: {
  title: string
  rows: FieldRow[]
  showWhere?: { name: string; in: string }[]
}) {
  if (rows.length === 0) return null
  const where = new Map(showWhere?.map((p) => [p.name, p.in]))

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{title}</p>
      <div className="overflow-hidden rounded-xl border border-border-light">
        <ul className="divide-y divide-border-light">
          {rows.map((row) => (
            <li key={row.name} className="space-y-1 px-3 py-2.5">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <code className="font-mono text-sm font-semibold break-all">{row.name}</code>
                <span className="font-mono text-xs text-muted-foreground">{row.type}</span>
                {where.get(row.name) === "path" && <span className="text-xs text-muted-foreground">in path</span>}
                {row.required ? (
                  <span className="text-xs font-semibold text-primary">required</span>
                ) : (
                  <span className="text-xs text-muted-foreground">optional</span>
                )}
              </div>
              {row.notes.length > 0 && <p className="text-xs text-muted-foreground">{row.notes.join(". ")}</p>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Code always sits on a dark panel, in both themes. */
export function CodePanel({
  header,
  code,
  collapsible,
}: {
  header?: React.ReactNode
  code: string
  collapsible?: boolean
}) {
  const long = collapsible && code.split("\n").length > 18
  const [open, setOpen] = useState(!long)

  return (
    <div className="overflow-hidden rounded-xl bg-neutral-950 text-neutral-100">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-1.5">
        {header ?? <span />}
        <CopyButton
          text={code}
          className="rounded px-2 py-1 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white"
        />
      </div>
      <pre
        className={`overflow-x-auto p-3 font-mono text-xs leading-relaxed ${open ? "max-h-[32rem]" : "max-h-64"} overflow-y-auto`}
      >
        <code>{code}</code>
      </pre>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="w-full border-t border-white/10 py-1.5 text-xs text-white/70 hover:text-white"
        >
          {open ? "Show less" : "Show full response"}
        </button>
      )}
    </div>
  )
}

export type { Language }
