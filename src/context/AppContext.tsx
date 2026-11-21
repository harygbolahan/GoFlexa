import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { useAuth } from "@/context/AuthContext"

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

export interface WalletTx {
  id: string
  txid: string
  amount: number
  status: "pending" | "completed" | "failed"
  method: string
  createdAt: string
}

interface AppContextType {
  user: { id: string; name: string; email: string; balance: number }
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
  deposits: WalletTx[]
  withdrawals: WalletTx[]
  /** Deducts `amount` from the wallet. Returns false (and toasts nothing) if funds are insufficient. */
  spend: (amount: number) => boolean
  refund: (amount: number) => void
  deposit: (amount: number, method?: string) => WalletTx
  favourites: string[]
  toggleFavourite: (id: string) => void
}

// Seed so the demo account matches the original wallet screen on first load.
const SEEDED_USER_ID = "93f0757b-0970-47c1-b07f-d4fec8998f65"
const SEEDED_DEPOSIT: WalletTx = {
  id: "seed-deposit",
  txid: "f08ded47-33c4-4b05-8307-0462711d151a",
  amount: 10,
  status: "pending",
  method: "From bank",
  createdAt: "2026-10-14T09:24:00",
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
  const uid = authUser?.id ?? "guest"

  const [cart, setCart] = usePersisted<CartItem[]>(`acct.cart.${uid}`, [])
  const [balance, setBalance] = usePersisted<number>(`acct.balance.${uid}`, 0)
  const [orders, setOrders] = usePersisted<Order[]>(`acct.orders.${uid}`, [])
  const [favourites, setFavourites] = usePersisted<string[]>(
    `acct.fav.${uid}`,
    []
  )
  const [deposits, setDeposits] = usePersisted<WalletTx[]>(
    `acct.deposits.${uid}`,
    uid === SEEDED_USER_ID ? [SEEDED_DEPOSIT] : []
  )
  const [withdrawals] = usePersisted<WalletTx[]>(`acct.withdrawals.${uid}`, [])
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

  const deposit = useCallback(
    (amount: number, method = "From bank") => {
      const tx: WalletTx = {
        id: crypto.randomUUID(),
        txid: crypto.randomUUID(),
        amount,
        status: "completed",
        method,
        createdAt: new Date().toISOString(),
      }
      setDeposits((prev) => [tx, ...prev])
      setBalance((b) => Math.round((b + amount) * 100) / 100)
      setNotifications((prev) => [
        {
          id: crypto.randomUUID(),
          title: "Deposit successful",
          body: `Your wallet has been credited with $${amount.toFixed(2)}.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev,
      ])
      return tx
    },
    [setBalance, setDeposits, setNotifications]
  )

  const spend = useCallback(
    (amount: number) => {
      if (amount > balance) return false
      setBalance((b) => Math.round((b - amount) * 100) / 100)
      return true
    },
    [balance, setBalance]
  )

  const refund = useCallback(
    (amount: number) => setBalance((b) => Math.round((b + amount) * 100) / 100),
    [setBalance]
  )

  const placeOrder = useCallback<AppContextType["placeOrder"]>(
    (items) => {
      const total = items.reduce((s, i) => s + i.price * i.quantity, 0)
      if (items.length === 0) return { ok: false, error: "Your cart is empty" }
      if (total > balance) {
        return { ok: false, error: "Insufficient balance. Please fund your wallet." }
      }
      setBalance((b) => Math.round((b - total) * 100) / 100)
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
    [balance, setBalance, setOrders, setCart]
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
        id: authUser?.id ?? "",
        name: authUser?.name ?? "",
        email: authUser?.email ?? "",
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
      deposits,
      withdrawals,
      spend,
      refund,
      deposit,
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
      deposits,
      withdrawals,
      spend,
      refund,
      deposit,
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
