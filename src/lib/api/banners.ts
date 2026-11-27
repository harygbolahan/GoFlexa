import { api } from "@/lib/api/client"

/** GET /banners: the dashboard banners (a picture, optionally linked) that are on and inside their dates, in the admin's order. */
export interface Banner {
  id: number
  /** The admin's name for it, used as the picture's description. */
  title: string
  /** An https link, or a page in this app such as /sms-service. */
  link_url: string | null
  image_url: string
}

export const bannersApi = {
  list: () => api<Banner[]>("/banners"),
}
