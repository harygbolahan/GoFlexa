import type { User } from "@/lib/api/auth"
import { emailVerificationRequired, loadPublicConfig } from "@/lib/api/config"

/** Where a page came from before being sent to sign in (set by <Protected>). */
export type FromState = { from?: string } | null

export const VERIFY_EMAIL_PATH = "/auth/enter-otp"

/**
 * Where to go once signed in: the email check first when the admin requires
 * verification and this user hasn't done it, otherwise back to `from`.
 */
export async function pathAfterSignIn(user: User, from = "/home"): Promise<string> {
  if (user.email_verified) return from
  const config = await loadPublicConfig().catch(() => null)
  return emailVerificationRequired(config) ? VERIFY_EMAIL_PATH : from
}
