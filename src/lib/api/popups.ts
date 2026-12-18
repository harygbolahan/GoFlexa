import { api } from "@/lib/api/client"

export type PopupFrequency = "every_visit" | "daily" | "weekly" | "monthly" | "once"

/** A popup an admin set up: the dashboard's (GET /popups) or the landing page's (GET /popups/landing). */
export interface DashboardPopup {
  id: number
  title: string
  body: string | null
  button_text: string | null
  /** A page in this app such as /account/wallet, or an https link. */
  button_url: string | null
  /** Only on landing popups: signed-out visitors have no account, so their browser applies it. */
  frequency?: PopupFrequency
}

export const popupsApi = {
  list: () => api<DashboardPopup[]>("/popups"),

  /** The popups for signed-out visitors on the landing page. No login needed. */
  landing: () => api<DashboardPopup[]>("/popups/landing", { token: false }),

  /** Tell the server this popup was shown, which starts its frequency clock for this customer. */
  seen: (id: number) => api<{ recorded: boolean }>(`/popups/${id}/seen`, { method: "POST" }),
}

const HOUR = 60 * 60 * 1000
const WINDOWS: Partial<Record<PopupFrequency, number>> = {
  daily: 24 * HOUR,
  weekly: 7 * 24 * HOUR,
  monthly: 30 * 24 * HOUR,
}
const key = (id: number) => `goflexa.popup.${id}`

/**
 * Signed-out visitors have no account to remember what they saw, so this
 * browser does. "Every visit" means once per browser session here, so closing
 * a popup and moving around the site doesn't bring it straight back.
 */
export const visitorPopups = {
  due(popup: DashboardPopup): boolean {
    try {
      const frequency = popup.frequency ?? "daily"

      if (frequency === "every_visit") return sessionStorage.getItem(key(popup.id)) === null

      const last = Number(localStorage.getItem(key(popup.id)))
      if (!last) return true
      if (frequency === "once") return false

      return Date.now() - last >= (WINDOWS[frequency] ?? 0)
    } catch {
      // Storage blocked: showing it is better than hiding an admin's notice.
      return true
    }
  },

  shown(popup: DashboardPopup) {
    try {
      if ((popup.frequency ?? "daily") === "every_visit") sessionStorage.setItem(key(popup.id), "1")
      else localStorage.setItem(key(popup.id), String(Date.now()))
    } catch {
      // Storage blocked: it just shows again next time.
    }
  },
}
