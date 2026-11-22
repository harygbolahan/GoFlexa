import { useState } from "react"
import { Modal } from "@/components/app/Modal"
import { AuthInput } from "@/components/auth/AuthInput"
import { Spinner } from "@/components/auth/Spinner"
import { ApiError, errorMessage, fieldErrors } from "@/lib/api/client"

export const READONLY_FIELD =
  "flex h-11 w-full min-w-[200px] items-center rounded border border-border bg-border-light px-3 py-2.5 font-sans text-base font-normal text-foreground/50 select-none 2xl:h-12 2xl:px-4 2xl:text-lg"

export const SECTION_DIVIDER = <div className="border border-border-light"></div>

/** A settings row: title and description on the left, controls on the right. */
export function Section({
  title,
  description,
  children,
  width = "md:w-[40%]",
}: {
  title: string
  description: React.ReactNode
  children: React.ReactNode
  width?: string
}) {
  return (
    <div className="flex flex-col justify-between gap-3 md:flex-row">
      <div className="space-y-1 text-secondary-foreground md:max-w-[45%]">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className={`w-full space-y-3 ${width}`}>{children}</div>
    </div>
  )
}

export function StatusPill({ on, onLabel = "On", offLabel = "Off" }: { on: boolean; onLabel?: string; offLabel?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        on ? "bg-success/15 text-success" : "bg-border-light text-muted-foreground"
      }`}
    >
      {on ? onLabel : offLabel}
    </span>
  )
}

export function ModalBody({
  title,
  description,
  children,
}: {
  title: string
  description?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="space-y-4 p-6 font-satoshi text-foreground">
      <div className="space-y-1">
        <h3 className="font-clash text-xl font-semibold">{title}</h3>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  )
}

interface PasswordModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: React.ReactNode
  confirmLabel: string
  danger?: boolean
  /** Also ask for an authenticator or recovery code. */
  withCode?: boolean
  onSubmit: (password: string, code: string) => Promise<void>
}

/** Asks for the current password (and optionally a 2FA code) before a sensitive action. */
export function PasswordModal(props: PasswordModalProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} width={440}>
      {/* Remounted on every open, so fields start empty. */}
      {props.open && <PasswordForm {...props} />}
    </Modal>
  )
}

function PasswordForm({ onClose, title, description, confirmLabel, danger, withCode, onSubmit }: PasswordModalProps) {
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [errors, setErrors] = useState<{ password?: string; code?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!password) next.password = "Enter your password"
    if (withCode && !code.trim()) next.code = "Enter a code"
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    try {
      await onSubmit(password, code.trim())
    } catch (err) {
      const fields = fieldErrors(err, { password: "password", code: "code" })
      if (fields) setErrors(fields)
      else if (err instanceof ApiError && err.code === "INVALID_2FA_CODE") setErrors({ code: err.message })
      else setErrors({ form: errorMessage(err) })
      setBusy(false)
    }
  }

  return (
    <ModalBody title={title} description={description}>
      <form onSubmit={submit} noValidate className="space-y-3">
        <AuthInput
          label="Current password"
          type="password"
          name="current_password"
          autoComplete="current-password"
          placeholder="Type your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          autoFocus
        />
        {withCode && (
          <AuthInput
            label="Authenticator or recovery code"
            name="code"
            autoComplete="one-time-code"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="6 digit code or a recovery code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            error={errors.code}
          />
        )}
        {errors.form && <p className="text-sm text-destructive">{errors.form}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="appOutlineBtn" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className={danger ? "appBtn appBtnDelete" : "appBtn"} disabled={busy}>
            {busy ? <Spinner /> : confirmLabel}
          </button>
        </div>
      </form>
    </ModalBody>
  )
}
