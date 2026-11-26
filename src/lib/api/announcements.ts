import { api } from "@/lib/api/client"

/** GET /announcements/popup: an announcement the admin sent as a popup. */
export interface AnnouncementPopup {
  id: number
  title: string
  /** One entry per paragraph, with the person's name already filled in. */
  lines: string[]
  action_text: string | null
  action_url: string | null
}

export const announcementsApi = {
  /** The oldest popup this person has not closed yet, or null. */
  popup: () => api<AnnouncementPopup | null>("/announcements/popup"),

  dismiss: (id: number) => api<{ dismissed: boolean }>(`/announcements/popup/${id}/dismiss`, { method: "POST" }),
}
