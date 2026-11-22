import { useAuth } from "@/context/AuthContext"
import { usePersisted } from "@/context/AppContext"

/** localStorage-backed state scoped to the signed-in user. */
export function useUserState<T>(key: string, initial: T) {
  const { user } = useAuth()
  return usePersisted<T>(`acct.${key}.${user?.uuid ?? "guest"}`, initial)
}
