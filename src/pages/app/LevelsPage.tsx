import { useCallback, useEffect, useId, useState } from "react"
import { Link } from "react-router-dom"
import { I_18a6e45 } from "@/components/icons/gen"
import { Spinner } from "@/components/auth/Spinner"
import { errorMessage } from "@/lib/api/client"
import { levelsApi, type LevelRow, type LevelsOverview } from "@/lib/api/levels"

const money = (amount: string) =>
  `$${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/** "5.00" → "5", "7.5" → "7.5". */
const pct = (value: string) => `${Number(value)}%`

/** Account → Levels: where the user stands and what each spend level unlocks. */
export function LevelsPage() {
  const [overview, setOverview] = useState<LevelsOverview | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    () =>
      levelsApi.overview().then(
        (result) => {
          setOverview(result)
          setError(null)
        },
        (err) => setError(errorMessage(err, "Unable to load the levels"))
      ),
    []
  )

  useEffect(() => {
    void load()
  }, [load])

  return (
    <div className="acct-wrap">
      <h2 className="title">Levels</h2>
      <p className="textG mt-1">
        The more you spend, the higher your level and the bigger your discount
        on every service. It happens on its own.
      </p>

      <div className="mt-4 space-y-4 rounded bg-background px-4 py-5 md:px-10 md:py-8">
        {error && (
          <div className="space-y-3 py-16 text-center">
            <p className="text-sm text-destructive">{error}</p>
            <button
              type="button"
              className="appOutlineBtn mx-auto w-auto!"
              onClick={() => {
                setError(null)
                void load()
              }}
            >
              Try again
            </button>
          </div>
        )}
        {!error && !overview && (
          <div className="flex justify-center py-20 text-primary">
            <Spinner className="size-7" />
          </div>
        )}
        {overview && (
          <>
            <Progress overview={overview} />
            <ul className="space-y-2.5">
              {overview.levels.map((level) => (
                <LevelItem key={level.key} level={level} />
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

function Progress({ overview }: { overview: LevelsOverview }) {
  const { current, next, total_spent, remaining, progress } = overview
  const percent = Math.round(progress * 100)

  return (
    <section className="rounded-2xl border border-primary/30 bg-primary/5 p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            Your level
          </p>
          <p className="font-clash text-xl font-semibold">{current.name}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {Number(current.discount_pct) > 0
              ? `${pct(current.discount_pct)} off every service`
              : "Standard prices"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-muted-foreground">
            Total spent
          </p>
          <p className="text-lg font-semibold tabular-nums">
            {money(total_spent.amount)}
          </p>
        </div>
      </div>

      {next && remaining ? (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress to {next.name}</span>
            <span className="tabular-nums">{percent}%</span>
          </div>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-primary/15"
            role="progressbar"
            aria-label={`Progress to ${next.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-2 text-sm">
            Spend{" "}
            <span className="font-semibold">{money(remaining.amount)}</span>{" "}
            more to reach <span className="font-semibold">{next.name}</span> and
            get {pct(next.discount_pct)} off.
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm font-medium text-primary">
          You've reached our top level.
        </p>
      )}

      <p className="mt-3 text-xs text-muted-foreground">
        Your total counts what you've paid for orders, less any refunds.{" "}
        <Link
          to="/account/wallet"
          className="font-medium text-primary hover:underline"
        >
          Add funds
        </Link>
      </p>
    </section>
  )
}

function LevelItem({ level }: { level: LevelRow }) {
  const [open, setOpen] = useState(level.is_current)
  const panelId = useId()
  const discount = Number(level.discount_pct)

  return (
    <li
      className={`overflow-hidden rounded-2xl border ${
        level.is_current
          ? "border-primary ring-1 ring-primary"
          : "border-border-light"
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-clash text-base font-semibold">
              {level.name}
            </span>
            {level.is_current && (
              <span className="rounded-full bg-primary/10 px-2 py-px text-[11px] font-semibold text-primary">
                Your level
              </span>
            )}
            {level.reached && !level.is_current && (
              <span className="rounded-full bg-success/15 px-2 py-px text-[11px] font-semibold text-success">
                Reached
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {Number(level.min_spend.amount) > 0
              ? `From ${money(level.min_spend.amount)} total spending`
              : "Where everyone starts"}
          </p>
        </div>
        <span
          className={`shrink-0 text-sm font-semibold ${discount > 0 ? "text-primary" : "text-muted-foreground"}`}
        >
          {discount > 0
            ? `${pct(level.discount_pct)} discount`
            : "Standard pricing"}
        </span>
        <I_18a6e45
          className={`size-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <div id={panelId} className="border-t border-border-light px-4 py-3">
          {level.benefits.length > 0 ? (
            <ul className="space-y-1.5 text-sm">
              {level.benefits.map((benefit) => (
                <li key={benefit} className="flex gap-2">
                  <span className="text-success" aria-hidden>
                    ✓
                  </span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              {discount > 0
                ? `${pct(level.discount_pct)} off every service.`
                : "Standard prices on every service."}
            </p>
          )}
        </div>
      )}
    </li>
  )
}
