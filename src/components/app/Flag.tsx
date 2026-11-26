import { Globe } from "lucide-react"

/**
 * A country's flag as a round picture (the flag-icons set, bundled with the
 * app) from its two-letter ISO code. Emoji flags are not used: Windows
 * browsers draw them as plain letters. A missing or unknown code shows a globe.
 */
export function Flag({ iso, size = 24, className = "" }: { iso: string | null | undefined; size?: number; className?: string }) {
  const code = iso?.trim().toLowerCase() ?? ""
  const style = { width: size, height: size }

  if (!/^[a-z]{2}$/.test(code)) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground ${className}`}
        style={style}
        aria-hidden
      >
        <Globe style={{ width: size * 0.6, height: size * 0.6 }} />
      </span>
    )
  }

  return (
    <span
      className={`fi fis fi-${code} inline-block shrink-0 rounded-full border border-border-light bg-cover bg-center ${className}`}
      style={{ ...style, lineHeight: 1 }}
      role="img"
      aria-label={code.toUpperCase()}
    />
  )
}
