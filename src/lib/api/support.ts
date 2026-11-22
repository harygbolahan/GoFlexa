import { api, apiPage } from "@/lib/api/client"

/**
 * open           → new, no staff reply yet
 * awaiting_staff → the user wrote last
 * awaiting_user  → staff wrote last (auto-closed after a few days without a reply)
 * closed         → no more replies; open a new ticket instead
 */
export type TicketStatus = "open" | "awaiting_staff" | "awaiting_user" | "closed"

export interface TicketAttachment {
  name: string
  mime: string
  size: number
  /** Signed link that works for a few minutes: re-read the ticket for a fresh one. */
  url: string
}

export interface TicketMessage {
  id: number
  is_staff: boolean
  /** "Support" for staff, the username for the user. */
  author: string | null
  body: string
  attachments: TicketAttachment[]
  created_at: string
}

/** A support ticket. `messages` only on the single-ticket view. */
export interface Ticket {
  uuid: string
  subject: string
  /** A key from support.categories. */
  category: string
  status: TicketStatus
  order_uuid: string | null
  last_reply_at: string | null
  closed_at: string | null
  created_at: string
  messages?: TicketMessage[]
}

export interface OpenTicketInput {
  subject: string
  category: string
  order?: string | null
  body: string
  attachments?: File[]
}

export const TICKET_STATUS: Record<TicketStatus, { label: string; className: string }> = {
  open: { label: "Waiting for support", className: "bg-warning-surface text-warning" },
  awaiting_staff: { label: "Waiting for support", className: "bg-warning-surface text-warning" },
  awaiting_user: { label: "Support replied", className: "bg-success-surface text-success" },
  closed: { label: "Closed", className: "bg-gray20 text-muted-foreground" },
}

function form(fields: Record<string, string | null | undefined>, files: File[] = []): FormData {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined && value !== null && value !== "") data.append(key, value)
  }
  for (const file of files) data.append("attachments[]", file)
  return data
}

export const supportApi = {
  /** Most recent reply first. */
  list: (opts: { status?: TicketStatus; page?: number; perPage?: number } = {}) =>
    apiPage<Ticket>("/support/tickets", {
      query: { status: opts.status, page: opts.page ?? 1, per_page: opts.perPage ?? 20 },
    }),

  show: (uuid: string) => api<Ticket>(`/support/tickets/${uuid}`),

  open: (input: OpenTicketInput) =>
    api<Ticket>("/support/tickets", {
      method: "POST",
      body: form(
        { subject: input.subject, category: input.category, order: input.order, body: input.body },
        input.attachments
      ),
    }),

  reply: (uuid: string, body: string, attachments: File[] = []) =>
    api<Ticket>(`/support/tickets/${uuid}/messages`, { method: "POST", body: form({ body }, attachments) }),

  close: (uuid: string) => api<Ticket>(`/support/tickets/${uuid}/close`, { method: "POST" }),
}

/** "240 KB", "1.2 MB" */
export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Where the Support page should open, passed in router state. */
export interface SupportIntent {
  newTicket?: { category?: string; subject?: string; order?: string; orderLabel?: string }
}
