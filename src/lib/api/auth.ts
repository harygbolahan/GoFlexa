import { api } from "@/lib/api/client"
import { visitorId, xClickId } from "@/lib/api/visits"

/** GET /auth/me — the signed-in user's own profile (backend UserResource). */
export interface User {
  uuid: string
  username: string
  full_name: string
  email: string
  email_verified: boolean
  phone: string | null
  /** The spend level, worked out from total_spent. */
  level: { key: string; name: string; discount_pct: string }
  /** USD paid for orders, less refunds. */
  total_spent: { amount: string; currency: string }
  /** Developer API access, granted by an approved request. */
  api_enabled: boolean
  status: string
  roles: { is_admin: boolean; is_assistant: boolean }
  two_factor_enabled: boolean
  referral_code: string
  can_change_username: boolean
  last_login_at: string | null
  created_at: string | null
}

export interface AuthToken {
  token: string
  token_type: "Bearer"
  expires_at: string | null
  user: User
}

export interface TwoFactorChallenge {
  requires_2fa: true
  ticket: string
  /** Seconds the ticket stays valid. */
  expires_in: number
}

export interface RegisterInput {
  full_name: string
  username: string
  email: string
  password: string
  password_confirmation: string
  phone?: string
  ref?: string
}

const DEVICE_NAME = "Web browser"

export const authApi = {
  login: (identifier: string, password: string) =>
    api<AuthToken | TwoFactorChallenge>("/auth/login", {
      method: "POST",
      body: { identifier, password, device_name: DEVICE_NAME },
      token: false,
    }),

  verifyTwoFactor: (ticket: string, code: string) =>
    api<AuthToken>("/auth/2fa/verify", {
      method: "POST",
      body: { ticket, code, device_name: DEVICE_NAME },
      token: false,
    }),

  register: (input: RegisterInput) =>
    api<AuthToken>("/auth/register", {
      method: "POST",
      // The browser's counting id, so a sign-up is credited to what brought it here,
      // and the X ad click (if any), so the server can report the sign-up to X.
      body: { ...input, device_name: DEVICE_NAME, visitor_id: visitorId(), twclid: xClickId() },
      token: false,
    }),

  me: (signal?: AbortSignal) => api<User>("/auth/me", { signal }),

  /** Revokes the given token (the stored one is usually cleared first). */
  logout: (token: string) => api<{ logged_out: true }>("/auth/logout", { method: "POST", token }),

  sendEmailCode: () => api<{ sent: true }>("/auth/email/send-code", { method: "POST" }),

  verifyEmail: (code: string) => api<User>("/auth/email/verify", { method: "POST", body: { code } }),

  /** Always succeeds with the same message, whether or not the account exists. */
  forgotPassword: (email: string) =>
    api<{ message: string }>("/auth/password/forgot", {
      method: "POST",
      body: { email },
      token: false,
    }),

  resetPassword: (email: string, code: string, password: string, password_confirmation: string) =>
    api<{ password_reset: true }>("/auth/password/reset", {
      method: "POST",
      body: { email, code, password, password_confirmation },
      token: false,
    }),

  /** Signs out every other device. */
  changePassword: (current_password: string, password: string, password_confirmation: string) =>
    api<{ password_changed: true }>("/auth/password", {
      method: "POST",
      body: { current_password, password, password_confirmation },
    }),

  /** Only the fields sent change. `phone: null` clears it (when allowed). */
  updateProfile: (changes: ProfileChanges) =>
    api<User>("/auth/me", { method: "PATCH", body: changes }),

  /** Revokes every token of this account, this device included. */
  logoutAll: () => api<{ logged_out: true }>("/auth/logout", { method: "POST", query: { all: 1 } }),

  /** Soft-deletes the account. 409 WALLET_NOT_EMPTY while the wallet holds money. */
  deleteAccount: (password: string) =>
    api<{ deleted: true }>("/auth/me", { method: "DELETE", body: { password } }),

  /** Step 1: a new secret (not active until confirmed). */
  setupTwoFactor: (password: string) =>
    api<TwoFactorSetup>("/auth/2fa/setup", { method: "POST", body: { password } }),

  /** Step 2: turns 2FA on; the recovery codes are shown once. */
  confirmTwoFactor: (code: string) =>
    api<{ enabled: true; recovery_codes: string[] }>("/auth/2fa/confirm", {
      method: "POST",
      body: { code },
    }),

  /** `code` is an authenticator code or a recovery code. */
  disableTwoFactor: (password: string, code: string) =>
    api<{ enabled: false }>("/auth/2fa/disable", { method: "POST", body: { password, code } }),

  regenerateRecoveryCodes: (password: string) =>
    api<{ recovery_codes: string[] }>("/auth/2fa/recovery-codes", {
      method: "POST",
      body: { password },
    }),
}

export interface ProfileChanges {
  full_name?: string
  username?: string
  phone?: string | null
}

export interface TwoFactorSetup {
  secret: string
  otpauth_url: string
}

export const isTwoFactorChallenge = (
  r: AuthToken | TwoFactorChallenge
): r is TwoFactorChallenge => "requires_2fa" in r && r.requires_2fa === true
