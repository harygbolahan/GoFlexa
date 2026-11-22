import { useEffect, useState } from "react"
import { toast } from "react-toastify"
import { errorMessage, type Page } from "@/lib/api/client"

/**
 * A "load more" list over a paginated endpoint. `fetchPage` must be stable
 * (useCallback); bump `version` to reload from page 1.
 */
export function usePagedList<T>(fetchPage: (page: number) => Promise<Page<T>>, version = 0) {
  const [items, setItems] = useState<T[] | null>(null)
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string>()

  useEffect(() => {
    let live = true
    fetchPage(1).then(
      (res) => {
        if (!live) return
        setItems(res.data)
        setPage(1)
        setLastPage(res.meta.last_page)
        setError(undefined)
      },
      (err) => live && setError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [fetchPage, version])

  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const res = await fetchPage(page + 1)
      setItems((prev) => [...(prev ?? []), ...res.data])
      setPage(page + 1)
      setLastPage(res.meta.last_page)
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setLoadingMore(false)
    }
  }

  return { items, setItems, error, hasMore: page < lastPage, loadMore, loadingMore }
}
