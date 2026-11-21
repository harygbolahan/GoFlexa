import { sellers, type Product } from "@/mock/marketplace"

/** Buyer service charge (matches the original app's `accountSellBuyerServiceCharge`). */
export const BUYER_FEE_PERCENT = 10

/** Demo coupon, announced in the original app's promotional banner. */
export const COUPONS: Record<string, number> = { INDEPENDENCE10: 10 }

export const money = (n: number) => `$${n.toFixed(2)}`
export const moneySpaced = (n: number) => `$ ${n.toFixed(2)}`

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

export function sellerStats(name: string) {
  const s = sellers.find((x) => x.name.trim() === name.trim())
  const seed = hash(name)
  return {
    id: s?.id ?? `seller-${seed}`,
    image: s?.image ?? "/assets/demo-user.png",
    sales: s ? `${s.sales}+` : `${(seed % 40) / 10 + 0.5}k+`,
    successRate: "100.0%",
  }
}

const DESCRIPTIONS: [RegExp, string][] = [
  [/whatsapp/i, "USA 🇺🇸 WhatsApp number for verification , it a one time verification number, Code will be available after purchase"],
  [/pia/i, "1 year pia vpn works with either iOS/android/laptops devices, just 1 device."],
  [/netflix/i, "Premium Netflix account. Login details are delivered to your orders page after payment."],
  [/prime/i, "Premium Amazon Prime Video account. Login details are delivered to your orders page after payment."],
  [/chatgpt/i, "ChatGPT Plus premium account. Login details are delivered to your orders page after payment."],
  [/proxy|proxies/i, "Dedicated proxy. Connection details are delivered to your orders page after payment."],
]

export function describe(p: Product) {
  return (
    DESCRIPTIONS.find(([re]) => re.test(p.title))?.[1] ??
    `${p.title.trim()} — delivered by ${p.seller.trim()}. Details will be available in your orders after purchase.`
  )
}

export function priceWithFee(subtotal: number, discountPercent = 0) {
  const discounted = subtotal * (1 - discountPercent / 100)
  return Math.round(discounted * (1 + BUYER_FEE_PERCENT / 100) * 100) / 100
}

const ordinal = (n: number) => {
  const v = n % 100
  if (v >= 11 && v <= 13) return `${n}th`
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`
}

/** "Wednesday, October 14th, 9:24 AM" */
export function longDate(iso: string) {
  const d = new Date(iso)
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
  return `${d.toLocaleDateString("en-US", { weekday: "long", month: "long" })} ${ordinal(d.getDate())}, ${time}`
}

/** "Oct 14, 2026, 9:24 AM" */
export function shortDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
}
