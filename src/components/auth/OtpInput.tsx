import { useRef } from "react"

interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  length?: number
}

export function OtpInput({ value, onChange, length = 6 }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const chars = Array.from({ length }, (_, i) => value[i] ?? "")

  const setAt = (index: number, char: string) => {
    const next = chars.slice()
    next[index] = char
    onChange(next.join(""))
  }

  const focus = (i: number) => refs.current[i]?.focus()

  return (
    <div className="flex items-center justify-center gap-3">
      {chars.map((char, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          type="number"
          inputMode="numeric"
          placeholder="0"
          aria-label={`Please enter OTP character ${i + 1}`}
          value={char}
          className="size-14 w-14! rounded-xl border border-border-light bg-transparent text-center font-satoshi text-lg text-foreground focus:border-2 focus:border-primary! focus-visible:outline-none"
          onChange={(e) => {
            const digit = e.target.value.replace(/\D/g, "").slice(-1)
            setAt(i, digit)
            if (digit && i < length - 1) focus(i + 1)
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !chars[i] && i > 0) {
              e.preventDefault()
              setAt(i - 1, "")
              focus(i - 1)
            } else if (e.key === "ArrowLeft" && i > 0) focus(i - 1)
            else if (e.key === "ArrowRight" && i < length - 1) focus(i + 1)
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text").replace(/\D/g, "")
            if (!pasted) return
            e.preventDefault()
            onChange(pasted.slice(0, length))
            focus(Math.min(pasted.length, length - 1))
          }}
        />
      ))}
    </div>
  )
}
