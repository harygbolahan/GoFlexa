import { toast } from "react-toastify"
import type { Deposit } from "@/lib/api/wallet"
import { depositsChanged, watchDeposit } from "@/lib/depositWatch"

/**
 * Bachs overlay checkout: the Bachs payment page opens in a popup over our own
 * page instead of a redirect (https://docs.bachs.io/guides/checkout/overlay-checkout).
 * It is the same checkout session the backend already creates, so nothing about
 * crediting changes: the wallet is only ever credited from the backend's checks.
 * If the Bachs script can't load or won't open, we fall back to the redirect.
 */

const SCRIPT_URL = "https://checkout.bachs.io/bachs.js"
const LOAD_TIMEOUT_MS = 10_000

interface BachsEvent {
  type: string
  data?: Record<string, unknown>
}

interface BachsSdk {
  Initialize(options: {
    baseUrl?: string
    onEvent?: (event: BachsEvent) => void
  }): BachsSdk
  Checkout: {
    open(options: {
      checkoutUrl: string
      onEvent?: (event: BachsEvent) => void
      options?: { showCloseButton?: boolean; autoCloseOnComplete?: boolean }
    }): Promise<unknown>
    close(): void
    isOpen(): boolean
  }
}

declare global {
  interface Window {
    Bachs?: BachsSdk
  }
}

let loading: Promise<BachsSdk> | null = null

function loadBachs(): Promise<BachsSdk> {
  if (window.Bachs) return Promise.resolve(window.Bachs)
  loading ??= new Promise<BachsSdk>((resolve, reject) => {
    const script = document.createElement("script")
    const fail = (message: string) => {
      window.clearTimeout(timer)
      script.remove()
      loading = null
      reject(new Error(message))
    }
    const timer = window.setTimeout(
      () => fail("Bachs checkout took too long to load"),
      LOAD_TIMEOUT_MS
    )
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => {
      window.clearTimeout(timer)
      if (window.Bachs) resolve(window.Bachs)
      else fail("Bachs checkout didn't start")
    }
    script.onerror = () => fail("Bachs checkout couldn't load")
    document.head.appendChild(script)
  })
  return loading
}

/** Starts loading the script early (e.g. when the deposit form opens) so the popup is quick. */
export function preloadBachs() {
  loadBachs().catch(() => {
    /* the payment falls back to the redirect */
  })
}

/** Only Bachs-hosted checkout pages may go in the popup; anything else is redirected to. */
function bachsOrigin(url: string): string | null {
  try {
    const { protocol, hostname, origin } = new URL(url)
    return protocol === "https:" &&
      (hostname === "bachs.io" || hostname.endsWith(".bachs.io"))
      ? origin
      : null
  } catch {
    return null
  }
}

type Outcome = "completed" | "expired" | "closed"

/**
 * Opens the popup and returns once it's showing; `closed` settles when it
 * closes, with how the checkout ended.
 */
async function openOverlay(
  checkoutUrl: string,
  origin: string
): Promise<{ closed: Promise<Outcome> }> {
  const bachs = await loadBachs()
  // The SDK only opens links on its base URL; a sandbox link has its own origin.
  bachs.Initialize({ baseUrl: origin })

  let outcome: Outcome = "closed"
  let finish: (o: Outcome) => void = () => {}
  const closed = new Promise<Outcome>((resolve) => {
    finish = resolve
  })

  await bachs.Checkout.open({
    checkoutUrl,
    options: { showCloseButton: true, autoCloseOnComplete: true },
    onEvent: ({ type }) => {
      if (type === "checkout.completed") outcome = "completed"
      else if (type === "checkout.expired" && outcome !== "completed")
        outcome = "expired"
      else if (type === "checkout.closed") finish(outcome)
    },
  })
  return { closed }
}

function redirect(url: string) {
  toast.info("Taking you to the secure payment page…")
  window.location.assign(url)
}

/**
 * Pays an open Bachs deposit in the popup and keeps watching it until it's
 * credited. onOpened runs once the popup is showing (close whatever form
 * started it); onSettled once the deposit leaves "pending" (refresh the wallet
 * there). Resolves when the popup closes, or when the redirect starts.
 */
export async function payWithBachs(
  deposit: Deposit,
  onSettled: (d: Deposit) => void,
  onOpened?: () => void
): Promise<void> {
  const url = deposit.checkout_url
  if (!url)
    throw new Error("The payment page isn't available. Please try again.")

  const origin = bachsOrigin(url)
  if (!origin) return redirect(url)

  let overlay: { closed: Promise<Outcome> }
  try {
    overlay = await openOverlay(url, origin)
  } catch {
    return redirect(url)
  }

  onOpened?.()
  const outcome = await overlay.closed
  depositsChanged()
  if (outcome === "completed") {
    toast.info(
      "Payment received. Your wallet will update as soon as it's confirmed."
    )
    watchDeposit(deposit, onSettled)
  } else if (outcome === "expired") {
    toast.error("This payment session expired. Please start a new deposit.")
  } else {
    // A bank transfer may already be on its way when the popup is closed.
    toast.info(
      "Checkout closed. If you've already paid, your wallet will update once it's confirmed."
    )
    watchDeposit(deposit, onSettled, { quiet: true })
  }
}
