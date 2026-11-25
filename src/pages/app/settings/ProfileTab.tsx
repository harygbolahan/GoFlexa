import { useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import { Modal } from "@/components/app/Modal"
import { AuthInput } from "@/components/auth/AuthInput"
import { PhoneInput } from "@/components/auth/PhoneInput"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { authApi, type ProfileChanges, type User } from "@/lib/api/auth"
import { errorMessage, fieldErrors } from "@/lib/api/client"
import { phoneRequirement, usePublicConfig } from "@/lib/api/config"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"
import { normalizeUsername, USERNAME_PATTERN } from "@/lib/validation"
import { ModalBody, READONLY_FIELD, SECTION_DIVIDER, Section, StatusPill } from "./shared"

type Field = "name" | "username" | "phone"
type Errors = Partial<Record<Field, string>>

const API_FIELDS: Record<string, Field> = { full_name: "name", username: "username", phone: "phone" }

export function ProfileTab({ user }: { user: User }) {
  const { updateUser } = useAuth()
  const config = usePublicConfig()
  const phoneMode = phoneRequirement(config)
  /** The admin switch locks the full name and the username together. */
  const changesOff = config?.auth?.allow_username_change === false
  const nameLocked = changesOff
  /** A phone number can be added, but once saved it can't be changed. */
  const phoneLocked = Boolean(user.phone)
  const usernameLocked = !user.can_change_username || changesOff

  const [fullName, setFullName] = useState(user.full_name)
  const [username, setUsername] = useState(user.username)
  const [phone, setPhone] = useState(user.phone?.replace(/^\+/, "") ?? "")
  const [dialCode, setDialCode] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const [confirmUsername, setConfirmUsername] = useState(false)

  const hasPhone = phone.length > dialCode.length

  /** Only what changed is sent; the backend rejects some fields it doesn't expect. */
  const changes = (): ProfileChanges => {
    const out: ProfileChanges = {}
    if (!nameLocked && fullName.trim() !== user.full_name) out.full_name = fullName.trim()
    if (username !== user.username) out.username = username
    if (phoneMode !== "hidden" && !phoneLocked) {
      const next = hasPhone ? `+${phone}` : null
      if (next !== user.phone) out.phone = next
    }
    return out
  }

  const validate = (): Errors => {
    const next: Errors = {}
    if (!nameLocked && fullName.trim().length < 2) next.name = "Full name is required"
    if (username !== user.username && !USERNAME_PATTERN.test(username))
      next.username = "3–30 characters: lowercase letters, numbers and underscores"
    if (phoneLocked) return next
    if (phoneMode === "required" && !hasPhone) next.phone = "Phone number is required"
    else if (hasPhone && (phone.length - dialCode.length < 6 || phone.length > 15))
      next.phone = "Enter a valid phone number"
    return next
  }

  const save = async () => {
    const diff = changes()
    setBusy(true)
    try {
      updateUser(await authApi.updateProfile(diff))
      toast.success("Profile updated")
    } catch (err) {
      const fields = fieldErrors(err, API_FIELDS)
      if (fields) setErrors(fields)
      else toast.error(errorMessage(err, "Unable to update your profile"))
    } finally {
      setBusy(false)
      setConfirmUsername(false)
    }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length) return
    const diff = changes()
    if (!Object.keys(diff).length) return void toast.info("Nothing to save")
    if (diff.username) return setConfirmUsername(true)
    void save()
  }

  const cancel = () => {
    setFullName(user.full_name)
    setUsername(user.username)
    setPhone(user.phone?.replace(/^\+/, "") ?? "")
    setErrors({})
  }

  return (
    <form onSubmit={submit} noValidate className="w-full space-y-4 md:py-4 lg:space-y-5 2xl:space-y-6 2xl:py-5">
      <Section title="Personal Information" description="Make adjustments to your personal information and save them.">
        <div>
          <AuthInput
            label="Full name"
            name="full_name"
            autoComplete="name"
            value={fullName}
            disabled={nameLocked}
            onChange={(e) => setFullName(e.target.value)}
            error={errors.name}
          />
          {nameLocked && <p className="mt-1.5 ml-1 text-xs text-muted-foreground">Names can&apos;t be changed.</p>}
        </div>
        <div>
          <AuthInput
            label="Username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={30}
            value={username}
            disabled={usernameLocked}
            onChange={(e) => setUsername(normalizeUsername(e.target.value))}
            error={errors.username}
          />
          <p className="mt-1.5 ml-1 text-xs text-muted-foreground">
            {usernameLocked
              ? user.can_change_username
                ? "Usernames can't be changed."
                : "You have already used your one username change."
              : "You can change your username once."}
          </p>
        </div>
        {phoneMode !== "hidden" && (
          <div>
            {phoneLocked ? (
              <div className={READONLY_FIELD}>
                <span className="truncate">{user.phone}</span>
              </div>
            ) : (
              <PhoneInput
                variant="bootstrap"
                value={phone}
                onChange={(v, dc) => {
                  setPhone(v)
                  setDialCode(dc)
                }}
                error={errors.phone}
              />
            )}
            <p className="mt-1.5 ml-1 text-xs text-muted-foreground">
              {phoneLocked
                ? "Phone numbers can't be changed."
                : phoneMode === "optional"
                  ? "Optional. Once saved, it can't be changed."
                  : "Once saved, it can't be changed."}
            </p>
          </div>
        )}
      </Section>
      {SECTION_DIVIDER}
      <Section title="Email address" description="Your email can't be changed. Contact support if you lose access to it.">
        <div className={`${READONLY_FIELD} justify-between gap-2`}>
          <span className="truncate">{user.email}</span>
          <StatusPill on={user.email_verified} onLabel="Verified" offLabel="Not verified" />
        </div>
        {!user.email_verified && (
          <Link
            to={VERIFY_EMAIL_PATH}
            state={{ send: true, from: "/account/settings" }}
            className="inline-block text-sm font-medium text-primary hover:underline"
          >
            Verify your email
          </Link>
        )}
      </Section>
      {SECTION_DIVIDER}
      <div className="mb-10 flex items-stretch justify-end gap-2 md:mb-0 md:gap-4">
        <button type="button" className="appOutlineBtn border-2!" onClick={cancel} disabled={busy}>
          Cancel
        </button>
        <button type="submit" className="appBtn" disabled={busy}>
          {busy ? <Spinner /> : "Save changes"}
        </button>
      </div>

      <Modal open={confirmUsername} onClose={() => !busy && setConfirmUsername(false)} width={420}>
        <ModalBody
          title="Change your username?"
          description={
            <>
              Your username will become <span className="font-bold text-foreground">{username}</span>. You can only
              change it once, so this can&apos;t be undone.
            </>
          }
        >
          <div className="flex justify-end gap-2">
            <button type="button" className="appOutlineBtn" onClick={() => setConfirmUsername(false)} disabled={busy}>
              Go back
            </button>
            <button type="button" className="appBtn" onClick={() => void save()} disabled={busy}>
              {busy ? <Spinner /> : "Change username"}
            </button>
          </div>
        </ModalBody>
      </Modal>
    </form>
  )
}
