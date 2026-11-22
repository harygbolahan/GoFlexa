import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { ApiError, setUnauthenticatedHandler, tokenStore } from "@/lib/api/client"
import {
  authApi,
  isTwoFactorChallenge,
  type AuthToken,
  type RegisterInput,
  type TwoFactorChallenge,
  type User,
} from "@/lib/api/auth"

/**
 * - loading: a stored token is being checked with GET /auth/me
 * - offline: there is a token but the server couldn't be reached
 */
export type AuthStatus = "loading" | "authenticated" | "guest" | "offline"

export type SignInResult = { user: User } | { challenge: TwoFactorChallenge }

interface AuthContextType {
  user: User | null
  status: AuthStatus
  signIn: (identifier: string, password: string) => Promise<SignInResult>
  completeTwoFactor: (ticket: string, code: string) => Promise<User>
  register: (input: RegisterInput) => Promise<User>
  verifyEmail: (code: string) => Promise<User>
  /** Re-reads the profile; also retries after an "offline" boot. */
  refreshUser: () => Promise<void>
  /** Replaces the cached profile with one the API just returned. */
  updateUser: (user: User) => void
  /**
   * Ends the session here. `revoked` skips the logout call, for when the
   * server already revoked the token (sign out everywhere, account deleted).
   */
  signOut: (options?: { revoked?: boolean }) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>(() =>
    tokenStore.get() ? "loading" : "guest"
  )

  const clearSession = useCallback(() => {
    tokenStore.clear()
    setUser(null)
    setStatus("guest")
  }, [])

  const onUserLoaded = useCallback((me: User) => {
    setUser(me)
    setStatus("authenticated")
  }, [])

  const onUserFailed = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) clearSession()
      else setStatus("offline")
    },
    [clearSession]
  )

  // Restore the session from a stored token.
  useEffect(() => {
    if (!tokenStore.get()) return
    const controller = new AbortController()
    authApi.me(controller.signal).then(onUserLoaded, (err) => {
      if (!controller.signal.aborted) onUserFailed(err)
    })
    return () => controller.abort()
  }, [onUserLoaded, onUserFailed])

  // Any signed-in request that comes back 401 ends the session.
  useEffect(() => {
    setUnauthenticatedHandler(clearSession)
    return () => setUnauthenticatedHandler(null)
  }, [clearSession])

  const applyToken = useCallback((t: AuthToken) => {
    tokenStore.set(t.token)
    setUser(t.user)
    setStatus("authenticated")
    return t.user
  }, [])

  const signIn = useCallback(
    async (identifier: string, password: string): Promise<SignInResult> => {
      const result = await authApi.login(identifier, password)
      if (isTwoFactorChallenge(result)) return { challenge: result }
      return { user: applyToken(result) }
    },
    [applyToken]
  )

  const completeTwoFactor = useCallback(
    async (ticket: string, code: string) => applyToken(await authApi.verifyTwoFactor(ticket, code)),
    [applyToken]
  )

  const register = useCallback(
    async (input: RegisterInput) => applyToken(await authApi.register(input)),
    [applyToken]
  )

  const verifyEmail = useCallback(async (code: string) => {
    const me = await authApi.verifyEmail(code)
    setUser(me)
    return me
  }, [])

  const refreshUser = useCallback(async () => {
    if (!tokenStore.get()) return clearSession()
    setStatus((s) => (s === "offline" ? "loading" : s))
    await authApi.me().then(onUserLoaded, onUserFailed)
  }, [clearSession, onUserLoaded, onUserFailed])

  const signOut = useCallback(
    (options?: { revoked?: boolean }) => {
      const token = tokenStore.get()
      clearSession()
      // Revoke server-side in the background; the local session is already gone.
      if (token && !options?.revoked) authApi.logout(token).catch(() => {})
    },
    [clearSession]
  )

  const updateUser = useCallback((next: User) => setUser(next), [])

  const value = useMemo(
    () => ({
      user,
      status,
      signIn,
      completeTwoFactor,
      register,
      verifyEmail,
      refreshUser,
      updateUser,
      signOut,
    }),
    [user, status, signIn, completeTwoFactor, register, verifyEmail, refreshUser, updateUser, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
