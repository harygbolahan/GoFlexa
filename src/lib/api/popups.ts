import { api } from "@/lib/api/client"

/** GET /popups: the popups due for this customer now, in the admin's order. */
export interface DashboardPopup {
  id: number
  title: string
  body: string | null
  button_text: string | null
  /** A page in this app such as /account/wallet, or an https link. */
  button_url: string | null
}

export const popupsApi = {
  list: () => api<DashboardPopup[]>("/popups"),

  /** Tell the server this popup was shown, which starts its frequency clock for this customer. */
  seen: (id: number) => api<{ recorded: boolean }>(`/popups/${id}/seen`, { method: "POST" }),
}
