import { API_BASE_URL, api, apiPage } from "@/lib/api/client"
import type { User } from "@/lib/api/auth"
import type { ApiMoney } from "@/lib/api/wallet"

export type DeveloperAbility = "dev:read" | "dev:orders"

export const ABILITY_LABEL: Record<DeveloperAbility, { label: string; hint: string }> = {
  "dev:read": { label: "Read", hint: "Catalogs, prices, orders and wallet (GET requests)" },
  "dev:orders": { label: "Orders", hint: "Buy, cancel, refill, finish and report" },
}

/** GET /developer/tokens: a token without its secret. */
export interface DeveloperToken {
  id: number
  name: string
  /** A non-secret hint, e.g. "gfx_vDjj…ada0". null on tokens made before hints existed. */
  hint: string | null
  abilities: DeveloperAbility[]
  /** null = any IP. */
  allowed_ips: string[] | null
  last_used_at: string | null
  /** null = never expires. */
  expires_at: string | null
  created_at: string
}

export interface DeveloperTokenLimits {
  max_tokens: number
  rate_per_minute: number
}

export interface CreateTokenInput {
  name: string
  abilities: DeveloperAbility[]
  allowed_ips?: string[] | null
  expires_in_days?: number | null
}

export type ApiAccessStatus = "pending" | "approved" | "rejected" | "revoked"

/** One request for API access, as its owner sees it (no staff note). */
export interface ApiAccessRequest {
  id: number
  status: ApiAccessStatus
  use_case: string
  website: string | null
  expected_volume: string | null
  balance_at_request: ApiMoney
  /** What the admin wrote to the user when they decided. */
  message: string | null
  created_at: string
  decided_at: string | null
}

/** GET /developer/access: the rule, the user's balance against it, and their latest request. */
export interface ApiAccessState {
  enabled: boolean
  requests_open: boolean
  requires_approval: boolean
  has_access: boolean
  min_balance: ApiMoney
  balance: ApiMoney
  meets_minimum: boolean
  can_request: boolean
  request: ApiAccessRequest | null
}

export interface ApiAccessInput {
  use_case: string
  website?: string | null
  expected_volume?: string | null
}

export const developerApi = {
  access: () => api<ApiAccessState>("/developer/access"),

  /** 402 API_ACCESS_BALANCE_TOO_LOW below the minimum; 409 when one is already waiting or access exists. */
  requestAccess: (input: ApiAccessInput) =>
    api<ApiAccessState & { user: User }>("/developer/access-request", { method: "POST", body: input }),

  /** Throws 403 DEVAPI_TIER_NOT_ALLOWED / DEVAPI_DISABLED when the user can't use the API. */
  list: async (): Promise<{ tokens: DeveloperToken[]; limits: DeveloperTokenLimits }> => {
    const { data, meta } = await apiPage<DeveloperToken>("/developer/tokens")
    return {
      tokens: data,
      limits: {
        max_tokens: Number(meta.max_tokens ?? 10),
        rate_per_minute: Number(meta.rate_per_minute ?? 60),
      },
    }
  },

  /** The plain token is in this response only. */
  create: (input: CreateTokenInput) =>
    api<DeveloperToken & { token: string }>("/developer/tokens", { method: "POST", body: input }),

  /** A new secret for the same token, in this response only. The old secret stops working at once. */
  regenerate: (id: number) =>
    api<DeveloperToken & { token: string }>(`/developer/tokens/${id}/regenerate`, { method: "POST" }),

  revoke: (id: number) => api<null>(`/developer/tokens/${id}`, { method: "DELETE" }),
}

/* ----------------------------------------------------------------------------
 * The OpenAPI document (GET /openapi.json, public, not enveloped).
 * Only the parts the docs page reads are typed.
 * ------------------------------------------------------------------------- */

export interface JsonSchema {
  type?: string | string[]
  format?: string
  enum?: (string | number)[]
  const?: unknown
  pattern?: string
  description?: string
  minimum?: number
  maximum?: number
  exclusiveMinimum?: number
  minLength?: number
  maxLength?: number
  minItems?: number
  maxItems?: number
  properties?: Record<string, JsonSchema>
  required?: string[]
  items?: JsonSchema
  oneOf?: (JsonSchema & { title?: string })[]
  title?: string
  $ref?: string
}

export interface OpenApiParameter {
  name: string
  in: "path" | "query" | "header" | "cookie"
  required: boolean
  description?: string
  schema: JsonSchema
}

export interface OpenApiResponse {
  description?: string
  $ref?: string
  content?: { "application/json"?: { schema?: JsonSchema; example?: unknown } }
}

export interface OpenApiOperation {
  operationId: string
  summary: string
  description?: string
  tags: string[]
  parameters?: OpenApiParameter[]
  requestBody?: { required: boolean; content: { "application/json": { schema: JsonSchema } } }
  responses: Record<string, OpenApiResponse>
  security: Record<string, string[]>[]
  "x-required-ability"?: DeveloperAbility
}

export interface ErrorCode {
  code: string
  statuses: number[]
  group: string
  description: string
}

export interface OpenApiDocument {
  openapi: string
  info: { title: string; version: string; description?: string }
  servers: { url: string }[]
  tags: { name: string; description: string }[]
  paths: Record<string, Record<string, OpenApiOperation>>
  "x-developer"?: {
    rate_per_minute: number
    idempotency_hours: number
    abilities: Record<DeveloperAbility, string>
    rate_limit_headers: string[]
  }
  "x-error-codes"?: ErrorCode[]
}

export const OPENAPI_URL = `${API_BASE_URL}/openapi.json`

let spec: Promise<OpenApiDocument> | null = null

/** Fetched once per page load; a failed fetch is retried on the next call. */
export function loadOpenApi(): Promise<OpenApiDocument> {
  spec ??= fetch(OPENAPI_URL, { headers: { Accept: "application/json" } })
    .then((res) => {
      if (!res.ok) throw new Error(`The API reference could not be loaded (${res.status}).`)
      return res.json() as Promise<OpenApiDocument>
    })
    .catch((err: unknown) => {
      spec = null
      throw err instanceof TypeError
        ? new Error("We can't reach the server. Check your connection and try again.")
        : err
    })
  return spec
}
