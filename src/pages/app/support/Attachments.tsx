import { useRef } from "react"
import { toast } from "react-toastify"
import { usePublicConfig } from "@/lib/api/config"
import { formatBytes, type TicketAttachment } from "@/lib/api/support"

/** Matches the backend's TicketAttachments::MIMES. */
const ACCEPT = ".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
const ALLOWED = /\.(jpe?g|png|webp|pdf)$/i

/** The admin's limits; `max` 0 means attachments are off. */
export function useAttachmentLimits() {
  const config = usePublicConfig()
  return {
    max: config?.support?.max_attachments ?? 3,
    maxMb: config?.support?.max_attachment_mb ?? 5,
  }
}

/** Pick images / PDFs within the admin's limits, shown as removable chips. */
export function AttachmentPicker({
  files,
  onChange,
  disabled,
}: {
  files: File[]
  onChange: (files: File[]) => void
  disabled?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const { max, maxMb } = useAttachmentLimits()
  if (max === 0) return null

  const add = (picked: FileList | null) => {
    const next = [...files]
    for (const file of Array.from(picked ?? [])) {
      if (!ALLOWED.test(file.name)) {
        toast.error(`${file.name}: only images (JPG, PNG, WebP) and PDFs can be attached.`)
      } else if (file.size > maxMb * 1024 * 1024) {
        toast.error(`${file.name} is larger than ${maxMb} MB.`)
      } else if (next.length >= max) {
        toast.error(`You can attach up to ${max} file${max === 1 ? "" : "s"}.`)
        break
      } else {
        next.push(file)
      }
    }
    onChange(next)
    if (input.current) input.current.value = ""
  }

  return (
    <div className="flex flex-col gap-2">
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((f, i) => (
            <span key={`${f.name}-${i}`} className="flex max-w-full items-center gap-1.5 rounded-full bg-gray20 px-3 py-1 text-xs text-foreground">
              <span className="truncate">{f.name}</span>
              <span className="shrink-0 text-muted-foreground">{formatBytes(f.size)}</span>
              <button
                type="button"
                aria-label={`Remove ${f.name}`}
                disabled={disabled}
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                className="shrink-0 text-muted-foreground hover:text-destructive"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      {files.length < max && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => input.current?.click()}
          className="self-start text-xs font-medium text-primary disabled:opacity-50"
        >
          + Attach a screenshot or PDF
          <span className="font-normal text-muted-foreground">
            {" "}
            (up to {max}, {maxMb} MB each)
          </span>
        </button>
      )}
      <input ref={input} type="file" multiple accept={ACCEPT} className="hidden" onChange={(e) => add(e.target.files)} />
    </div>
  )
}

/** Files already sent with a message: each opens in a new tab. */
export function AttachmentLinks({ files, onStaff }: { files: TicketAttachment[]; onStaff?: boolean }) {
  if (files.length === 0) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {files.map((f) => (
        <a
          key={f.url}
          href={f.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-xs underline-offset-2 hover:underline ${
            onStaff ? "bg-background text-foreground" : "bg-white/20 text-white"
          }`}
        >
          <span className="truncate">{f.name}</span>
          <span className="shrink-0 opacity-70">{formatBytes(f.size)}</span>
        </a>
      ))}
    </div>
  )
}
