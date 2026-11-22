import { useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import { toast } from "react-toastify"
import { Modal } from "@/components/app/Modal"
import { OtpInput } from "@/components/auth/OtpInput"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { authApi, type TwoFactorSetup, type User } from "@/lib/api/auth"
import { errorMessage } from "@/lib/api/client"
import { ModalBody, PasswordModal, Section, StatusPill } from "./shared"

type Step = null | "setup-password" | "scan" | "codes" | "recovery-password" | "disable"

/** Authenticator-app 2FA: turn on (password → scan → confirm → recovery codes), new codes, turn off. */
export function TwoFactorSection({ user }: { user: User }) {
  const { updateUser } = useAuth()
  const [step, setStep] = useState<Step>(null)
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null)
  const [codes, setCodes] = useState<string[]>([])
  const close = () => setStep(null)

  return (
    <Section
      title="Two-factor authentication"
      description="Ask for a code from an authenticator app (Google Authenticator, Authy, 1Password…) every time you sign in."
      width="md:w-[37%]"
    >
      <div className="flex items-center gap-2 text-sm">
        <span className="font-medium">Status</span>
        <StatusPill on={user.two_factor_enabled} />
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        {user.two_factor_enabled ? (
          <>
            <button type="button" className="appOutlineBtn" onClick={() => setStep("recovery-password")}>
              New recovery codes
            </button>
            <button type="button" className="appOutlineBtn appOutlineBtnDelete" onClick={() => setStep("disable")}>
              Turn off
            </button>
          </>
        ) : (
          <button type="button" className="appBtn" onClick={() => setStep("setup-password")}>
            Turn on
          </button>
        )}
      </div>

      <PasswordModal
        open={step === "setup-password"}
        onClose={close}
        title="Turn on two-factor authentication"
        description="Confirm your password to continue."
        confirmLabel="Continue"
        onSubmit={async (password) => {
          setSetup(await authApi.setupTwoFactor(password))
          setStep("scan")
        }}
      />

      <Modal open={step === "scan"} onClose={close} width={460} maskClosable={false}>
        {step === "scan" && setup && (
          <ScanStep
            setup={setup}
            onCancel={close}
            onConfirmed={(recovery) => {
              updateUser({ ...user, two_factor_enabled: true })
              setCodes(recovery)
              setStep("codes")
              toast.success("Two-factor authentication is on")
            }}
          />
        )}
      </Modal>

      <PasswordModal
        open={step === "recovery-password"}
        onClose={close}
        title="New recovery codes"
        description="Your old recovery codes will stop working."
        confirmLabel="Generate codes"
        onSubmit={async (password) => {
          const res = await authApi.regenerateRecoveryCodes(password)
          setCodes(res.recovery_codes)
          setStep("codes")
        }}
      />

      <Modal open={step === "codes"} onClose={close} width={460} maskClosable={false}>
        <RecoveryCodes codes={codes} email={user.email} onDone={close} />
      </Modal>

      <PasswordModal
        open={step === "disable"}
        onClose={close}
        title="Turn off two-factor authentication"
        description="Your account will only be protected by your password."
        confirmLabel="Turn off"
        danger
        withCode
        onSubmit={async (password, code) => {
          await authApi.disableTwoFactor(password, code)
          updateUser({ ...user, two_factor_enabled: false })
          close()
          toast.success("Two-factor authentication is off")
        }}
      />
    </Section>
  )
}

function ScanStep({
  setup,
  onCancel,
  onConfirmed,
}: {
  setup: TwoFactorSetup
  onCancel: () => void
  onConfirmed: (recoveryCodes: string[]) => void
}) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  const confirm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (code.length < 6) return setError("Enter the 6 digit code")
    setBusy(true)
    setError(undefined)
    try {
      const res = await authApi.confirmTwoFactor(code)
      onConfirmed(res.recovery_codes)
    } catch (err) {
      setCode("")
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <ModalBody
      title="Scan with your authenticator app"
      description="Scan the QR code, or type the setup key in by hand, then enter the 6 digit code the app shows."
    >
      <form onSubmit={confirm} noValidate className="space-y-4">
        <div className="flex justify-center">
          <div className="rounded-xl bg-white p-3">
            <QRCodeSVG value={setup.otpauth_url} size={176} />
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Setup key</p>
          <div className="flex items-center justify-between gap-2 rounded-lg bg-border-light px-3 py-2">
            <code className="break-all text-sm">{setup.secret}</code>
            <button
              type="button"
              className="shrink-0 text-xs font-medium text-primary"
              onClick={() => {
                void navigator.clipboard?.writeText(setup.secret)
                toast.success("Setup key copied")
              }}
            >
              Copy
            </button>
          </div>
        </div>
        <OtpInput value={code} onChange={setCode} />
        {error && <p className="text-center text-sm text-destructive">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="appOutlineBtn" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="appBtn" disabled={busy}>
            {busy ? <Spinner /> : "Confirm"}
          </button>
        </div>
      </form>
    </ModalBody>
  )
}

function RecoveryCodes({ codes, email, onDone }: { codes: string[]; email: string; onDone: () => void }) {
  const text = codes.join("\n")

  const download = () => {
    const url = URL.createObjectURL(new Blob([`Recovery codes for ${email}\n\n${text}\n`], { type: "text/plain" }))
    const a = document.createElement("a")
    a.href = url
    a.download = "recovery-codes.txt"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <ModalBody
      title="Save your recovery codes"
      description="If you lose your phone, each code lets you sign in once. They won't be shown again."
    >
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-border-light p-4 font-mono text-sm">
        {codes.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          className="appOutlineBtn"
          onClick={() => {
            void navigator.clipboard?.writeText(text)
            toast.success("Recovery codes copied")
          }}
        >
          Copy
        </button>
        <button type="button" className="appOutlineBtn" onClick={download}>
          Download
        </button>
        <button type="button" className="appBtn" onClick={onDone}>
          I&apos;ve saved them
        </button>
      </div>
    </ModalBody>
  )
}
