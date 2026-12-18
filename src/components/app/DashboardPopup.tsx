import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Dialog } from "radix-ui"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/AuthContext"
import { popupsApi, visitorPopups, type DashboardPopup as Popup } from "@/lib/api/popups"

/**
 * The popups an admin set up, shown when the dashboard opens. Each has a
 * heading, some text, an optional action button and always a Dismiss button.
 * The server decides which are due (how often each customer sees each one);
 * they show one after another, and each is reported as seen when it appears.
 *
 * With source="landing" it shows the popups set for the public landing page
 * instead, to signed-out visitors only; their browser remembers what they saw.
 */
export function DashboardPopup({ source = "dashboard" }: { source?: "dashboard" | "landing" }) {
  const navigate = useNavigate()
  const { status } = useAuth()
  const landing = source === "landing"
  const guest = status === "guest"
  const [queue, setQueue] = useState<Popup[]>([])
  const reported = useRef(new Set<number>())
  const current = queue[0] ?? null

  useEffect(() => {
    // The landing page waits to know the visitor is signed out; signed-in customers get the dashboard's.
    if (landing && !guest) return
    let live = true
    ;(landing ? popupsApi.landing() : popupsApi.list()).then(
      (list) => live && setQueue(landing ? list.filter(visitorPopups.due) : list),
      () => {}
    )
    return () => {
      live = false
    }
  }, [landing, guest])

  useEffect(() => {
    if (!current || reported.current.has(current.id)) return
    reported.current.add(current.id)
    if (landing) visitorPopups.shown(current)
    else popupsApi.seen(current.id).catch(() => {})
  }, [current, landing])

  const next = () => setQueue((q) => q.slice(1))

  const act = () => {
    if (!current?.button_url) return
    const url = current.button_url
    next()
    if (url.startsWith("/")) navigate(url)
    else window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <Dialog.Root open={current !== null} onOpenChange={(open) => !open && next()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[1100] bg-black/50 data-[state=open]:animate-overlay-show data-[state=closed]:animate-overlay-hide" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-[1100] max-h-[90vh] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[22px] border border-border-light bg-background p-6 text-foreground shadow-lg focus:outline-none data-[state=open]:animate-content-show data-[state=closed]:animate-content-hide"
        >
          <div className="flex w-full flex-col gap-4">
            <Dialog.Title className="text-xl leading-tight font-bold text-foreground">{current?.title}</Dialog.Title>
            {current?.body && (
              <p className="text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">{current.body}</p>
            )}
            <div className="flex flex-col gap-2 pt-1">
              {current?.button_text && current.button_url && (
                <Button className="w-full" onClick={act}>
                  {current.button_text}
                </Button>
              )}
              <Button variant="outline" className="w-full" onClick={next}>
                Dismiss
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
