/**
 * Mock authentication backend.
 *
 * Everything lives in localStorage — there is no network call anywhere in this
 * file. Latency is simulated so loading states / disabled buttons are visible.
 */

export interface MockUser {
  id: string
  name: string
  email: string
  phoneNumber?: string
  password?: string
  verified: boolean
  createdAt: string
}

export const DEMO_OTP = "123456"

const USERS_KEY = "acct.mock.users"
const SESSION_KEY = "acct.mock.session"

/** Accounts that accept any valid password (>= 8 chars). */
const SEEDED: MockUser[] = [
  {
    id: "93f0757b-0970-47c1-b07f-d4fec8998f65",
    name: "Mubarak Oyekanmi",
    email: "harygbolahan@gmail.com",
    verified: true,
    createdAt: "2026-10-14T08:22:27.064Z",
  },
  {
    id: "demo-user",
    name: "Demo User",
    email: "demo@goflexa.co",
    verified: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
]

const wait = (ms = 700) => new Promise((r) => setTimeout(r, ms))

function readUsers(): MockUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? (JSON.parse(raw) as MockUser[]) : []
  } catch {
    return []
  }
}

function writeUsers(users: MockUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function findUser(email: string): MockUser | undefined {
  const e = email.trim().toLowerCase()
  return (
    readUsers().find((u) => u.email.toLowerCase() === e) ??
    SEEDED.find((u) => u.email.toLowerCase() === e)
  )
}

export function getSessionEmail(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

export function getSessionUser(): MockUser | null {
  const email = getSessionEmail()
  return email ? (findUser(email) ?? null) : null
}

export const mockAuthApi = {
  async signIn(email: string, password: string): Promise<MockUser> {
    await wait()
    const user = findUser(email)
    if (!user) throw new Error("Invalid email or password")
    const isSeeded = SEEDED.some((u) => u.email === user.email)
    if (!isSeeded && user.password !== password) {
      throw new Error("Invalid email or password")
    }
    if (!user.verified) {
      throw new Error("Please verify your email address to continue")
    }
    localStorage.setItem(SESSION_KEY, user.email)
    return user
  },

  async signUp(data: {
    name: string
    email: string
    phoneNumber: string
    password: string
  }): Promise<void> {
    await wait()
    const existing = findUser(data.email)
    if (existing && existing.verified) {
      throw new Error("An account with this email already exists")
    }
    const users = readUsers().filter(
      (u) => u.email.toLowerCase() !== data.email.toLowerCase()
    )
    users.push({
      id: crypto.randomUUID(),
      name: data.name.trim(),
      email: data.email.trim(),
      phoneNumber: data.phoneNumber,
      password: data.password,
      verified: false,
      createdAt: new Date().toISOString(),
    })
    writeUsers(users)
  },

  async verifySignup(email: string, code: string): Promise<MockUser> {
    await wait()
    if (code !== DEMO_OTP) throw new Error("Invalid or expired verification code")
    const users = readUsers()
    const idx = users.findIndex(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    )
    if (idx === -1) throw new Error("Account not found")
    users[idx] = { ...users[idx], verified: true }
    writeUsers(users)
    localStorage.setItem(SESSION_KEY, users[idx].email)
    return users[idx]
  },

  async resendOtp(): Promise<void> {
    await wait(500)
  },

  async sendForgotEmail(email: string): Promise<void> {
    await wait()
    if (!findUser(email)) throw new Error("No account found with this email address")
  },

  async verifyForgotOtp(_email: string, code: string): Promise<void> {
    await wait()
    if (code !== DEMO_OTP) throw new Error("Invalid or expired verification code")
  },

  async resetPassword(email: string, password: string): Promise<void> {
    await wait()
    const users = readUsers()
    const idx = users.findIndex(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    )
    if (idx !== -1) {
      users[idx] = { ...users[idx], password }
      writeUsers(users)
    }
  },

  async changePassword(email: string, current: string, next: string): Promise<void> {
    await wait()
    const users = readUsers()
    const idx = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase())
    if (idx !== -1) {
      if (users[idx].password !== current) throw new Error("Current password is incorrect")
      users[idx] = { ...users[idx], password: next }
      writeUsers(users)
      return
    }
    // Seeded demo accounts accept any password, so any non-empty current password is fine.
    if (!current) throw new Error("Current password is incorrect")
  },

  signOut() {
    localStorage.removeItem(SESSION_KEY)
  },
}
