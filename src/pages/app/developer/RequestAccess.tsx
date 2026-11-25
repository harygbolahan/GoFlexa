import { useCallback, useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import { Spinner } from "@/components/auth/Spinner"
import { useAuth } from "@/context/AuthContext"
import { ApiError, errorMessage, fieldErrors } from "@/lib/api/client"
import { developerApi, type ApiAccessRequest, type ApiAccessState } from "@/lib/api/developer"
import { toNumber } from "@/lib/api/wallet"
import { shortDate } from "@/mock/helpers"

const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const FIELD =
  "block w-full rounded-xl border-2 border-border bg-background px-2 py-2 leading-normal focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"

/** How often a waiting request is re-checked, so approval shows without a reload. */
const POLL_MS = 30_000

/**
 * What a user without API access sees on Account → Developer API: the
 * wallet minimum, a form to ask, and the state of their request. Access is
 * not bought: they fund the wallet to the minimum, ask, and an admin decides.
 */
export function RequestAccess({ onGranted }: { onGranted: () => void }) {
  const [state, setState] = useState<ApiAccessState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const granted = useRef(onGranted)
  useEffect(() => {
    granted.current = onGranted
  }, [onGranted])

  const load = useCallback(
    () =>
      developerApi.access().then(
        (next) => {
          setState(next)
          setError(null)
          if (next.has_access) granted.current()
        },
        (err: unknown) => setError(errorMessage(err, "Unable to load your access status"))
      ),
    []
  )

  useEffect(() => {
    void load()
  }, [load])

  // Coming back from the wallet page after adding funds.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") void load()
    }
    document.addEventListener("visibilitychange", refresh)
    window.addEventListener("focus", refresh)
    return () => {
      document.removeEventListener("visibilitychange", refresh)
      window.removeEventListener("focus", refresh)
    }
  }, [load])

  const waiting = state?.request?.status === "pending"

  useEffect(() => {
    if (!waiting) return
    const timer = window.setInterval(() => void load(), POLL_MS)
    return () => window.clearInterval(timer)
  }, [waiting, load])

  if (error && !state) {
    return (
      <div className="space-y-3 py-16 text-center">
        <p className="text-sm text-destructive">{error}</p>
        <button type="button" className="appOutlineBtn mx-auto w-auto!" onClick={() => void load()}>
          Try again
        </button>
      </div>
    )
  }

  if (!state) {
    return (
      <div className="flex justify-center py-20 text-primary">
        <Spinner className="size-7" />
      </div>
    )
  }

  const request = state.request

  return (
    <div className="mx-auto max-w-xl space-y-6 py-4">
      <div className="space-y-2 text-center">
        <h3 className="font-clash text-xl font-semibold">Request API access</h3>
        <p className="text-sm text-muted-foreground">
          Buy numbers, boosts, data, eSIMs and accounts from your own app, bot or shop. There is no fee: fund your wallet
          to the minimum, tell us what you are building, and we review it.
        </p>
      </div>

      {waiting && request ? (
        <Waiting request={request} />
      ) : !state.requests_open ? (
        <div className="rounded-xl border border-border-light p-4 text-center text-sm text-muted-foreground">
          API access requests are closed right now. Please check back later or contact support.
        </div>
      ) : (
        <>
          {request && <Outcome request={request} />}
          <Funding state={state} />
          <RequestForm state={state} onDone={(next) => setState(next)} onGranted={onGranted} />
        </>
      )}
    </div>
  )
}

function Funding({ state }: { state: ApiAccessState }) {
  const balance = toNumber(state.balance)
  const minimum = toNumber(state.min_balance)
  const pct = minimum > 0 ? Math.min(100, Math.round((balance / minimum) * 100)) : 100

  return (
    <div className="rounded-xl border border-border-light p-4">
      <div className="flex items-center justify-between gap-3 text-sm">
        <p className="font-semibold">1. Fund your wallet</p>
        <span className={state.meets_minimum ? "font-semibold text-success" : "text-muted-foreground"}>
          {usd(balance)} of {usd(minimum)}
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-border-light"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div className={`h-full rounded-full ${state.meets_minimum ? "bg-success" : "bg-primary"}`} style={{ width: `${pct}%` }} />
      </div>
      {state.meets_minimum ? (
        <p className="mt-2 text-xs text-muted-foreground">
          You have the minimum. The money stays yours: it is your wallet balance, to spend as usual.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            Add {usd(minimum - balance)} more to ask for access. It stays in your wallet to spend as usual.
          </p>
          <Link to="/account/wallet" className="appBtn w-auto! px-4! py-1.5!">
            Add funds
          </Link>
        </div>
      )}
    </div>
  )
}

function RequestForm({
  state,
  onDone,
  onGranted,
}: {
  state: ApiAccessState
  onDone: (next: ApiAccessState) => void
  onGranted: () => void
}) {
  const { updateUser } = useAuth()
  const [useCase, setUseCase] = useState("")
  const [website, setWebsite] = useState("")
  const [volume, setVolume] = useState("")
  const [errors, setErrors] = useState<{ use_case?: string; website?: string; volume?: string }>({})
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (useCase.trim().length < 20) next.use_case = "Tell us a little more, at least a sentence (20 characters)"
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    try {
      const { user, ...fresh } = await developerApi.requestAccess({
        use_case: useCase.trim(),
        website: website.trim() || null,
        expected_volume: volume.trim() || null,
      })
      updateUser(user)
      onDone(fresh)
      if (fresh.has_access) {
        toast.success("API access is on. You can create tokens now.")
        onGranted()
      } else {
        toast.success("Request sent. We will let you know once it is reviewed.")
      }
    } catch (err) {
      const fields = fieldErrors(err, { use_case: "use_case", website: "website", expected_volume: "volume" })
      if (fields) setErrors(fields)
      else toast.error(errorMessage(err, "Unable to send your request"))
      // The balance may have moved since the page loaded: refresh the rule.
      if (err instanceof ApiError && err.status !== 422) void developerApi.access().then(onDone, () => {})
    } finally {
      setBusy(false)
    }
  }

  const locked = !state.can_request

  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-xl border border-border-light p-4">
      <p className="text-sm font-semibold">2. Tell us what you are building</p>
      <fieldset disabled={locked || busy} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="access-use-case" className="text-sm font-medium text-secondary-foreground md:text-base">
            What will you use the API for?<span className="ml-1 text-primary">*</span>
          </label>
          <textarea
            id="access-use-case"
            rows={4}
            maxLength={1000}
            placeholder="e.g. A Telegram bot that sells verification numbers to my customers."
            value={useCase}
            onChange={(e) => setUseCase(e.target.value)}
            className={`${FIELD} resize-y`}
          />
          {errors.use_case && <p className="text-xs text-destructive">{errors.use_case}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="access-website" className="text-sm font-medium text-secondary-foreground md:text-base">
              Website or app <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input
              id="access-website"
              type="url"
              inputMode="url"
              maxLength={255}
              placeholder="https://"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className={FIELD}
            />
            {errors.website && <p className="text-xs text-destructive">{errors.website}</p>}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="access-volume" className="text-sm font-medium text-secondary-foreground md:text-base">
              Expected volume <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input
              id="access-volume"
              maxLength={100}
              placeholder="e.g. 300 orders a month"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
              className={FIELD}
            />
            {errors.volume && <p className="text-xs text-destructive">{errors.volume}</p>}
          </div>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {locked && !state.meets_minimum
            ? `Fund your wallet to ${usd(toNumber(state.min_balance))} to unlock this form.`
            : state.requires_approval
              ? "An admin reviews every request. You will be notified of the answer."
              : "Access is granted as soon as you send this."}
        </p>
        <button type="submit" className="appBtn w-auto!" disabled={locked || busy}>
          {busy ? <Spinner /> : "Request access"}
        </button>
      </div>
    </form>
  )
}

function Waiting({ request }: { request: ApiAccessRequest }) {
  return (
    <div className="space-y-3 rounded-xl border border-primary/40 bg-primary/5 p-4">
      <div className="flex items-center gap-2">
        <span className="size-2 animate-pulse rounded-full bg-primary" />
        <p className="font-semibold">Your request is being reviewed</p>
      </div>
      <p className="text-sm text-muted-foreground">
        Sent {shortDate(request.created_at)}. We will notify you here and by email as soon as it is decided. This page
        updates by itself.
      </p>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">What you are building</dt>
          <dd className="whitespace-pre-wrap">{request.use_case}</dd>
        </div>
        {request.website && (
          <div>
            <dt className="text-xs text-muted-foreground">Website or app</dt>
            <dd className="break-all">{request.website}</dd>
          </div>
        )}
        {request.expected_volume && (
          <div>
            <dt className="text-xs text-muted-foreground">Expected volume</dt>
            <dd>{request.expected_volume}</dd>
          </div>
        )}
      </dl>
    </div>
  )
}

/** The answer to an earlier request that wasn't approved (or was withdrawn), with the admin's message. */
function Outcome({ request }: { request: ApiAccessRequest }) {
  if (request.status === "pending" || request.status === "approved") return null

  const title = request.status === "revoked" ? "Your API access was removed" : "Your last request was declined"

  return (
    <div className="space-y-1 rounded-xl border border-destructive/40 bg-destructive/5 p-4">
      <p className="font-semibold text-destructive">{title}</p>
      {request.message && <p className="whitespace-pre-wrap text-sm">{request.message}</p>}
      <p className="text-xs text-muted-foreground">
        {request.decided_at ? `${shortDate(request.decided_at)}. ` : ""}You can send a new request below.
      </p>
    </div>
  )
}
