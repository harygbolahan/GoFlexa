import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import { Modal } from "@/components/app/Modal"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { API_BASE_URL, ApiError, errorMessage } from "@/lib/api/client"
import { apiTiers, tierName, usePublicConfig } from "@/lib/api/config"
import {
  ABILITY_LABEL,
  developerApi,
  type DeveloperToken,
  type DeveloperTokenLimits,
} from "@/lib/api/developer"
import { shortDate } from "@/mock/helpers"
import { CopyButton } from "@/pages/app/developer/CopyButton"
import { CreateTokenModal, TokenSecretView } from "@/pages/app/developer/CreateTokenModal"
import { ModalBody, SECTION_DIVIDER, Section } from "@/pages/app/settings/shared"

type State =
  | { kind: "loading" }
  | { kind: "ready"; tokens: DeveloperToken[]; limits: DeveloperTokenLimits }
  | { kind: "locked" }
  | { kind: "disabled" }
  | { kind: "error"; message: string }

/** Account → Developer API: tokens for the user's own integrations. */
export function DeveloperPage() {
  const { user } = useAuth()
  const [state, setState] = useState<State>({ kind: "loading" })
  const [creating, setCreating] = useState(false)
  const [revoking, setRevoking] = useState<DeveloperToken | null>(null)
  const [regenerating, setRegenerating] = useState<DeveloperToken | null>(null)

  const load = useCallback(
    () =>
      developerApi.list().then(
        ({ tokens, limits }) => setState({ kind: "ready", tokens, limits }),
        (err: unknown) => {
          if (err instanceof ApiError && err.code === "DEVAPI_TIER_NOT_ALLOWED") setState({ kind: "locked" })
          else if (err instanceof ApiError && err.code === "DEVAPI_DISABLED") setState({ kind: "disabled" })
          else setState({ kind: "error", message: errorMessage(err, "Unable to load your tokens") })
        }
      ),
    []
  )

  // Reload when the tier changes (e.g. after an upgrade in another tab).
  useEffect(() => {
    void load()
  }, [load, user?.tier])

  return (
    <div className="acct-wrap">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="title">Developer API</h2>
          <p className="textG mt-1">Connect your own app, bot or shop and buy every service from code.</p>
        </div>
        <Link to="/developers" className="appOutlineBtn w-auto!">
          Read the API docs
        </Link>
      </div>

      <div className="mt-4 min-h-[60dvh] rounded bg-background px-4 py-5 md:px-10 md:py-8">
        {state.kind === "loading" && (
          <div className="flex justify-center py-20 text-primary">
            <Spinner className="size-7" />
          </div>
        )}
        {state.kind === "error" && (
          <div className="space-y-3 py-16 text-center">
            <p className="text-sm text-destructive">{state.message}</p>
            <button type="button" className="appOutlineBtn mx-auto w-auto!" onClick={() => void load()}>
              Try again
            </button>
          </div>
        )}
        {state.kind === "locked" && <LockedView />}
        {state.kind === "disabled" && (
          <Notice title="The developer API is switched off for now">
            Your tokens are kept and start working again as soon as it is back. Purchases in the app work as usual.
          </Notice>
        )}
        {state.kind === "ready" && (
          <div className="space-y-6">
            <Section
              title="Your tokens"
              description={
                <>
                  Send a token as <code className="font-mono text-xs">Authorization: Bearer …</code>. Each token may
                  make {state.limits.rate_per_minute} requests a minute. You can hold up to {state.limits.max_tokens}.
                </>
              }
              width="md:w-auto"
            >
              <div className="flex items-center justify-end gap-3">
                <span className="text-sm text-muted-foreground">
                  {state.tokens.length} of {state.limits.max_tokens}
                </span>
                <button
                  type="button"
                  className="appBtn w-auto!"
                  disabled={state.tokens.length >= state.limits.max_tokens}
                  onClick={() => setCreating(true)}
                >
                  Create token
                </button>
              </div>
            </Section>

            {state.tokens.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-12 text-center">
                <p className="font-semibold">No tokens yet</p>
                <p className="textG mt-1">Create one to make your first request.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {state.tokens.map((token) => (
                  <TokenRow
                    key={token.id}
                    token={token}
                    onRegenerate={() => setRegenerating(token)}
                    onRevoke={() => setRevoking(token)}
                  />
                ))}
              </ul>
            )}

            {SECTION_DIVIDER}
            <Section title="Base URL" description="Every endpoint in the docs is relative to this address." width="md:w-[55%]">
              <div className="flex items-center gap-2 rounded-xl border border-border bg-border-light px-3 py-2">
                <code className="min-w-0 flex-1 truncate font-mono text-sm">{API_BASE_URL}</code>
                <CopyButton text={API_BASE_URL} />
              </div>
            </Section>
            {SECTION_DIVIDER}
            <Section
              title="Keep tokens safe"
              description="A token can spend your wallet balance. Keep it on your server, never in a website or mobile app."
              width="md:w-[55%]"
            >
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>Give each app its own token, with only the permissions it needs.</li>
                <li>Limit a token to your server's IP addresses when you can.</li>
                <li>Lost a token? Regenerate it to get a new secret with the same settings.</li>
                <li>Revoke a token straight away if it may have leaked.</li>
              </ul>
            </Section>
          </div>
        )}
      </div>

      <CreateTokenModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(token) =>
          setState((s) => (s.kind === "ready" ? { ...s, tokens: [token, ...s.tokens] } : s))
        }
      />
      <RegenerateModal
        token={regenerating}
        onClose={() => setRegenerating(null)}
        onRegenerated={(token) =>
          setState((s) =>
            s.kind === "ready" ? { ...s, tokens: s.tokens.map((t) => (t.id === token.id ? token : t)) } : s
          )
        }
      />
      <RevokeModal
        token={revoking}
        onClose={() => setRevoking(null)}
        onRevoked={(id) => {
          setRevoking(null)
          setState((s) => (s.kind === "ready" ? { ...s, tokens: s.tokens.filter((t) => t.id !== id) } : s))
        }}
      />
    </div>
  )
}

function TokenRow({
  token,
  onRegenerate,
  onRevoke,
}: {
  token: DeveloperToken
  onRegenerate: () => void
  onRevoke: () => void
}) {
  const facts: [string, string][] = [
    ["Created", shortDate(token.created_at)],
    ["Last used", token.last_used_at ? shortDate(token.last_used_at) : "Never"],
    ["Expires", token.expires_at ? shortDate(token.expires_at) : "Never"],
    ["IP addresses", token.allowed_ips?.length ? token.allowed_ips.join(", ") : "Any"],
  ]

  return (
    <li className="rounded-xl border border-border-light p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <div className="min-w-0">
            <p className="truncate font-semibold">{token.name}</p>
            {token.hint && (
              <code className="block truncate font-mono text-xs text-muted-foreground" title="The start and end of this token">
                {token.hint}
              </code>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {token.abilities.map((ability) => (
              <span
                key={ability}
                className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
                title={ABILITY_LABEL[ability]?.hint}
              >
                {ABILITY_LABEL[ability]?.label ?? ability}
              </span>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:border-primary hover:text-primary"
            onClick={onRegenerate}
          >
            Regenerate
          </button>
          <button
            type="button"
            className="rounded-md border border-destructive px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive hover:text-white"
            onClick={onRevoke}
          >
            Revoke
          </button>
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="truncate" title={value}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </li>
  )
}

function RevokeModal({
  token,
  onClose,
  onRevoked,
}: {
  token: DeveloperToken | null
  onClose: () => void
  onRevoked: (id: number) => void
}) {
  const [busy, setBusy] = useState(false)

  const revoke = async () => {
    if (!token) return
    setBusy(true)
    try {
      await developerApi.revoke(token.id)
      toast.success(`"${token.name}" was revoked`)
      onRevoked(token.id)
    } catch (err) {
      toast.error(errorMessage(err, "Unable to revoke the token"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={token !== null} onClose={onClose} width={440}>
      {token && (
        <ModalBody
          title={`Revoke "${token.name}"?`}
          description="Anything using this token stops working at once. This can't be undone."
        >
          <div className="flex justify-end gap-2">
            <button type="button" className="appOutlineBtn w-auto!" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button type="button" className="appBtn appBtnDelete w-auto!" onClick={revoke} disabled={busy}>
              {busy ? <Spinner /> : "Revoke token"}
            </button>
          </div>
        </ModalBody>
      )}
    </Modal>
  )
}

/**
 * Confirm, then show the new secret once. Like creation, the secret screen
 * can only be left with "Done".
 */
function RegenerateModal({
  token,
  onClose,
  onRegenerated,
}: {
  token: DeveloperToken | null
  onClose: () => void
  onRegenerated: (token: DeveloperToken) => void
}) {
  const [busy, setBusy] = useState(false)
  const [secret, setSecret] = useState<string | null>(null)

  const close = () => {
    setSecret(null)
    onClose()
  }

  const regenerate = async () => {
    if (!token) return
    setBusy(true)
    try {
      const { token: plain, ...updated } = await developerApi.regenerate(token.id)
      setSecret(plain)
      onRegenerated(updated)
    } catch (err) {
      toast.error(errorMessage(err, "Unable to regenerate the token"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={token !== null} onClose={secret ? () => {} : close} width={500} maskClosable={!secret}>
      {token &&
        (secret ? (
          <TokenSecretView
            token={secret}
            description={`"${token.name}" has a new secret and the old one has stopped working. This is the only time it is shown.`}
            onDone={close}
          />
        ) : (
          <ModalBody
            title={`Regenerate "${token.name}"?`}
            description="You get a new secret with the same name, permissions, IP addresses and expiry. The current secret stops working at once, so update anything that uses it."
          >
            <div className="flex justify-end gap-2">
              <button type="button" className="appOutlineBtn w-auto!" onClick={close} disabled={busy}>
                Cancel
              </button>
              <button type="button" className="appBtn w-auto!" onClick={regenerate} disabled={busy}>
                {busy ? <Spinner /> : "Regenerate token"}
              </button>
            </div>
          </ModalBody>
        ))}
    </Modal>
  )
}

/** The user's tier doesn't include the API: say which tiers do, and offer the upgrade. */
function LockedView() {
  const config = usePublicConfig()
  const names = apiTiers(config).map((tier) => tierName(config, tier))
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names.at(-1)}` : names[0]

  return (
    <Notice title={`The developer API comes with the ${list} plan`}>
      <p>
        Upgrade your account to create tokens and buy numbers, boosts, data, eSIMs and accounts from your own code,
        at your plan's prices.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Link to="/account/plans" className="appBtn w-auto!">
          See plans
        </Link>
        <Link to="/developers" className="appOutlineBtn w-auto!">
          Read the API docs
        </Link>
      </div>
    </Notice>
  )
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-lg space-y-2 py-14 text-center">
      <h3 className="font-clash text-xl font-semibold">{title}</h3>
      <div className="text-sm text-muted-foreground">{children}</div>
    </div>
  )
}
