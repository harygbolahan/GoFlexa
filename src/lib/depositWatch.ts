import { toast } from "react-toastify"
import { ApiError } from "@/lib/api/client"
import { formatMoney, walletApi, type Deposit } from "@/lib/api/wallet"

/** Fired on window when a deposit was created or changed, so open lists can reload. */
export const DEPOSITS_CHANGED = "goflexa:deposits-changed"

export function depositsChanged() {
  window.dispatchEvent(new Event(DEPOSITS_CHANGED))
}

/** Deposits already announced, so two watchers (popup + wallet list) never toast twice. */
const announced = new Set<string>()

/** Tells the user how a deposit ended, once per deposit. */
export function announceDeposit(d: Deposit) {
  if (d.status === "pending" || announced.has(d.uuid)) return
  announced.add(d.uuid)
  if (d.status === "paid")
    toast.success(
      `Payment received. ${formatMoney(d.credited)} added to your wallet.`
    )
  else if (d.status === "underpaid")
    toast.warning(
      "Your payment was less than requested. We credited what arrived."
    )
  else if (d.status === "needs_review")
    toast.info(
      "Your payment is being reviewed. We'll credit it once it's checked."
    )
  else toast.error("A deposit didn't go through.")
}

/** Quick checks while the payment is likely confirming, then slower ones. */
const FAST_MS = 5_000
const FAST_FOR_MS = 3 * 60_000
const SLOW_MS = 20_000
/** Bank transfers can confirm a little after the checkout session ends. */
const GRACE_MS = 10 * 60_000
const DEFAULT_WATCH_MS = 30 * 60_000
const MAX_WATCH_MS = 75 * 60_000

const watching = new Set<string>()

/**
 * Checks a deposit until it leaves "pending" (the backend asks the provider when
 * it's still open), then calls onSettled. Runs outside React, so it keeps going
 * after the modal that started it closes. Stops for good on sign-out.
 *
 * quiet: only a credit is announced (the user closed the checkout without
 * finishing, so a later expiry isn't news to them).
 */
export function watchDeposit(
  deposit: Deposit,
  onSettled: (d: Deposit) => void,
  { quiet = false }: { quiet?: boolean } = {}
) {
  if (watching.has(deposit.uuid)) return
  watching.add(deposit.uuid)

  const started = Date.now()
  const expiresAt = deposit.expires_at ? Date.parse(deposit.expires_at) : NaN
  const stopAt = Math.min(
    started + MAX_WATCH_MS,
    Number.isFinite(expiresAt)
      ? expiresAt + GRACE_MS
      : started + DEFAULT_WATCH_MS
  )

  const stop = () => watching.delete(deposit.uuid)

  const check = () => {
    if (Date.now() > stopAt) return stop()
    walletApi.deposit(deposit.uuid).then(
      (fresh) => {
        if (fresh.status === "pending") return next()
        stop()
        if (!quiet || fresh.status === "paid" || fresh.status === "underpaid")
          announceDeposit(fresh)
        onSettled(fresh)
      },
      (err) => {
        if (err instanceof ApiError && [401, 403, 404].includes(err.status))
          return stop()
        next()
      }
    )
  }
  const next = () => {
    window.setTimeout(
      check,
      Date.now() - started < FAST_FOR_MS ? FAST_MS : SLOW_MS
    )
  }

  next()
}
