export type CategoryKey =
  | "social"
  | "vpn"
  | "numbers"
  | "subscription"
  | "gaming"
  | "giftcards"
  | "others"

/** Rough keyword categoriser used by the marketplace chips / filter drawer. */
export function categoryOf(title: string): CategoryKey {
  const t = title.toLowerCase()
  if (/vpn|proxy|proxies|nord|pia\b|express|cyberghost|ipvanish|proton|hma|911/.test(t)) return "vpn"
  if (/number|sms|whatsapp|\+1|otp/.test(t)) return "numbers"
  if (/netflix|prime|chatgpt|spotify|youtube|disney|hulu|subscription/.test(t)) return "subscription"
  if (/instagram|facebook|tiktok|twitter|snapchat|telegram|linkedin|social/.test(t)) return "social"
  if (/game|steam|fortnite|psn|xbox|roblox/.test(t)) return "gaming"
  if (/gift|card|voucher/.test(t)) return "giftcards"
  return "others"
}
