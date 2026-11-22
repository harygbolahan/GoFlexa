import { useEffect, useEffectEvent, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import { I_7926f34 } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { Spinner } from "@/components/auth/Spinner"
import { ApiError, errorMessage, fieldErrors } from "@/lib/api/client"
import { usePublicConfig } from "@/lib/api/config"
import { shortOrderId } from "@/lib/api/orders"
import { supportApi, TICKET_STATUS, type Ticket } from "@/lib/api/support"
import { AttachmentLinks, AttachmentPicker } from "@/pages/app/support/Attachments"

/** An open conversation is re-read this often (also keeps attachment links fresh). */
const POLL_MS = 20_000
const BODY_MAX = 5000

const formatTime = (iso: string) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })

export function TicketThread({
  uuid,
  onChange,
  onBack,
  onNewTicket,
}: {
  uuid: string
  /** Each fresh copy, so the list can update its row. */
  onChange: (ticket: Ticket) => void
  onBack: () => void
  onNewTicket: () => void
}) {
  const config = usePublicConfig()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [loadError, setLoadError] = useState<string>()
  const [body, setBody] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [replyError, setReplyError] = useState<string>()
  const [sending, setSending] = useState(false)
  const [confirmClose, setConfirmClose] = useState(false)
  const [closing, setClosing] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)
  /** No more polling once closed: nothing can change. */
  const closedRef = useRef(false)

  const changed = (fresh: Ticket) => {
    closedRef.current = fresh.status === "closed"
    setTicket(fresh)
    onChange(fresh)
  }
  const polled = useEffectEvent(changed)

  // Load, then re-read while the ticket is still open. Mounted with key={uuid}, so state starts fresh.
  useEffect(() => {
    let live = true
    const load = () =>
      supportApi.show(uuid).then(
        (t) => live && polled(t),
        (err) => live && setLoadError(errorMessage(err))
      )
    void load()
    const timer = setInterval(() => !closedRef.current && void load(), POLL_MS)
    return () => {
      live = false
      clearInterval(timer)
    }
  }, [uuid])

  // Keep the newest message in view.
  const count = ticket?.messages?.length ?? 0
  useEffect(() => {
    if (count) bottom.current?.scrollIntoView({ block: "end" })
  }, [count])

  const categoryLabel = (key: string) => config?.support?.categories?.find((c) => c.key === key)?.label ?? key

  const send = async () => {
    if (!body.trim()) return setReplyError("Write a message first.")
    setSending(true)
    try {
      const fresh = await supportApi.reply(uuid, body.trim(), files)
      changed(fresh)
      setBody("")
      setFiles([])
      setReplyError(undefined)
    } catch (err) {
      if (err instanceof ApiError && err.code === "TICKET_CLOSED") {
        toast.error(err.message)
        void supportApi.show(uuid).then(changed, () => {})
      } else {
        const fields = fieldErrors(err, {
          body: "body",
          attachments: "body",
          ...Object.fromEntries(files.map((_, i) => [`attachments.${i}`, "body" as const])),
        })
        if (fields?.body) setReplyError(fields.body)
        else toast.error(errorMessage(err))
      }
    } finally {
      setSending(false)
    }
  }

  const close = async () => {
    setClosing(true)
    try {
      changed(await supportApi.close(uuid))
      setConfirmClose(false)
      toast.success("Ticket closed")
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setClosing(false)
    }
  }

  const header = (
    <div className="flex items-start gap-2">
      <button
        type="button"
        aria-label="Back to tickets"
        onClick={onBack}
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-foreground md:hidden"
      >
        <I_7926f34 className="size-4" />
      </button>
      {ticket && (
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-base font-bold break-words text-foreground md:text-lg">{ticket.subject}</h2>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${TICKET_STATUS[ticket.status].className}`}>
              {TICKET_STATUS[ticket.status].label}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {categoryLabel(ticket.category)} · opened {formatTime(ticket.created_at)}
            {ticket.order_uuid && (
              <>
                {" · "}
                <Link to={`/my-purchase?order=${ticket.order_uuid}`} className="font-medium text-primary hover:underline">
                  Order #{shortOrderId(ticket.order_uuid)}
                </Link>
              </>
            )}
          </p>
        </div>
      )}
    </div>
  )

  if (loadError && !ticket) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <p className="py-10 text-center text-sm text-muted-foreground">{loadError}</p>
      </div>
    )
  }
  if (!ticket) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <div className="flex justify-center py-16 text-primary">
          <Spinner className="size-7" />
        </div>
      </div>
    )
  }

  const closed = ticket.status === "closed"

  return (
    <div className="flex flex-col gap-4">
      {header}

      <div className="flex max-h-[55vh] flex-col gap-3 overflow-y-auto rounded-2xl bg-gray20/40 p-3 md:max-h-[60vh]">
        {(ticket.messages ?? []).map((m) => (
          <div key={m.id} className={`flex flex-col gap-1 ${m.is_staff ? "items-start" : "items-end"}`}>
            <div
              className={`flex max-w-[85%] flex-col gap-2 rounded-2xl px-4 py-2.5 text-sm ${
                m.is_staff ? "rounded-bl-sm bg-card text-foreground" : "rounded-br-sm bg-primary text-white"
              }`}
            >
              <p className="break-words whitespace-pre-wrap">{m.body}</p>
              <AttachmentLinks files={m.attachments} onStaff={m.is_staff} />
            </div>
            <span className="px-1 text-[11px] text-muted-foreground">
              {m.is_staff ? "Support" : "You"} · {formatTime(m.created_at)}
            </span>
          </div>
        ))}
        <div ref={bottom} />
      </div>

      {closed ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-light px-4 py-5 text-center">
          <p className="text-sm text-muted-foreground">This ticket is closed. Still need help?</p>
          <button type="button" className="appBtn" onClick={onNewTicket}>
            Open a new ticket
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <textarea
            value={body}
            maxLength={BODY_MAX}
            rows={3}
            disabled={sending}
            onChange={(e) => {
              setBody(e.target.value)
              setReplyError(undefined)
            }}
            placeholder="Write a reply…"
            className={`w-full rounded-lg border bg-background px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary ${
              replyError ? "border-destructive" : "border-border-light"
            }`}
          />
          {replyError && <p className="text-xs text-destructive">{replyError}</p>}
          <AttachmentPicker files={files} onChange={setFiles} disabled={sending} />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setConfirmClose(true)}
              className="text-xs font-medium text-muted-foreground hover:text-destructive"
            >
              Close ticket
            </button>
            <button type="button" className="appBtn flex min-w-28 items-center justify-center" disabled={sending} onClick={() => void send()}>
              {sending ? <Spinner /> : "Send"}
            </button>
          </div>
        </div>
      )}

      <Modal open={confirmClose} onClose={() => !closing && setConfirmClose(false)} width={400}>
        <div className="flex flex-col gap-4 p-6">
          <h3 className="text-lg font-bold text-foreground">Close this ticket?</h3>
          <p className="text-sm text-muted-foreground">
            Close it if your problem is solved. You won't be able to reply to it again, but you can always open a new ticket.
          </p>
          <div className="flex gap-2">
            <button type="button" className="appOutlineBtn flex-1" disabled={closing} onClick={() => setConfirmClose(false)}>
              Keep open
            </button>
            <button type="button" className="appBtn flex flex-1 items-center justify-center" disabled={closing} onClick={() => void close()}>
              {closing ? <Spinner /> : "Close ticket"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
