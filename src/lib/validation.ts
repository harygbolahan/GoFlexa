export const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())

/** Mirrors the backend's username rule (lowercased before checking). */
export const USERNAME_PATTERN = /^[a-z0-9_]{3,30}$/

export const normalizeUsername = (value: string) => value.toLowerCase().replace(/\s+/g, "")

/** Mirrors the backend PasswordPolicy: 8–128 characters. */
export const passwordRules = (password: string) => [
  { label: "At least 8 characters", ok: password.length >= 8 },
  { label: "No more than 128 characters", ok: password.length <= 128 },
]

export const isStrongPassword = (password: string) =>
  passwordRules(password).every((r) => r.ok)
