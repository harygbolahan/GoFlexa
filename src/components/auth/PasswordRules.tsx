import { passwordRules } from "@/lib/validation"

const CircleIcon = ({ ok }: { ok: boolean }) => (
  <svg
    stroke="currentColor"
    fill="currentColor"
    strokeWidth="0"
    viewBox="0 0 512 512"
    className="size-3.5 shrink-0"
    height="1em"
    width="1em"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fill="none"
      strokeMiterlimit="10"
      strokeWidth="32"
      d="M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z"
    />
    <path
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="32"
      d={ok ? "M352 176 217.6 336 160 272" : "M320 320 192 192m0 128 128-128"}
    />
  </svg>
)

export function PasswordRules({ password }: { password: string }) {
  return (
    <div className="mt-2.5 flex flex-col gap-1.5">
      <span className="text-xs font-medium text-foreground">
        Password must contain
      </span>
      {passwordRules(password).map((r) => (
        <div
          key={r.label}
          className={`flex items-center gap-1.5 text-xs ${
            r.ok ? "text-success" : "text-destructive"
          }`}
        >
          <CircleIcon ok={r.ok} />
          <span>{r.label}</span>
        </div>
      ))}
    </div>
  )
}
