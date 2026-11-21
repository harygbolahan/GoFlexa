import { useRef } from "react"

interface PriceRangeProps {
  min: number
  max: number
  value: [number, number]
  onChange: (v: [number, number]) => void
}

/** Dual-handle price slider (orange track, white round handles). */
export function PriceRange({ min, max, value, onChange }: PriceRangeProps) {
  const track = useRef<HTMLDivElement>(null)
  const pct = (v: number) => ((v - min) / (max - min)) * 100

  const drag = (which: 0 | 1) => (e: React.PointerEvent) => {
    e.preventDefault()
    const el = track.current
    if (!el) return
    const move = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const raw = Math.round(min + ((ev.clientX - r.left) / r.width) * (max - min))
      const v = Math.max(min, Math.min(max, raw))
      onChange(
        which === 0
          ? [Math.min(v, value[1]), value[1]]
          : [value[0], Math.max(v, value[0])]
      )
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
  }

  return (
    <div ref={track} className="relative flex h-6 items-center">
      <div className="absolute h-[6px] w-full rounded-[5px] bg-primary">
        <div
          className="absolute h-full rounded-[5px] bg-primary"
          style={{
            left: `${pct(value[0])}%`,
            width: `${pct(value[1]) - pct(value[0])}%`,
          }}
        ></div>
      </div>
      {([0, 1] as const).map((i) => (
        <div
          key={i}
          className="absolute cursor-pointer touch-none"
          style={{ left: `${pct(value[i])}%`, transform: "translateX(-50%)" }}
          onPointerDown={drag(i)}
        >
          <div className="h-6 w-6 rounded-full border-2 border-primary bg-background shadow-md"></div>
        </div>
      ))}
    </div>
  )
}
