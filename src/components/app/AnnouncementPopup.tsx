import { useEffect, useState } from "react"
import { Dialog } from "radix-ui"
import { I_1b74c57 } from "@/components/icons/gen"
import { Button } from "@/components/ui/button"
import { announcementsApi, type AnnouncementPopup as Announcement } from "@/lib/api/announcements"

/**
 * Shows the announcements an admin sent as a popup, one at a time, when the
 * dashboard opens. Closing one marks it seen and brings up the next.
 */
export function AnnouncementPopup() {
  const [current, setCurrent] = useState<Announcement | null>(null)

  const next = () =>
    announcementsApi.popup().then(
      (popup) => setCurrent(popup),
      () => setCurrent(null)
    )

  useEffect(() => {
    let live = true
    announcementsApi.popup().then(
      (popup) => live && setCurrent(popup),
      () => {}
    )
    return () => {
      live = false
    }
  }, [])

  const close = () => {
    if (!current) return
    const { id } = current
    setCurrent(null)
    announcementsApi.dismiss(id).then(next, () => {})
  }

  return (
    <Dialog.Root open={current !== null} onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[1100] bg-black/50 data-[state=open]:animate-overlay-show data-[state=closed]:animate-overlay-hide" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-[1100] max-h-[90vh] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[18px] border border-border-light bg-background p-6 text-foreground shadow-lg focus:outline-none data-[state=open]:animate-content-show data-[state=closed]:animate-content-hide"
        >
          <div className="relative flex w-full flex-col gap-4 pt-1">
            <Dialog.Close aria-label="Close" className="absolute top-0 right-0 size-8 text-muted-foreground">
              <I_1b74c57 className="size-full" />
            </Dialog.Close>
            <Dialog.Title className="pr-10 text-xl font-bold text-foreground">{current?.title}</Dialog.Title>
            <div className="flex flex-col gap-3 text-sm leading-6 text-muted-foreground">
              {current?.lines.map((line, i) => (
                <p key={i} className="break-words whitespace-pre-line">
                  {line}
                </p>
              ))}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row-reverse">
              {current?.action_text && current.action_url && (
                <Button asChild className="flex-1">
                  <a href={current.action_url} target="_blank" rel="noopener noreferrer" onClick={close}>
                    {current.action_text}
                  </a>
                </Button>
              )}
              <Button variant="outline" className="flex-1" onClick={close}>
                Close
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
