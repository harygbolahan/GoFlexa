import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ChevronRight, Trophy } from "lucide-react"
import { levelsApi, type LevelsOverview } from "@/lib/api/levels"
import { formatMoney } from "@/lib/api/wallet"

/**
 * Where the customer stands on the spend levels: the current level and its
 * discount, and a bar towards the next one. Links to the full Levels page.
 * Renders nothing until loaded, or if the levels can't be loaded.
 */
export function LevelProgress() {
  const [overview, setOverview] = useState<LevelsOverview | null>(null)
  const [filled, setFilled] = useState(false)

  useEffect(() => {
    let live = true
    levelsApi.overview().then(
      (result) => live && setOverview(result),
      () => {}
    )
    return () => {
      live = false
    }
  }, [])

  // Let the bar grow from empty once the numbers arrive.
  useEffect(() => {
    if (!overview) return
    const frame = requestAnimationFrame(() => setFilled(true))
    return () => cancelAnimationFrame(frame)
  }, [overview])

  if (!overview) return null

  const { current, next, remaining, progress } = overview
  const percent = next ? Math.max(0, Math.min(1, progress)) * 100 : 100
  const discount = Number(current.discount_pct)

  return (
    <Link
      to="/account/levels"
      className="group flex flex-col gap-2 rounded-2xl border border-card-border bg-background px-3.5 py-3 shadow-[0px_4px_51.2px_0px_rgba(169,174,177,0.2)] transition-colors hover:border-primary/50"
    >
      <div className="flex items-center gap-2.5">
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-white"
          style={{ backgroundImage: "linear-gradient(135deg, rgb(254, 99, 3) 0%, rgb(255, 150, 80) 100%)" }}
        >
          <Trophy className="size-4" strokeWidth={1.75} />
        </span>
        <span className="truncate font-satoshi text-sm font-bold text-foreground">{current.name}</span>
        {discount > 0 && (
          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 font-satoshi text-[11px] leading-none font-bold text-primary">
            {discount}% off
          </span>
        )}
        <span className="ml-auto shrink-0 font-satoshi text-xs text-muted-foreground">
          {next && remaining ? (
            <>
              <span className="font-bold text-foreground">{formatMoney(remaining)}</span> to {next.name}
            </>
          ) : (
            "Top level"
          )}
        </span>
        <ChevronRight className="-ml-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </div>

      <div
        role="progressbar"
        aria-label={next ? `Progress to ${next.name}` : "Top level reached"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="h-1.5 w-full overflow-hidden rounded-full bg-card"
      >
        <div
          className="h-full rounded-full transition-[width] duration-700 ease-out"
          style={{
            width: filled ? `${percent}%` : "0%",
            backgroundImage: "linear-gradient(90deg, rgb(254, 99, 3), rgb(255, 150, 80))",
          }}
        />
      </div>
    </Link>
  )
}
