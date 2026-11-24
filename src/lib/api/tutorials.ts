import { apiPage } from "@/lib/api/client"

/** GET /tutorials — public; featured first, then in the admin's order. */
export interface Tutorial {
  id: number
  title: string
  description: string | null
  video_url: string
  /** YouTube or Vimeo player URL; null means open video_url in a new tab. */
  embed_url: string | null
  thumbnail_url: string | null
  category: string | null
  icon: string | null
  color: string | null
  highlight: boolean
}

export const tutorialsApi = {
  list: async (category?: string) => {
    const { data, meta } = await apiPage<Tutorial>("/tutorials", {
      query: category ? { category } : undefined,
    })
    const categories = Array.isArray(meta.categories) ? (meta.categories as string[]) : []
    return { tutorials: data, categories }
  },
}
