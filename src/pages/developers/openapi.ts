import type { JsonSchema, OpenApiDocument, OpenApiOperation, OpenApiParameter } from "@/lib/api/developer"

/** One documented endpoint, flattened from the paths map. */
export interface Endpoint {
  method: string
  path: string
  op: OpenApiOperation
  /** Anchor id on the page. */
  id: string
}

export const TAG_LABEL: Record<string, string> = {
  general: "General",
  wallet: "Wallet",
  orders: "Orders",
  numbers: "Numbers",
  boosting: "Boosting",
  data: "Data",
  esim: "eSIM",
  accounts: "Accounts",
  tiers: "Tiers",
}

export const tagLabel = (tag: string) => TAG_LABEL[tag] ?? tag.charAt(0).toUpperCase() + tag.slice(1)

const METHOD_ORDER = ["get", "post", "patch", "put", "delete"]

/** Endpoints grouped by tag, in the document's tag order; GETs before writes within a path. */
export function groupEndpoints(spec: OpenApiDocument): { tag: string; description: string; endpoints: Endpoint[] }[] {
  const byTag = new Map<string, Endpoint[]>()

  for (const [path, operations] of Object.entries(spec.paths)) {
    for (const method of METHOD_ORDER) {
      const op = operations[method]
      if (!op) continue
      const tag = op.tags[0] ?? "general"
      const list = byTag.get(tag) ?? []
      list.push({ method, path, op, id: `op-${op.operationId}` })
      byTag.set(tag, list)
    }
  }

  const ordered = spec.tags.map((t) => t.name)
  for (const tag of byTag.keys()) if (!ordered.includes(tag)) ordered.push(tag)

  return ordered
    .filter((tag) => byTag.has(tag))
    .map((tag) => ({
      tag,
      description: spec.tags.find((t) => t.name === tag)?.description ?? "",
      endpoints: byTag.get(tag)!,
    }))
}

/* ------------------------------------------------------------------------ */
/* Schema tables                                                             */
/* ------------------------------------------------------------------------ */

export interface FieldRow {
  name: string
  type: string
  required: boolean
  notes: string[]
}

function typesOf(schema: JsonSchema): string[] {
  if (!schema.type) return []
  return Array.isArray(schema.type) ? schema.type : [schema.type]
}

export function typeLabel(schema: JsonSchema): string {
  const types = typesOf(schema).filter((t) => t !== "null")
  let label = types[0] ?? (schema.enum ? "string" : "any")
  if (label === "array") label = `${schema.items ? typeLabel(schema.items) : "any"}[]`
  if (schema.format === "uuid") label = "uuid"
  if (schema.pattern === "^\\d+(\\.\\d+)?$") label = "decimal string"
  return typesOf(schema).includes("null") ? `${label} | null` : label
}

export function constraintNotes(schema: JsonSchema): string[] {
  const notes: string[] = []
  if (schema.enum) notes.push(`One of: ${schema.enum.map((v) => `"${v}"`).join(", ")}`)
  const isText = typesOf(schema).includes("string") && schema.pattern === undefined
  if (isText && schema.minLength !== undefined && schema.maxLength !== undefined)
    notes.push(`${schema.minLength}–${schema.maxLength} characters`)
  else if (isText && schema.maxLength !== undefined) notes.push(`Up to ${schema.maxLength} characters`)
  if (schema.minimum !== undefined && schema.maximum !== undefined) notes.push(`${schema.minimum} to ${schema.maximum}`)
  else if (schema.minimum !== undefined) notes.push(`At least ${schema.minimum}`)
  else if (schema.maximum !== undefined) notes.push(`At most ${schema.maximum}`)
  if (schema.exclusiveMinimum !== undefined) notes.push(`More than ${schema.exclusiveMinimum}`)
  if (schema.maxItems !== undefined) notes.push(`Up to ${schema.maxItems} items`)
  if (schema.format === "uri") notes.push("A URL")
  if (schema.format === "email") notes.push("An email address")
  if (schema.description) notes.push(schema.description)
  return notes
}

/** Rows for an object schema: nested objects as a.b, arrays of objects as a[].b. */
export function fieldRows(schema: JsonSchema, prefix = ""): FieldRow[] {
  const rows: FieldRow[] = []
  const required = new Set(schema.required ?? [])

  for (const [name, child] of Object.entries(schema.properties ?? {})) {
    const full = prefix + name
    rows.push({ name: full, type: typeLabel(child), required: required.has(name), notes: constraintNotes(child) })
    if (child.properties) rows.push(...fieldRows(child, `${full}.`))
    if (child.items?.properties) rows.push(...fieldRows(child.items, `${full}[].`))
  }

  return rows
}

export function parameterRow(p: OpenApiParameter): FieldRow {
  return { name: p.name, type: typeLabel(p.schema), required: p.required, notes: constraintNotes(p.schema) }
}

/* ------------------------------------------------------------------------ */
/* Example values and code samples                                           */
/* ------------------------------------------------------------------------ */

const SAMPLE_UUID = "01936f2a-5c1e-7b3d-9a40-2f8e6c1d7b95"

/** Values that read better than "string" for common field names. */
const NAMED: Record<string, unknown> = {
  phone: "08031234567",
  country: "US",
  link: "https://instagram.com/example",
  service: "wa",
  reason: "The password does not work",
  username: "example",
  comments: "Great post!\nLove it",
  max_price: "5.00",
}

export function exampleValue(name: string, schema: JsonSchema): unknown {
  const key = name.replace(/\[\]$/, "")
  if (schema.enum?.length) return schema.enum[0]
  if (key in NAMED && (typesOf(schema).includes("string") || schema.pattern)) return NAMED[key]
  const types = typesOf(schema).filter((t) => t !== "null")
  const type = types[0] ?? "string"

  switch (type) {
    case "object":
      return exampleObject(schema)
    case "array":
      return schema.items ? [exampleValue(key, schema.items)] : []
    case "boolean":
      return true
    case "integer":
    case "number": {
      if (key === "quantity") return Math.max(schema.minimum ?? 1, Math.min(1000, schema.maximum ?? 1000))
      if (key.endsWith("_days")) return Math.max(schema.minimum ?? 1, 3)
      return schema.minimum !== undefined && schema.minimum > 1 ? schema.minimum : 1
    }
    default:
      if (schema.format === "uuid") return SAMPLE_UUID
      if (schema.format === "uri") return "https://example.com"
      if (schema.format === "email") return "you@example.com"
      if (schema.pattern === "^\\d+(\\.\\d+)?$") return "5.00"
      return "string"
  }
}

/** Required fields only (plus max_price, which every purchase should send). */
export function exampleObject(schema: JsonSchema): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  const required = new Set(schema.required ?? [])
  for (const [name, child] of Object.entries(schema.properties ?? {})) {
    if (required.has(name) || name === "max_price") out[name] = exampleValue(name, child)
  }
  return out
}

/** The body schema, or one variant of a oneOf. */
export function bodyVariants(op: OpenApiOperation): (JsonSchema & { title?: string })[] {
  const schema = op.requestBody?.content["application/json"].schema
  if (!schema) return []
  return schema.oneOf ?? [schema]
}

export interface SampleRequest {
  method: string
  url: string
  auth: boolean
  idempotent: boolean
  body: Record<string, unknown> | null
}

export function sampleRequest(base: string, e: Endpoint, variant = 0): SampleRequest {
  const params = e.op.parameters ?? []
  let path = e.path
  for (const p of params.filter((p) => p.in === "path")) {
    path = path.replace(`{${p.name}}`, String(exampleValue(p.name, p.schema)))
  }
  const query = params
    .filter((p) => p.in === "query" && p.required)
    .map((p) => `${encodeURIComponent(p.name)}=${encodeURIComponent(String(exampleValue(p.name, p.schema)))}`)
  const body = bodyVariants(e.op)[variant]

  return {
    method: e.method.toUpperCase(),
    url: `${base}${path}${query.length ? `?${query.join("&")}` : ""}`,
    auth: e.op.security.length > 0,
    idempotent: params.some((p) => p.in === "header" && p.name === "Idempotency-Key"),
    body: body ? exampleObject(body) : null,
  }
}

export function curlSample(r: SampleRequest): string {
  const lines = [`curl${r.method === "GET" ? "" : ` -X ${r.method}`} "${r.url}"`]
  if (r.auth) lines.push(`-H "Authorization: Bearer $API_TOKEN"`)
  lines.push(`-H "Accept: application/json"`)
  if (r.body) lines.push(`-H "Content-Type: application/json"`)
  if (r.idempotent) lines.push(`-H "Idempotency-Key: $(uuidgen)"`)
  if (r.body) lines.push(`-d '${JSON.stringify(r.body).replace(/'/g, "'\\''")}'`)
  return lines.join(" \\\n  ")
}

export function jsSample(r: SampleRequest): string {
  const headers = [
    r.auth ? "    Authorization: `Bearer ${process.env.API_TOKEN}`," : null,
    `    Accept: "application/json",`,
    r.body ? `    "Content-Type": "application/json",` : null,
    r.idempotent ? `    "Idempotency-Key": crypto.randomUUID(),` : null,
  ].filter(Boolean)
  const options = [
    r.method === "GET" ? null : `  method: "${r.method}",`,
    `  headers: {\n${headers.join("\n")}\n  },`,
    r.body ? `  body: JSON.stringify(${indent(JSON.stringify(r.body, null, 2), 2)}),` : null,
  ].filter(Boolean)

  return [
    `const res = await fetch("${r.url}", {`,
    ...options,
    `})`,
    `const { success, data, code, message } = await res.json()`,
  ].join("\n")
}

export function pythonSample(r: SampleRequest): string {
  const headers = [
    r.auth ? `"Authorization": f"Bearer {os.environ['API_TOKEN']}"` : null,
    `"Accept": "application/json"`,
    r.idempotent ? `"Idempotency-Key": str(uuid.uuid4())` : null,
  ].filter(Boolean)
  const imports = [r.auth ? "os" : null, r.idempotent ? "uuid" : null].filter(Boolean)
  const args = [
    `    "${r.url}",`,
    `    headers={${headers.join(", ")}},`,
    r.body ? `    json=${indent(pyLiteral(r.body), 4)},` : null,
    `    timeout=30,`,
  ].filter(Boolean)

  return [
    ...(imports.length ? [`import ${imports.join(", ")}`] : []),
    `import requests`,
    ``,
    `res = requests.${r.method.toLowerCase()}(`,
    ...args,
    `)`,
    `body = res.json()`,
  ].join("\n")
}

function indent(text: string, spaces: number): string {
  return text.replace(/\n/g, `\n${" ".repeat(spaces)}`)
}

/** A JSON value written as a Python literal (True/False/None). */
function pyLiteral(value: unknown, depth = 0): string {
  const pad = "    ".repeat(depth + 1)
  const end = "    ".repeat(depth)
  if (value === null || value === undefined) return "None"
  if (value === true) return "True"
  if (value === false) return "False"
  if (typeof value === "string") return JSON.stringify(value)
  if (typeof value === "number") return String(value)
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]"
    return `[\n${value.map((v) => pad + pyLiteral(v, depth + 1)).join(",\n")},\n${end}]`
  }
  const entries = Object.entries(value as Record<string, unknown>)
  if (entries.length === 0) return "{}"
  return `{\n${entries.map(([k, v]) => `${pad}${JSON.stringify(k)}: ${pyLiteral(v, depth + 1)}`).join(",\n")},\n${end}}`
}

/** The success status and example body, if the document recorded one. */
export function successExample(op: OpenApiOperation): { status: string; example: unknown } | null {
  for (const [status, response] of Object.entries(op.responses)) {
    if (status === "default") continue
    const example = response.content?.["application/json"]?.example
    if (example !== undefined) return { status, example }
  }
  return null
}
