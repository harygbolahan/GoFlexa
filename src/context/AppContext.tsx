import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { useAuth } from "@/context/AuthContext"
import { toNumber, walletApi, type Wallet } from "@/lib/api/wallet"

export interface CartItem {
  id: string
  title: string
  price: number
  quantity: number
  image?: string
  seller?: string
  platform?: string
  available?: number
}

export interface Notification {
  id: string
  title: string
  body: string
  createdAt: string
  read: boolean
}

export type OrderStatus = "completed" | "pending" | "cancelled" | "refunded"

export interface Order {
  id: string
  title: string
  image?: string
  seller: string
  quantity: number
  amount: number
  status: OrderStatus
  createdAt: string
  /** Delivered credentials / instructions, shown once the order is completed. */
  delivery?: string
}

interface AppContextType {
  /** The signed-in user (backend fields) plus the live wallet balance (0 until loaded). */
  user: {
    uuid: string
    username: string
    full_name: string
    email: string
    referral_code: string
    balance: number
  }
  cart: CartItem[]
  cartCount: number
  addToCart: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void
  removeFromCart: (id: string) => void
  updateQuantity: (id: string, qty: number) => void
  clearCart: () => void
  notifications: Notification[]
  markAllRead: () => void
  orders: Order[]
  placeOrder: (items: CartItem[]) => { ok: boolean; error?: string }
  /** GET /wallet, or null before it loads. */
  wallet: Wallet | null
  refreshWallet: () => Promise<void>
  /**
   * Mock purchase pages (not wired to the API yet): true when the real
   * balance covers `amount`. It moves no money; each page's real purchase
   * endpoint will take over.
   */
  spend: (amount: number) => boolean
  /** Mock pages call this on a cancelled mock order; no money moved, so it does nothing. */
  refund: (amount: number) => void
  favourites: string[]
  toggleFavourite: (id: string) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

// eslint-disable-next-line react-refresh/only-export-components
export function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage unavailable */
    }
  }, [key, value])
  return [value, setValue] as const
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user: authUser } = useAuth()
  const uid = authUser?.uuid ?? "guest"

  const [cart, setCart] = usePersisted<CartItem[]>(`acct.cart.${uid}`, [])
  const [orders, setOrders] = usePersisted<Order[]>(`acct.orders.${uid}`, [])
  const [favourites, setFavourites] = usePersisted<string[]>(
    `acct.fav.${uid}`,
    []
  )
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const balance = toNumber(wallet?.balance)

  const refreshWallet = useCallback(async () => {
    try {
      setWallet(await walletApi.wallet())
    } catch {
      /* keep the last known balance; the wallet page shows its own errors */
    }
  }, [])

  // Load for the signed-in user, and refresh whenever the tab regains focus
  // (e.g. coming back from a payment provider's checkout).
  const userId = authUser?.uuid
  useEffect(() => {
    if (!userId) return
    let live = true
    walletApi.wallet().then(
      (w) => live && setWallet(w),
      () => {}
    )
    const onFocus = () => document.visibilityState === "visible" && void refreshWallet()
    window.addEventListener("focus", onFocus)
    document.addEventListener("visibilitychange", onFocus)
    return () => {
      live = false
      setWallet(null)
      window.removeEventListener("focus", onFocus)
      document.removeEventListener("visibilitychange", onFocus)
    }
  }, [userId, refreshWallet])

  const [notifications, setNotifications] = usePersisted<Notification[]>(
    `acct.notifs.${uid}`,
    []
  )

  const addToCart = useCallback<AppContextType["addToCart"]>(
    (item) => {
      setCart((prev) => {
        const qty = item.quantity ?? 1
        const existing = prev.find((i) => i.id === item.id)
        if (existing) {
          const max = item.available ?? existing.available ?? Infinity
          return prev.map((i) =>
            i.id === item.id
              ? { ...i, quantity: Math.min(i.quantity + qty, max) }
              : i
          )
        }
        return [...prev, { ...item, quantity: qty }]
      })
    },
    [setCart]
  )

  const removeFromCart = useCallback(
    (id: string) => setCart((prev) => prev.filter((i) => i.id !== id)),
    [setCart]
  )

  const updateQuantity = useCallback(
    (id: string, qty: number) =>
      setCart((prev) =>
        qty <= 0
          ? prev.filter((i) => i.id !== id)
          : prev.map((i) =>
              i.id === id
                ? { ...i, quantity: Math.min(qty, i.available ?? qty) }
                : i
            )
      ),
    [setCart]
  )

  const clearCart = useCallback(() => setCart([]), [setCart])

  const markAllRead = useCallback(
    () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))),
    [setNotifications]
  )

  const spend = useCallback((amount: number) => amount <= balance, [balance])

  const refund = useCallback((amount: number) => void amount, [])

  // Mock checkout: records the order locally without moving money.
  const placeOrder = useCallback<AppContextType["placeOrder"]>(
    (items) => {
      const total = items.reduce((s, i) => s + i.price * i.quantity, 0)
      if (items.length === 0) return { ok: false, error: "Your cart is empty" }
      if (total > balance) {
        return { ok: false, error: "Insufficient balance. Please fund your wallet." }
      }
      const now = new Date().toISOString()
      setOrders((prev) => [
        ...items.map<Order>((i) => ({
          id: crypto.randomUUID(),
          title: i.title,
          image: i.image,
          seller: i.seller ?? "Seller",
          quantity: i.quantity,
          amount: Math.round(i.price * i.quantity * 100) / 100,
          status: "completed",
          createdAt: now,
          delivery: "Login details have been sent to your email.",
        })),
        ...prev,
      ])
      setCart((prev) => prev.filter((c) => !items.some((i) => i.id === c.id)))
      return { ok: true }
    },
    [balance, setOrders, setCart]
  )

  const toggleFavourite = useCallback(
    (id: string) =>
      setFavourites((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      ),
    [setFavourites]
  )

  const value = useMemo<AppContextType>(
    () => ({
      user: {
        uuid: authUser?.uuid ?? "",
        username: authUser?.username ?? "",
        full_name: authUser?.full_name ?? "",
        email: authUser?.email ?? "",
        referral_code: authUser?.referral_code ?? "",
        balance,
      },
      cart,
      cartCount: cart.reduce((n, i) => n + i.quantity, 0),
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      notifications,
      markAllRead,
      orders,
      placeOrder,
      wallet,
      refreshWallet,
      spend,
      refund,
      favourites,
      toggleFavourite,
    }),
    [
      authUser,
      balance,
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      notifications,
      markAllRead,
      orders,
      placeOrder,
      wallet,
      refreshWallet,
      spend,
      refund,
      favourites,
      toggleFavourite,
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within an AppProvider")
  return ctx
}
