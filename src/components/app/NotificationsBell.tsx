import { useCallback, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Popover } from "@/components/app/Popover"
import { BellOffIcon } from "@/components/app/menuIcons"
import { BellIcon } from "@/components/app/shellIcons"
import { Spinner } from "@/components/auth/Spinner"
import { errorMessage } from "@/lib/api/client"
import { notificationLink, notificationsApi, type AppNotification } from "@/lib/api/notifications"

/** How often the unread dot is refreshed while the app is open. */
const POLL_MS = 60_000

function ago(iso: string): string {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return "just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

/** The header bell: in-app notifications from GET /notifications. */
export function NotificationsBell() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<AppNotification[] | null>(null)
  const [unread, setUnread] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    () =>
      notificationsApi.list().then(
        (r) => {
          setItems(r.items)
          setUnread(r.unread)
          setError(null)
        },
        (err: unknown) => setError(errorMessage(err, "Unable to load notifications"))
      ),
    []
  )

  useEffect(() => {
    void load()
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void load()
    }, POLL_MS)
    return () => window.clearInterval(id)
  }, [load])

  const markAll = async () => {
    try {
      const { unread: left } = await notificationsApi.markRead()
      setUnread(left)
      setItems((list) => list?.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })) ?? list)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const openOne = (n: AppNotification) => {
    if (!n.read_at) {
      setItems((list) => list?.map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)) ?? list)
      setUnread((u) => Math.max(0, u - 1))
      notificationsApi.markRead([n.id]).then((r) => setUnread(r.unread), () => {})
    }
    const link = notificationLink(n)
    if (link) {
      setOpen(false)
      navigate(link)
    }
  }

  const content = (
    <div className="w-[min(20rem,calc(100vw-2rem))]">
      <div className="flex items-center justify-between pb-2">
        <p className="font-semibold">Notifications</p>
        {unread > 0 && (
          <button type="button" className="text-xs text-primary hover:underline" onClick={markAll}>
            Mark all as read
          </button>
        )}
      </div>
      <div className="max-h-[50dvh] divide-y divide-border-light overflow-y-auto">
        {error && <p className="py-4 text-center text-sm text-destructive">{error}</p>}
        {!error && items === null && (
          <div className="flex justify-center py-8 text-primary">
            <Spinner />
          </div>
        )}
        {items?.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-muted-foreground">
            <BellOffIcon />
            No notifications yet
          </div>
        )}
        {items?.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => openOne(n)}
            className="block w-full py-3 text-left hover:bg-border-light/60"
          >
            <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
              {!n.read_at && <span className="size-1.5 shrink-0 rounded-full bg-primary" />}
              <span className="truncate">{n.title}</span>
            </p>
            {n.body && <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.body}</p>}
            <p className="mt-1 text-[11px] text-muted-foreground">{ago(n.created_at)}</p>
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <Popover
      placement="bottom"
      content={content}
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (o) void load()
      }}
    >
      <span className="sr-only">Notifications{unread ? `, ${unread} unread` : ""}</span>
      <BellIcon className="size-5 text-foreground lg:size-6" />
      {unread > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Popover>
  )
}
