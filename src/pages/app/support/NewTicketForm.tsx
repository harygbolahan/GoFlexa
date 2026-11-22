import { useState } from "react"
import { toast } from "react-toastify"
import { I_dbd8e5e } from "@/components/icons/gen"
import { PickerModal } from "@/components/app/PickerModal"
import { Spinner } from "@/components/auth/Spinner"
import { errorMessage, fieldErrors } from "@/lib/api/client"
import { usePublicConfig } from "@/lib/api/config"
import { ordersApi, shortOrderId, type Order } from "@/lib/api/orders"
import { supportApi, type Ticket } from "@/lib/api/support"
import { AttachmentPicker } from "@/pages/app/support/Attachments"

const SUBJECT_MAX = 150
const BODY_MAX = 5000

type Field = "subject" | "category" | "order" | "body" | "attachments"

export interface NewTicketInitial {
  category?: string
  subject?: string
  order?: string
  /** How the linked order is shown, e.g. "#9F3A21BC · MTN 1GB". */
  orderLabel?: string
}

const orderLabel = (o: Order) => `#${shortOrderId(o.uuid)} · ${o.description ?? o.vertical}`

export function NewTicketForm({
  initial,
  onCreated,
  onCancel,
}: {
  initial?: NewTicketInitial
  onCreated: (ticket: Ticket) => void
  onCancel: () => void
}) {
  const config = usePublicConfig()
  const categories = config?.support?.categories ?? []
  const [category, setCategory] = useState(initial?.category ?? "")
  const [subject, setSubject] = useState(initial?.subject ?? "")
  const [body, setBody] = useState("")
  const [orderUuid, setOrderUuid] = useState<string | null>(initial?.order ?? null)
  const [orderText, setOrderText] = useState<string | null>(
    initial?.orderLabel ?? (initial?.order ? `#${shortOrderId(initial.order)}` : null)
  )
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [sending, setSending] = useState(false)
  const [picker, setPicker] = useState(false)
  const [orders, setOrders] = useState<Order[] | null>(null)

  const openPicker = () => {
    setPicker(true)
    if (orders) return
    ordersApi.list({ perPage: 50 }).then(
      (page) => setOrders(page.data),
      (err) => {
        setPicker(false)
        toast.error(errorMessage(err))
      }
    )
  }

  // An intent's category may no longer exist if the admin removed it.
  const chosen = categories.some((c) => c.key === category) ? category : ""

  const submit = async () => {
    const local: Partial<Record<Field, string>> = {}
    if (!chosen) local.category = "Pick a category."
    if (!subject.trim()) local.subject = "Add a subject."
    if (!body.trim()) local.body = "Describe the problem."
    setErrors(local)
    if (Object.keys(local).length) return

    setSending(true)
    try {
      const ticket = await supportApi.open({ subject: subject.trim(), category: chosen, order: orderUuid, body: body.trim(), attachments: files })
      toast.success("Ticket opened. We'll reply here and notify you.")
      onCreated(ticket)
    } catch (err) {
      const fields = fieldErrors<Field>(err, {
        subject: "subject",
        category: "category",
        order: "order",
        body: "body",
        attachments: "attachments",
        ...Object.fromEntries(files.map((_, i) => [`attachments.${i}`, "attachments" as const])),
      })
      if (fields) setErrors(fields)
      else toast.error(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  const inputClass = (field: Field) =>
    `w-full rounded-lg border bg-background px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary ${
      errors[field] ? "border-destructive" : "border-border-light"
    }`
  const error = (field: Field) => errors[field] && <p className="text-xs text-destructive">{errors[field]}</p>

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-bold text-foreground">New ticket</h2>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground">Category</label>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => {
                setCategory(c.key)
                setErrors((e) => ({ ...e, category: undefined }))
              }}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                chosen === c.key
                  ? "border-primary bg-destructive-surface text-primary"
                  : "border-border-light text-foreground hover:border-primary"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        {error("category")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground">
          Related order <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openPicker}
            className={`flex flex-1 items-center justify-between gap-2 ${inputClass("order")} text-left`}
          >
            <span className={`truncate ${orderText ? "text-foreground" : "text-muted-foreground"}`}>
              {orderText ?? "Pick an order"}
            </span>
            <I_dbd8e5e className="size-4 shrink-0 text-muted-foreground" />
          </button>
          {orderUuid && (
            <button
              type="button"
              onClick={() => {
                setOrderUuid(null)
                setOrderText(null)
              }}
              className="shrink-0 text-xs font-medium text-muted-foreground hover:text-destructive"
            >
              Remove
            </button>
          )}
        </div>
        {error("order")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="ticket-subject" className="text-sm font-medium text-foreground">
          Subject
        </label>
        <input
          id="ticket-subject"
          value={subject}
          maxLength={SUBJECT_MAX}
          onChange={(e) => {
            setSubject(e.target.value)
            setErrors((er) => ({ ...er, subject: undefined }))
          }}
          placeholder="e.g. My code never arrived"
          className={inputClass("subject")}
        />
        {error("subject")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="ticket-body" className="text-sm font-medium text-foreground">
          Message
        </label>
        <textarea
          id="ticket-body"
          value={body}
          maxLength={BODY_MAX}
          rows={6}
          onChange={(e) => {
            setBody(e.target.value)
            setErrors((er) => ({ ...er, body: undefined }))
          }}
          placeholder="What happened, and what did you expect? Never share your password."
          className={inputClass("body")}
        />
        <div className="flex justify-between gap-2">
          {error("body") ?? <span />}
          <span className="text-[11px] text-muted-foreground">
            {body.length}/{BODY_MAX}
          </span>
        </div>
      </div>

      <AttachmentPicker files={files} onChange={setFiles} disabled={sending} />
      {error("attachments")}

      <div className="flex gap-2">
        <button type="button" className="appOutlineBtn flex-1" disabled={sending} onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="appBtn flex flex-1 items-center justify-center" disabled={sending} onClick={() => void submit()}>
          {sending ? <Spinner /> : "Send"}
        </button>
      </div>

      <PickerModal
        open={picker}
        title={orders ? "Related order" : "Loading orders…"}
        placeholder="Search orders"
        items={(orders ?? []).map((o) => ({ id: o.uuid, label: orderLabel(o) }))}
        onClose={() => setPicker(false)}
        onPick={(item) => {
          setOrderUuid(item.id)
          setOrderText(item.label)
          setErrors((e) => ({ ...e, order: undefined }))
          setPicker(false)
        }}
      />
    </div>
  )
}
