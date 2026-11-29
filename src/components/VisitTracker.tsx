import { useCallback, useEffect, useRef } from "react"
import { useLocation } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { recordVisit } from "@/lib/api/visits"

/** Often enough that a tab left open past midnight is counted for the new day. */
const AGAIN_AFTER_MS = 10 * 60_000

/**
 * Counts the visit: when the site opens, when someone signs in or out, and
 * again as they move around or come back to the tab. Renders nothing.
 */
export function VisitTracker() {
  const { user, status } = useAuth()
  const { pathname } = useLocation()
  const last = useRef<{ who: string; at: number } | null>(null)
  // Unknown while a stored session is still being checked.
  const who =
    status === "authenticated"
      ? (user?.uuid ?? null)
      : status === "guest"
        ? "guest"
        : null

  const count = useCallback(() => {
    if (who === null || document.visibilityState !== "visible") return
    const now = Date.now()
    if (last.current?.who === who && now - last.current.at < AGAIN_AFTER_MS)
      return
    const sent = { who, at: now }
    last.current = sent
    recordVisit().catch(() => {
      if (last.current === sent) last.current = null
    })
  }, [who])

  useEffect(count, [count, pathname])

  useEffect(() => {
    document.addEventListener("visibilitychange", count)
    return () => document.removeEventListener("visibilitychange", count)
  }, [count])

  return null
}
