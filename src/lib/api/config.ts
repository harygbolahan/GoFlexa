import { useEffect, useState } from "react"
import { api } from "@/lib/api/client"

/**
 * GET /config — the public, admin-set settings the UI renders from. Only the
 * keys the UI reads so far are typed; every group may hold more.
 */
export interface PublicConfig {
  auth?: {
    phone_requirement?: "required" | "optional" | "hidden"
    require_email_verification?: boolean
    allow_username_change?: boolean
  }
  features?: {
    registration_open?: boolean
    numbers?: boolean
    boosting?: boolean
    data?: boolean
    esim?: boolean
    logs?: boolean
    funding?: boolean
    proxy?: boolean
    giftcards?: boolean
    /** Airtime top-ups, sold under Data. */
    airtime?: boolean
    tutorials?: boolean
    /** Selling long-term number rentals (needs numbers on too). */
    rentals?: boolean
    /** On = the service shows a coming-soon page and can't be bought. */
    esim_coming_soon?: boolean
    proxy_coming_soon?: boolean
    giftcards_coming_soon?: boolean
  }
  data?: {
    /** Refuse a number whose prefix belongs to another network (off = ported numbers allowed). */
    require_prefix_match?: boolean
    airtime_min_ngn?: number
    airtime_max_ngn?: number
  }
  brand?: {
    name?: string
    support_email?: string | null
    support_telegram?: string | null
    support_whatsapp?: string | null
    instagram_url?: string | null
    x_url?: string | null
    tiktok_url?: string | null
    footer_text?: string | null
  }
  devapi?: {
    enabled?: boolean
    rate_per_minute?: number
    /** Whether the "request API access" form is open. */
    request_enabled?: boolean
    /** Wallet balance (USD, decimal string) needed to ask for access. */
    min_balance_usd?: string
  }
  referrals?: { enabled?: boolean }
  /** Spend levels, lowest first (amounts are USD decimal strings). */
  levels?: {
    list?: { key: string; name: string; min_spend: string; discount_pct: string; benefits: string[] }[]
  }
  support?: {
    categories?: { key: string; label: string }[]
    max_attachments?: number
    max_attachment_mb?: number
    /** e.g. "Fast response usually in minutes"; null hides it. */
    response_note?: string | null
  }
  /** Ad and analytics pixels: "{platform}_enabled" / "{platform}_id", event labels, custom code (lib/tracking.ts reads them). */
  tracking?: Record<string, string | boolean | null>
  [group: string]: unknown
}

let pending: Promise<PublicConfig> | null = null

/** Fetched once per page load; a failed fetch is retried on the next call. */
export function loadPublicConfig(): Promise<PublicConfig> {
  pending ??= api<PublicConfig>("/config", { token: false }).catch((err) => {
    pending = null
    throw err
  })
  return pending
}

/** null until loaded (or if the server can't be reached). */
export function usePublicConfig(): PublicConfig | null {
  const [config, setConfig] = useState<PublicConfig | null>(null)

  useEffect(() => {
    let live = true
    loadPublicConfig()
      .then((c) => live && setConfig(c))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])

  return config
}

/** Defaults match the backend's, for when the config hasn't loaded. */
export const phoneRequirement = (c: PublicConfig | null) => c?.auth?.phone_requirement ?? "optional"
export const emailVerificationRequired = (c: PublicConfig | null) =>
  c?.auth?.require_email_verification ?? true
export const registrationOpen = (c: PublicConfig | null) => c?.features?.registration_open ?? true

export const devApiEnabled = (c: PublicConfig | null) => c?.devapi?.enabled ?? true
export const apiAccessRequestsOpen = (c: PublicConfig | null) => devApiEnabled(c) && (c?.devapi?.request_enabled ?? true)
export const apiAccessMinBalance = (c: PublicConfig | null) => Number(c?.devapi?.min_balance_usd ?? 20)
/** Logs & accounts has an on/off switch only (no coming-soon page). */
export const logsEnabled = (c: PublicConfig | null) => c?.features?.logs !== false
/** Whether new number rentals are on sale (they are foreign numbers too). */
export const rentalsEnabled = (c: PublicConfig | null) =>
  c?.features?.numbers !== false && c?.features?.rentals !== false
/** Off by default on the backend; hidden until /config says it's on. */
export const referralsEnabled = (c: PublicConfig | null) => c?.referrals?.enabled === true
/** The Tutorials page, on unless an admin switched it off. */
export const tutorialsEnabled = (c: PublicConfig | null) => c?.features?.tutorials !== false

/** Services that have a coming-soon switch (features.{service}_coming_soon). */
export type SoonService = "esim" | "proxy" | "giftcards"

/**
 * off = switched off (hidden), soon = coming-soon page, live = the shop.
 * Until /config loads, a service with a coming-soon switch counts as soon
 * (the backend default), so the mock shop never flashes.
 */
export type ServiceState = "off" | "soon" | "live"

export function serviceState(c: PublicConfig | null, service: SoonService): ServiceState {
  if (c?.features?.[service] === false) return "off"
  return c?.features?.[`${service}_coming_soon`] === false ? "live" : "soon"
}

/** A Telegram setting as a link: accepts https://t.me/x, t.me/x, @x or x. */
export function telegramLink(value: string | null | undefined): string | null {
  const v = value?.trim()
  if (!v) return null
  if (/^https?:\/\//i.test(v)) return v
  return `https://t.me/${v.replace(/^(t\.me\/|@)/i, "")}`
}

/** "@handle" from a Telegram setting (link or handle), for display. */
export function telegramHandle(value: string | null | undefined): string | null {
  const link = telegramLink(value)
  const handle = link?.replace(/^https?:\/\/(www\.)?t\.me\//i, "").split(/[/?#]/)[0]
  return handle ? `@${handle}` : null
}

/** The admin-set contact details and social links, trimmed; null when unset. */
export function useBrand() {
  const brand = usePublicConfig()?.brand
  const clean = (v: string | null | undefined) => v?.trim() || null
  return {
    name: clean(brand?.name) ?? "GoFlexa",
    email: clean(brand?.support_email),
    telegram: telegramLink(brand?.support_telegram),
    telegramHandle: telegramHandle(brand?.support_telegram),
    whatsapp: clean(brand?.support_whatsapp),
    instagram: clean(brand?.instagram_url),
    x: clean(brand?.x_url),
    tiktok: clean(brand?.tiktok_url),
    footerText: clean(brand?.footer_text),
  }
}
