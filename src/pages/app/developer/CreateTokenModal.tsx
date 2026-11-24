import { useState } from "react"
import { Modal } from "@/components/app/Modal"
import { AuthInput } from "@/components/auth/AuthInput"
import { Spinner } from "@/components/auth/Spinner"
import { ApiError, errorMessage, fieldErrors } from "@/lib/api/client"
import { ABILITY_LABEL, developerApi, type DeveloperAbility, type DeveloperToken } from "@/lib/api/developer"
import { ModalBody } from "@/pages/app/settings/shared"
import { CopyButton } from "./CopyButton"

const EXPIRY: { days: number | null; label: string }[] = [
  { days: null, label: "Never" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 365, label: "1 year" },
]

type Created = DeveloperToken & { token: string }

/**
 * Create a token, then show its secret once. The secret screen can only be
 * left with "Done", so it isn't dismissed by a stray click.
 */
export function CreateTokenModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  onCreated: (token: DeveloperToken) => void
}) {
  const [created, setCreated] = useState<Created | null>(null)

  const close = () => {
    setCreated(null)
    onClose()
  }

  return (
    <Modal open={open} onClose={created ? () => {} : close} width={500} maskClosable={!created}>
      {open &&
        (created ? (
          <TokenSecretView
            token={created.token}
            description={`"${created.name}" is ready. This is the only time it is shown.`}
            onDone={close}
          />
        ) : (
          <CreateForm
            onCancel={close}
            onCreated={(t) => {
              setCreated(t)
              onCreated(t)
            }}
          />
        ))}
    </Modal>
  )
}

function CreateForm({ onCancel, onCreated }: { onCancel: () => void; onCreated: (t: Created) => void }) {
  const [name, setName] = useState("")
  const [abilities, setAbilities] = useState<DeveloperAbility[]>(["dev:read", "dev:orders"])
  const [ips, setIps] = useState("")
  const [expiry, setExpiry] = useState<number | null>(null)
  const [errors, setErrors] = useState<{ name?: string; abilities?: string; ips?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)

  const toggle = (ability: DeveloperAbility) =>
    setAbilities((list) => (list.includes(ability) ? list.filter((a) => a !== ability) : [...list, ability]))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const allowed = ips
      .split(/[\s,]+/)
      .map((ip) => ip.trim())
      .filter(Boolean)
    const next: typeof errors = {}
    if (!name.trim()) next.name = "Give the token a name, e.g. the app that will use it"
    if (abilities.length === 0) next.abilities = "Choose at least one permission"
    if (allowed.length > 20) next.ips = "Up to 20 addresses or ranges"
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    try {
      const token = await developerApi.create({
        name: name.trim(),
        abilities,
        allowed_ips: allowed.length ? allowed : null,
        expires_in_days: expiry,
      })
      onCreated(token)
    } catch (err) {
      const fields = fieldErrors(err, { name: "name", abilities: "abilities", allowed_ips: "ips" })
      // Per-address errors come back as allowed_ips.0, allowed_ips.1…
      const ipError =
        err instanceof ApiError
          ? Object.entries(err.errors).find(([key]) => key.startsWith("allowed_ips."))?.[1][0]
          : undefined
      if (ipError) setErrors({ ips: ipError })
      else if (fields) setErrors(fields)
      else setErrors({ form: errorMessage(err, "Unable to create the token") })
      setBusy(false)
    }
  }

  return (
    <ModalBody title="Create a token" description="Use one token per app or server, so you can revoke it on its own.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <AuthInput
          label="Name"
          name="token_name"
          maxLength={100}
          placeholder="e.g. My shop server"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          autoFocus
        />

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-secondary-foreground md:text-base">Permissions</legend>
          {(Object.keys(ABILITY_LABEL) as DeveloperAbility[]).map((ability) => (
            <label
              key={ability}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border px-3 py-2.5 hover:border-primary"
            >
              <input
                type="checkbox"
                className="mt-1 size-4 accent-[hsl(var(--primary))]"
                checked={abilities.includes(ability)}
                onChange={() => toggle(ability)}
              />
              <span>
                <span className="block text-sm font-semibold">{ABILITY_LABEL[ability].label}</span>
                <span className="block text-xs text-muted-foreground">{ABILITY_LABEL[ability].hint}</span>
              </span>
            </label>
          ))}
          {errors.abilities && <p className="text-xs text-destructive">{errors.abilities}</p>}
        </fieldset>

        <div className="space-y-1.5">
          <label htmlFor="token-ips" className="text-sm font-medium text-secondary-foreground md:text-base">
            Allowed IP addresses <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="token-ips"
            rows={2}
            spellCheck={false}
            placeholder="203.0.113.10, 198.51.100.0/24"
            value={ips}
            onChange={(e) => setIps(e.target.value)}
            className="block w-full resize-y rounded-xl border-2 border-border bg-background px-2 py-2 font-mono text-sm focus:border-primary focus:outline-none"
          />
          <p className="text-xs text-muted-foreground">
            Leave empty to allow any address. Separate several with commas or new lines; CIDR ranges work.
          </p>
          {errors.ips && <p className="text-xs text-destructive">{errors.ips}</p>}
        </div>

        <div className="space-y-1.5">
          <p className="text-sm font-medium text-secondary-foreground md:text-base">Expires</p>
          <div className="flex flex-wrap gap-2">
            {EXPIRY.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => setExpiry(option.days)}
                className={`rounded-full border px-3 py-1 text-sm transition ${
                  expiry === option.days
                    ? "border-primary bg-primary text-white"
                    : "border-border text-muted-foreground hover:border-primary hover:text-primary"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {errors.form && <p className="text-sm text-destructive">{errors.form}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="appOutlineBtn w-auto!" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="appBtn w-auto!" disabled={busy}>
            {busy ? <Spinner /> : "Create token"}
          </button>
        </div>
      </form>
    </ModalBody>
  )
}

/** The plain token, shown once after it is created or regenerated. */
export function TokenSecretView({
  token,
  description,
  onDone,
}: {
  token: string
  description: string
  onDone: () => void
}) {
  return (
    <ModalBody title="Copy your token now" description={description}>
      <div className="rounded-xl border border-border bg-border-light p-3">
        <code className="block font-mono text-sm break-all select-all">{token}</code>
      </div>
      <div className="rounded-xl border border-warning/40 bg-warning-surface px-3 py-2.5 text-sm text-foreground">
        Store it somewhere safe, like your server's environment variables. Anyone with it can spend your wallet
        balance. If it leaks, revoke it and create a new one.
      </div>
      <div className="flex justify-end gap-2">
        <CopyButton text={token} label="Copy token" className="appOutlineBtn w-auto!" />
        <button type="button" className="appBtn w-auto!" onClick={onDone}>
          Done
        </button>
      </div>
    </ModalBody>
  )
}
