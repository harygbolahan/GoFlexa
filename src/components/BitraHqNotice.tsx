import { useState } from "react"
import { Link } from "react-router-dom"
import { Dialog } from "radix-ui"
import { X } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { useBrand } from "@/lib/api/config"

/** Set once the popup is closed, so it opens by itself only once per visit. */
const SEEN_KEY = "goflexa.bitrahq-notice"

function wasSeen(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1"
  } catch {
    return false
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1")
  } catch {
    // Storage blocked: the popup just shows again next time.
  }
}

const STEPS = [
  {
    title: "Enter your BitraHQ email",
    text: "Use the email you registered with. Your username may have changed slightly in the move, so email is the safest.",
  },
  {
    title: "Use your BitraHQ password",
    text: "It's the same password as before.",
  },
  {
    title: "Check your wallet",
    text: "Your balance now shows in US dollars. Your older records are under the Earlier tab in Wallet and Orders.",
  },
]

const PRIMARY =
  "flex h-12 w-full items-center justify-center rounded-full bg-PortlandOrange px-6 text-sm font-semibold text-white transition hover:bg-PortlandOrange/90"

/**
 * Tells BitraHQ customers to sign in with their old details, with a short
 * guide. Opens by itself for signed-out visitors on the landing and sign-in
 * pages; the sign-in page also keeps a link that opens it again.
 */
export function BitraHqNotice({ onSignInPage = false }: { onSignInPage?: boolean }) {
  const { status } = useAuth()
  const brand = useBrand()
  const [open, setOpen] = useState(() => !wasSeen())

  const change = (next: boolean) => {
    if (!next) markSeen()
    setOpen(next)
  }

  const support = brand.whatsapp ?? brand.telegram ?? (brand.email ? `mailto:${brand.email}` : null)

  return (
    <Dialog.Root open={open && status === "guest"} onOpenChange={change}>
      {onSignInPage && (
        <Dialog.Trigger className="mx-auto mb-4 block text-sm font-medium text-PortlandOrange underline-offset-4 hover:underline">
          Coming from BitraHQ? How to sign in
        </Dialog.Trigger>
      )}
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[1100] bg-black/60 data-[state=closed]:animate-overlay-hide data-[state=open]:animate-overlay-show motion-reduce:animate-none" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-[1100] max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[24px] border border-black/5 bg-background p-6 font-satoshi text-foreground shadow-2xl focus:outline-none data-[state=closed]:animate-overlay-hide data-[state=open]:animate-pop-in motion-reduce:animate-none sm:p-7 dark:border-white/10">
          <Dialog.Close
            aria-label="Close"
            className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full bg-black/5 transition hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20"
          >
            <X className="size-4" />
          </Dialog.Close>

          <Dialog.Title className="pr-10 font-clash text-2xl leading-tight font-semibold">
            Coming from BitraHQ?
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
            No need to sign up again. Sign in to {brand.name} with your BitraHQ details.
          </Dialog.Description>

          <ol className="mt-5 space-y-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-PortlandOrange/10 text-xs font-bold text-PortlandOrange"
                >
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm leading-7 font-semibold">{step.title}</p>
                  <p className="text-sm leading-6 text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-6">
            {onSignInPage ? (
              <Dialog.Close className={PRIMARY}>Got it, sign me in</Dialog.Close>
            ) : (
              <Link to="/auth/sign-in" onClick={() => change(false)} className={PRIMARY}>
                Sign in with BitraHQ details
              </Link>
            )}
          </div>

          <p className="mt-4 text-center text-sm leading-6 text-muted-foreground">
            Forgot your password?{" "}
            <Link
              to="/auth/forgot-password"
              onClick={() => change(false)}
              className="font-medium text-PortlandOrange hover:underline"
            >
              Reset it with your email
            </Link>
          </p>
          {support && (
            <p className="text-center text-sm leading-6 text-muted-foreground">
              Still stuck?{" "}
              <a
                href={support}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-PortlandOrange hover:underline"
              >
                Contact support
              </a>
            </p>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
