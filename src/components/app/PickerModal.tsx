import { Fragment, useEffect, useMemo, useState } from "react"
import { Dialog } from "radix-ui"
import { Spinner } from "@/components/auth/Spinner"
import { I_1b74c57, I_a29f93f } from "@/components/icons/gen"

export interface PickerItem {
  id: string
  label: string
  /** Right-aligned secondary text (e.g. a price). */
  hint?: string
  /** Optional leading image. */
  image?: string
  /** Optional leading element (a flag, a logo); shown instead of `image`. */
  leading?: React.ReactNode
  /** A heading the row sits under ("Popular", "All countries"); shown when the heading changes. */
  section?: string
}

interface PickerModalProps {
  open: boolean
  title: string
  placeholder: string
  items: PickerItem[]
  onPick: (item: PickerItem) => void
  onClose: () => void
  /** Max rows rendered at once (keeps very long catalogues snappy). */
  limit?: number
  /**
   * For catalogues searched on the server: the typed text goes to `onSearch`
   * (the parent reloads `items`) instead of filtering `items` here.
   */
  onSearch?: (query: string) => void
  /** The list is being fetched (first page, or a new search). */
  loading?: boolean
  /** The fetch failed: shows the message and a Retry button. */
  error?: string
  onRetry?: () => void
  /** More pages exist: shows a "Load more" button. */
  hasMore?: boolean
  loadingMore?: boolean
  onLoadMore?: () => void
  /** Shown when there is nothing to list (default "No results found"). */
  emptyText?: string
}

/** Searchable single-choice list in a centred dialog (service / country pickers). */
export function PickerModal({
  open,
  title,
  placeholder,
  items,
  onPick,
  onClose,
  limit = 200,
  onSearch,
  loading,
  error,
  onRetry,
  hasMore,
  loadingMore,
  onLoadMore,
  emptyText = "No results found",
}: PickerModalProps) {
  const [q, setQ] = useState("")
  useEffect(() => {
    if (open) setQ("")
  }, [open])

  const rows = useMemo(() => {
    if (onSearch) return items
    const needle = q.trim().toLowerCase()
    return (needle ? items.filter((i) => i.label.toLowerCase().includes(needle)) : items).slice(0, limit)
  }, [items, q, limit, onSearch])

  // Headings only while browsing: a search result is one flat list, and a lone heading says nothing.
  const showSections = !q.trim() && new Set(rows.map((r) => r.section).filter(Boolean)).size > 1

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-overlay-show data-[state=closed]:animate-overlay-hide" />
        <Dialog.Content
          aria-describedby={undefined}
          style={{ maxWidth: "393px" }}
          className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[18px] border border-border-light bg-background p-6 text-foreground shadow-lg focus:outline-none data-[state=open]:animate-content-show data-[state=closed]:animate-content-hide"
        >
          <div className="relative flex w-full flex-col gap-4 pt-1">
            <Dialog.Close
              aria-label="Close"
              className="absolute top-0 right-0 size-8 text-muted-foreground"
            >
              <I_1b74c57 className="size-full" />
            </Dialog.Close>
            <Dialog.Title className="pr-10 text-xl font-bold text-foreground">{title}</Dialog.Title>
            <div className="flex w-full items-center gap-1.5 rounded-full border border-border-light px-4 py-2.5">
              <I_a29f93f className="size-5 shrink-0 text-muted-foreground" />
              <input
                placeholder={placeholder}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  onSearch?.(e.target.value)
                }}
                className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none"
              />
            </div>
            <div className="flex max-h-[60vh] w-full flex-col gap-2 overflow-y-auto py-2">
              {error ? (
                <div className="flex flex-col items-center gap-3 py-6 text-center">
                  <p className="text-sm text-muted-foreground">{error}</p>
                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="rounded-full border border-primary px-5 py-2 text-sm font-medium text-primary"
                    >
                      Retry
                    </button>
                  )}
                </div>
              ) : loading ? (
                <div className="flex justify-center py-8 text-primary">
                  <Spinner className="size-6" />
                </div>
              ) : (
                rows.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{emptyText}</p>
              )}
              {!error && !loading && rows.map((it, index) => (
                <Fragment key={it.id}>
                  {showSections && it.section && it.section !== rows[index - 1]?.section && (
                    <p className="px-1 pt-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{it.section}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => onPick(it)}
                    className="flex items-center gap-2.5 rounded-xl border border-border-light px-4 py-3 text-left font-satoshi text-sm text-foreground hover:border-primary"
                  >
                    {it.leading ?? (it.image && <img src={it.image} alt="" className="size-5 rounded-full object-cover" />)}
                    <span className="flex-1">{it.label}</span>
                    {it.hint && <span className="text-xs text-muted-foreground">{it.hint}</span>}
                  </button>
                </Fragment>
              ))}
              {!error && !loading && hasMore && onLoadMore && (
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={onLoadMore}
                  className="flex items-center justify-center gap-2 rounded-xl border border-border-light px-4 py-3 text-sm font-medium text-primary disabled:opacity-60"
                >
                  {loadingMore ? <Spinner className="size-4" /> : "Load more"}
                </button>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
