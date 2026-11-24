import { useEffect, useState } from "react"

/** Copies `text`, then says "Copied" for a moment. */
export function CopyButton({
  text,
  label = "Copy",
  className = "appOutlineBtn w-auto! px-3! py-1.5! text-xs",
}: {
  text: string
  label?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(t)
  }, [copied])

  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard?.writeText(text)
          setCopied(true)
        } catch {
          /* clipboard blocked: the text is still selectable */
        }
      }}
    >
      {copied ? "Copied" : label}
    </button>
  )
}
