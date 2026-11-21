export const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())

export const passwordRules = (password: string) => [
  { label: "8 character minimum", ok: password.length >= 8 },
  { label: "a lowercase letter", ok: /[a-z]/.test(password) },
  { label: "a number", ok: /\d/.test(password) },
  { label: "an uppercase letter", ok: /[A-Z]/.test(password) },
]

export const isStrongPassword = (password: string) =>
  passwordRules(password).every((r) => r.ok)
