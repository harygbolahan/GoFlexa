import { useId, useState } from "react"
import { I_18a6e45 } from "@/components/icons/gen"

/** The coloured dot in front of a service name tells the buyer how it is delivered. */
const TIERS = [
  {
    label: "Low",
    dot: "bg-amber-400",
    heart: "💛",
    title: "Low Quality Services",
    text: "Our Basic tier offers the most affordable bot services with fairly lower quality. While we strive to provide satisfactory results, please note that there might be occasional drops or slowdown, and we cannot offer any guarantees for this tier.",
  },
  {
    label: "Medium",
    dot: "bg-emerald-500",
    heart: "💚",
    title: "Medium Quality Services",
    text: "The Medium tier provides services of moderate quality with the added benefit of refills against any drops. We are committed to ensuring that you receive a stable and consistent experience, backed by our refill policy. Services can be carefully used to attract organic engagement.",
  },
  {
    label: "High",
    dot: "bg-blue-500",
    heart: "💙",
    title: "High Quality Services",
    text: "Our Premium tier offers the best-in-class services, created through organic methods, ensuring a stable and reliable performance. With Elite services, you can expect top-notch quality without any drops, making it the most expensive but highly worthwhile option for a seamless experience.",
  },
  {
    label: "Task/Farm",
    dot: "bg-white ring-1 ring-border",
    heart: "🤍",
    title: "Task / Farm System Services",
    text: "Services delivered through our task and farm system are known to be the highest quality on the market. Real users knowingly engage with your social profile.",
    note: "Services can 100% attract your organic engagement.",
  },
  {
    label: "Provider",
    dot: "bg-orange-500",
    heart: "🧡",
    title: "Our Own Services",
    text: "These are services that we produce ourselves and provide directly as the primary source. Only with us!",
  },
] as const

/** "Quality colors" key shown above a list of boosting services, with a "See Details" panel. */
export function QualityLegend() {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  return (
    <div className="flex w-full flex-col rounded-xl border border-border-light bg-card">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-xs">
        <span className="font-semibold text-foreground">Quality colors</span>
        <span className="hidden h-4 w-px bg-border-light sm:block" aria-hidden />
        <ul className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-1.5">
          {TIERS.map((t) => (
            <li key={t.label} className="flex items-center gap-1.5 font-medium text-foreground">
              <span className={`size-2.5 shrink-0 rounded-full ${t.dot}`} aria-hidden />
              {t.label}
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1 font-semibold text-primary"
        >
          See Details
          <I_18a6e45 className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && (
        <div id={panelId} className="grid gap-x-8 gap-y-4 border-t border-border-light px-4 py-4 sm:grid-cols-2">
          {TIERS.map((t) => (
            <div key={t.label} className="flex flex-col gap-1">
              <p className="text-sm font-bold text-foreground">
                <span aria-hidden>{t.heart}</span> {t.title}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">{t.text}</p>
              {"note" in t && <p className="text-xs font-bold text-foreground">{t.note}</p>}
            </div>
          ))}
          <div className="flex flex-col gap-1">
            <p className="text-sm font-bold text-foreground">Colorless Services</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Services without a quality control check don&apos;t have a color indicator.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
