import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { Modal } from "@/components/app/Modal"
import { AuthInput } from "@/components/auth/AuthInput"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { authApi, type User } from "@/lib/api/auth"
import { errorMessage, fieldErrors } from "@/lib/api/client"
import { isStrongPassword } from "@/lib/validation"
import { ModalBody, PasswordModal, SECTION_DIVIDER, Section } from "./shared"
import { TwoFactorSection } from "./TwoFactorSection"

export function SecurityTab({ user }: { user: User }) {
  return (
    <div className="w-full space-y-4 md:py-4 lg:space-y-5 2xl:space-y-6 2xl:py-5">
      <PasswordSection />
      {SECTION_DIVIDER}
      <TwoFactorSection user={user} />
      {SECTION_DIVIDER}
      <SessionsSection />
      {SECTION_DIVIDER}
      <DeleteAccountSection />
    </div>
  )
}

function PasswordSection() {
  const [current, setCurrent] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const reset = () => {
    setCurrent("")
    setPassword("")
    setConfirm("")
    setErrors({})
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!current) next.current = "Current password is required"
    if (!password) next.password = "Password is required"
    else if (!isStrongPassword(password)) next.password = "Password must be 8-128 characters"
    if (confirm !== password) next.confirm = "Passwords do not match"
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      await authApi.changePassword(current, password, confirm)
      toast.success("Password updated. Your other devices have been signed out.")
      reset()
    } catch (err) {
      const fields = fieldErrors(err, {
        current_password: "current",
        password: "password",
        password_confirmation: "confirm",
      })
      if (fields) setErrors(fields)
      else toast.error(errorMessage(err, "Unable to update password"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <Section
        title="Password"
        description="Enter your current password to change it. Your other devices will be signed out."
        width="md:w-[37%]"
      >
        <AuthInput
          label="Current Password"
          type="password"
          name="current_password"
          autoComplete="current-password"
          placeholder="Type your Current Password here"
          value={current}
          error={errors.current}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <div>
          <AuthInput
            label="New Password"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="Type your Password"
            value={password}
            error={errors.password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="mt-2 ml-1 text-xs text-muted-foreground">8 to 128 characters</p>
        </div>
        <AuthInput
          label="Confirm password"
          type="password"
          name="password_confirmation"
          autoComplete="new-password"
          placeholder="Type your new Password again"
          value={confirm}
          error={errors.confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <div className="flex items-center justify-end gap-2 md:gap-4">
          <button type="button" className="appOutlineBtn text-xs md:text-sm 2xl:text-base" onClick={reset}>
            Cancel
          </button>
          <button type="submit" disabled={busy} className="appBtn text-xs disabled:opacity-60 md:text-sm 2xl:text-base">
            {busy ? <Spinner /> : "Update password"}
          </button>
        </div>
      </Section>
    </form>
  )
}

function SessionsSection() {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const signOutEverywhere = async () => {
    setBusy(true)
    try {
      await authApi.logoutAll()
      signOut({ revoked: true })
      toast.success("Signed out of all devices")
      navigate("/auth/sign-in", { replace: true })
    } catch (err) {
      toast.error(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Section
      title="Devices"
      description="Signed in somewhere you don't recognise? Sign out everywhere, including this device."
      width="md:w-[37%]"
    >
      <div className="flex justify-end">
        <button type="button" className="appOutlineBtn" onClick={() => setOpen(true)}>
          Sign out of all devices
        </button>
      </div>
      <Modal open={open} onClose={() => !busy && setOpen(false)} width={420}>
        <ModalBody title="Sign out of all devices?" description="You'll need to sign in again on every device, this one included.">
          <div className="flex justify-end gap-2">
            <button type="button" className="appOutlineBtn" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </button>
            <button type="button" className="appBtn" onClick={() => void signOutEverywhere()} disabled={busy}>
              {busy ? <Spinner /> : "Sign out everywhere"}
            </button>
          </div>
        </ModalBody>
      </Modal>
    </Section>
  )
}

function DeleteAccountSection() {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <Section
      title="Delete account"
      description="Permanently close your account. Your wallet must be empty first."
      width="md:w-[37%]"
    >
      <div className="flex justify-end">
        <button type="button" className="appBtn appBtnDelete" onClick={() => setOpen(true)}>
          Delete account
        </button>
      </div>
      <PasswordModal
        open={open}
        onClose={() => setOpen(false)}
        title="Delete your account?"
        description="You'll be signed out everywhere and won't be able to sign in again. Your order history is kept for our records."
        confirmLabel="Delete account"
        danger
        onSubmit={async (password) => {
          await authApi.deleteAccount(password)
          signOut({ revoked: true })
          toast.success("Your account has been deleted")
          navigate("/auth/sign-in", { replace: true })
        }}
      />
    </Section>
  )
}
