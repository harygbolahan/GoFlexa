import { useId, useState } from "react"

interface AuthInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "required"> {
  label: string
  error?: string
  /** Labels the field "(optional)" instead of marking it required. */
  optional?: boolean
}

export function AuthInput({
  label,
  error,
  optional,
  type = "text",
  className = "",
  ...props
}: AuthInputProps) {
  const id = useId()
  const [show, setShow] = useState(false)
  const isPassword = type === "password"

  return (
    <div className="flex w-full min-w-[200px] flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium text-secondary-foreground md:text-base"
      >
        {label}
        {optional ? (
          <span className="ml-1 font-normal text-muted-foreground">(optional)</span>
        ) : (
          <span className="ml-1 text-primary">*</span>
        )}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          className={`block w-full appearance-none rounded-xl border-2 border-border bg-background px-2 py-2 leading-normal focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:py-2 2xl:rounded-2xl 2xl:border-[2.5px] 2xl:px-3 ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-4 top-1/2 -translate-y-1/2 font-satoshi text-xs font-medium uppercase tracking-wide text-muted-foreground hover:text-foreground"
          >
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error && (
        <span className="text-xs tracking-wide text-destructive">{error}</span>
      )}
    </div>
  )
}
