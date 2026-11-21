import { useEffect, useMemo, useState } from "react"
import { Dialog } from "radix-ui"
import { I_1b74c57, I_a29f93f } from "@/components/icons/gen"

export interface PickerItem {
  id: string
  label: string
  /** Right-aligned secondary text (e.g. a price). */
  hint?: string
  /** Optional leading image. */
  image?: string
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
}: PickerModalProps) {
  const [q, setQ] = useState("")
  useEffect(() => {
    if (open) setQ("")
  }, [open])

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (needle ? items.filter((i) => i.label.toLowerCase().includes(needle)) : items).slice(0, limit)
  }, [items, q, limit])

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
                onChange={(e) => setQ(e.target.value)}
                className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none"
              />
            </div>
            <div className="flex max-h-[60vh] w-full flex-col gap-2 overflow-y-auto py-2">
              {rows.length === 0 && (
                <p className="py-6 text-center text-sm text-muted-foreground">No results found</p>
              )}
              {rows.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => onPick(it)}
                  className="flex items-center gap-2 rounded-xl border border-border-light px-4 py-3 text-left font-satoshi text-sm text-foreground hover:border-primary"
                >
                  {it.image && <img src={it.image} alt="" className="size-5 rounded-full object-cover" />}
                  <span className="flex-1">{it.label}</span>
                  {it.hint && <span className="text-xs text-muted-foreground">{it.hint}</span>}
                </button>
              ))}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
