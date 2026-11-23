import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { I_7926f34 } from "@/components/icons/gen"
import { Spinner } from "@/components/auth/Spinner"
import { errorMessage } from "@/lib/api/client"
import { esimApi, type EsimCompatibility } from "@/lib/api/esim"

const DISCLAIMER =
  "eSIM support can vary by exact model, region and carrier, and the phone must not be carrier-locked. Check your phone's settings before you buy."

/** eSIM-capable devices, as set by the admin (Settings → eSIM). */
export function EsimCompatibilityPage() {
  const navigate = useNavigate()
  const [list, setList] = useState<EsimCompatibility | null>(null)
  const [error, setError] = useState<string>()
  const [version, setVersion] = useState(0)
  const [q, setQ] = useState("")

  useEffect(() => {
    let live = true
    esimApi.compatibility().then(
      (l) => {
        if (!live) return
        setList(l)
        setError(undefined)
      },
      (err) => live && setError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [version])

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!list || !needle) return list ?? []
    return list
      .map((b) =>
        b.brand.toLowerCase().includes(needle)
          ? b
          : { ...b, models: b.models.filter((m) => m.toLowerCase().includes(needle)) }
      )
      .filter((b) => b.models.length > 0)
  }, [list, q])

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Back button"
          onClick={() => navigate(-1)}
          className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:size-10 lg:size-12"
        >
          <I_7926f34 className="size-4 lg:size-5" />
        </button>
        <h1 className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
          eSIM compatibility
        </h1>
      </div>

      <p className="rounded-lg border border-warning bg-warning-surface p-3.5 text-xs text-warning">{DISCLAIMER}</p>

      <div className="flex flex-col gap-3 rounded-[24px] bg-background p-4 md:p-6">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search your phone, e.g. iPhone 13"
          className="h-11 w-full rounded-lg border border-border-light bg-transparent px-4 text-sm text-foreground outline-none focus:border-primary"
        />
        {error ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center text-sm text-muted-foreground">
            <p>{error}</p>
            <button type="button" className="appOutlineBtn" onClick={() => setVersion((v) => v + 1)}>
              Try again
            </button>
          </div>
        ) : !list ? (
          <div className="flex justify-center py-10 text-primary">
            <Spinner className="size-6" />
          </div>
        ) : shown.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {q ? "No matching devices. If your phone isn't listed, check its settings for an eSIM option." : "No devices listed yet."}
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-border-light">
            {shown.map((b) => (
              <div key={b.brand} className="flex flex-col gap-1 py-3">
                <p className="text-sm font-semibold text-foreground">{b.brand}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{b.models.join(", ")}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
