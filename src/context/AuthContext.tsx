import React, { createContext, useCallback, useContext, useState } from "react"
import {
  getSessionUser,
  mockAuthApi,
  type MockUser,
} from "@/lib/mockAuth"

interface AuthContextType {
  user: MockUser | null
  signIn: (email: string, password: string) => Promise<void>
  completeSignup: (email: string, code: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<MockUser | null>(() => getSessionUser())

  const signIn = useCallback(async (email: string, password: string) => {
    setUser(await mockAuthApi.signIn(email, password))
  }, [])

  const completeSignup = useCallback(async (email: string, code: string) => {
    setUser(await mockAuthApi.verifySignup(email, code))
  }, [])

  const signOut = useCallback(() => {
    mockAuthApi.signOut()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, signIn, completeSignup, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
