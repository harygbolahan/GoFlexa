import { api, apiPage } from "@/lib/api/client"

export type NotificationChannel = "database" | "mail" | "telegram"

/** GET /notifications/preferences */
export interface NotificationPreferences {
  channels: NotificationChannel[]
  telegram_linked: boolean
  /** `staff` events (staff alerts) are managed in the admin console, not here. */
  events: { event: string; label: string; staff?: boolean }[]
  /** event => channel => enabled */
  preferences: Record<string, Record<NotificationChannel, boolean>>
}

/** GET /telegram/link */
export interface TelegramLink {
  /** False until an admin sets up the bot. */
  available: boolean
  linked: boolean
  telegram_username: string | null
  linked_at: string | null
}

export interface TelegramLinkCode {
  code: string
  /** Opens the bot with the code pre-filled. */
  link: string
  expires_at: string
}

/** GET /notifications: one in-app notification. */
export interface AppNotification {
  id: string
  event: string
  title: string
  body: string
  /** Links: order (uuid), ticket (uuid), deposit (uuid)… */
  data: { order?: string; ticket?: string; deposit?: string; [key: string]: unknown }
  read_at: string | null
  created_at: string
}

/** Where a notification leads in the app, if anywhere. */
export function notificationLink(n: AppNotification): string | null {
  if (typeof n.data.ticket === "string") return `/account/support?ticket=${n.data.ticket}`
  if (typeof n.data.order === "string") return `/my-purchase?order=${n.data.order}`
  if (typeof n.data.deposit === "string") return "/account/wallet"
  if (n.event === "new_login") return "/account/settings?tab=security"
  if (n.event === "api_access_decided") return "/account/developer"
  return null
}

export const notificationsApi = {
  /** Newest first; meta.unread is the unread count across all pages. */
  list: async (perPage = 20) => {
    const { data, meta } = await apiPage<AppNotification>("/notifications", { query: { per_page: perPage } })
    return { items: data, unread: Number(meta.unread ?? 0) }
  },

  /** Marks these (or all, when no ids) as read; returns the unread count left. */
  markRead: (ids?: string[]) =>
    api<{ unread: number }>("/notifications/read", { method: "POST", body: ids ? { ids } : {} }),

  preferences: () => api<NotificationPreferences>("/notifications/preferences"),

  /** Only the event/channel pairs sent change; returns the full matrix. */
  updatePreferences: (changes: Record<string, Partial<Record<NotificationChannel, boolean>>>) =>
    api<NotificationPreferences>("/notifications/preferences", {
      method: "PATCH",
      body: { preferences: changes },
    }),

  telegram: () => api<TelegramLink>("/telegram/link"),

  telegramLinkCode: () => api<TelegramLinkCode>("/telegram/link-code", { method: "POST" }),

  unlinkTelegram: () => api<{ linked: false }>("/telegram/link", { method: "DELETE" }),
}
