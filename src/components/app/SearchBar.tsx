import { I_11c4807, I_62b828b } from "@/components/icons/gen"

interface SearchBarProps {
  value: string
  onChange: (v: string) => void
  onSubmit?: () => void
  onFilter?: () => void
  /** Render only the input row (caller supplies the sticky wrapper). */
  bare?: boolean
}

/** Sticky pill search field with the orange filter button. */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  onFilter,
  bare,
}: SearchBarProps) {
  const row = (
    <div className="flex w-full items-center gap-2">
      <div className="flex flex-1 items-center gap-2 rounded-full border-border bg-gray20 px-3 py-3.5 shadow-[0px_4px_2px_rgba(0,0,0,0.05)] md:border md:shadow-none">
        <I_62b828b className="h-5 w-5 text-secondary-foreground" />
        <input
          type="text"
          placeholder="Search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSubmit?.()}
          className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-zinc"
        />
      </div>
      <button
        aria-label="Filters"
        onClick={onFilter}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary transition-colors hover:bg-primary/90"
      >
        <I_11c4807 className="h-6 w-6 text-white" />
      </button>
    </div>
  )
  if (bare) return row
  return (
    <div className="sticky top-14 z-40 -mx-4 space-y-4 bg-background px-4 py-4 md:top-[72px] lg:bg-secondary lg:py-6">
      {row}
    </div>
  )
}
