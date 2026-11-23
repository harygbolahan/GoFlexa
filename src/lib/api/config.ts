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
    /** On = the service shows a coming-soon page and can't be bought. */
    esim_coming_soon?: boolean
    proxy_coming_soon?: boolean
    giftcards_coming_soon?: boolean
  }
  data?: {
    /** Refuse a number whose prefix belongs to another network (off = ported numbers allowed). */
    require_prefix_match?: boolean
  }
  brand?: {
    name?: string
    support_email?: string | null
    support_telegram?: string | null
    support_whatsapp?: string | null
  }
  support?: {
    categories?: { key: string; label: string }[]
    max_attachments?: number
    max_attachment_mb?: number
    /** e.g. "Fast response usually in minutes"; null hides it. */
    response_note?: string | null
  }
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
