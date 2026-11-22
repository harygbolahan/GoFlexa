import { useEffect, useState } from "react"

/** The current time, re-rendering every `intervalMs` while `active` (for countdowns). */
export function useNow(intervalMs = 1000, active = true) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!active) return
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs, active])

  return now
}

/** "4:05" from milliseconds (never negative). */
export const formatCountdown = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, "0")
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`
}
