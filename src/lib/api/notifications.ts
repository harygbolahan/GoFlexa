import { api } from "@/lib/api/client"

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

export const notificationsApi = {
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
