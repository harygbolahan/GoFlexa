import { Crown, Gamepad2, Gift, Heart, Mail, Network, Shield, ShoppingBag, Smartphone, Sparkles, Tv } from "lucide-react"
import {
  siAirbnb,
  siAliexpress,
  siBadoo,
  siBookingdotcom,
  siDoordash,
  siEbay,
  siEpicgames,
  siEtsy,
  siFortnite,
  siGithub,
  siGmx,
  siIcloud,
  siIndeed,
  siMaildotru,
  siMastercard,
  siOdnoklassniki,
  siOkcupid,
  siPaypal,
  siPlaystation,
  siProtonmail,
  siRoblox,
  siShopify,
  siSteam,
  siTinder,
  siTrustpilot,
  siUber,
  siYelp,
  siZoho,
} from "simple-icons"
import { I_02fc921, I_8a191ae, I_e8a6170, I_f36f16c } from "@/components/icons/gen"
import type { BoostCategory } from "@/lib/api/boosting"

type Tile =
  | { img: string }
  /** A brand's own logo (from simple-icons): its SVG path and colour. */
  | { brand: { path: string; hex: string } }
  | { icon: React.ComponentType<{ className?: string }>; cls: string }
  | { letter: string }

export interface Platform {
  name: string
  tile: Tile
  /** Lower-case words that put a category under this platform. */
  match: string[]
}

/**
 * Platforms shown as the wizard's first step. The backend has no platforms,
 * only the panels' category names ("Instagram Followers [Real]"), so a
 * category goes under the first platform one of whose words it contains.
 */
export const PLATFORMS: Platform[] = [
  { name: "Instagram", tile: { img: "instagram.png" }, match: ["instagram", " insta ", " ig "] },
  { name: "TikTok", tile: { img: "tiktok.png" }, match: ["tiktok", "tik tok"] },
  { name: "YouTube", tile: { img: "youtube.png" }, match: ["youtube", " yt "] },
  { name: "Facebook", tile: { img: "facebook.png" }, match: ["facebook", " fb "] },
  { name: "X (Twitter)", tile: { icon: I_02fc921, cls: "bg-black text-white" }, match: ["twitter", "x.com", "x (", "tweet"] },
  { name: "Telegram", tile: { img: "telegram.png" }, match: ["telegram"] },
  { name: "WhatsApp", tile: { img: "whatsapp.png" }, match: ["whatsapp"] },
  { name: "Snapchat", tile: { img: "snapchat.png" }, match: ["snapchat"] },
  { name: "Spotify", tile: { img: "spotify.png" }, match: ["spotify"] },
  { name: "LinkedIn", tile: { img: "linkedin.png" }, match: ["linkedin"] },
  { name: "Discord", tile: { img: "discord.png" }, match: ["discord"] },
  { name: "Twitch", tile: { icon: I_8a191ae, cls: "bg-[#9146FF] text-white" }, match: ["twitch"] },
  { name: "Kick", tile: { img: "kick.jpg" }, match: ["kick"] },
  { name: "Threads", tile: { letter: "@" }, match: ["threads"] },
  { name: "Pinterest", tile: { img: "pinterest.png" }, match: ["pinterest"] },
  { name: "Reddit", tile: { img: "reddit.png" }, match: ["reddit"] },
  { name: "Quora", tile: { img: "quora.png" }, match: ["quora"] },
  { name: "SoundCloud", tile: { letter: "S" }, match: ["soundcloud"] },
  { name: "Audiomack", tile: { img: "audio-mac.png" }, match: ["audiomack"] },
  { name: "Apple", tile: { img: "apple.png" }, match: ["apple", "itunes"] },
  { name: "Bluesky", tile: { img: "bluesky.png" }, match: ["bluesky"] },
  { name: "Likee", tile: { icon: I_f36f16c, cls: "bg-[#FE2C55] text-white" }, match: ["likee"] },
  { name: "Shopee", tile: { img: "shopee.png" }, match: ["shopee"] },
  { name: "Yandex", tile: { img: "yandex.png" }, match: ["yandex"] },
  { name: "Google", tile: { icon: I_e8a6170, cls: "border border-border-light bg-white text-[#4285F4]" }, match: ["google"] },
  { name: "Website", tile: { img: "website.png" }, match: ["website", "web traffic", "traffic"] },
]

export const OTHER: Platform = { name: "Other", tile: { img: "other.png" }, match: [] }

/** Platforms only the logs & accounts shop has (email, streaming, AI tools, VPNs). */
const LOG_PLATFORMS: Platform[] = [
  { name: "Gmail", tile: { img: "gmail.png" }, match: ["gmail", "google mail"] },
  { name: "Google Voice", tile: { img: "google-voice.png" }, match: ["google voice", "googlevoice"] },
  { name: "TextPlus", tile: { img: "textplus.png" }, match: ["textplus", "text plus"] },
  { name: "Netflix", tile: { img: "netflix.png" }, match: ["netflix"] },
  { name: "Prime Video", tile: { img: "prime.png" }, match: ["prime video", "amazon prime", "prime"] },
  { name: "ChatGPT", tile: { img: "chatgpt.png" }, match: ["chatgpt", "openai"] },
  { name: "Canva", tile: { img: "canva.png" }, match: ["canva"] },
  { name: "NordVPN", tile: { img: "nord.png" }, match: ["nordvpn", "nord vpn", "nord"] },
  { name: "ExpressVPN", tile: { img: "express.png" }, match: ["expressvpn", "express vpn"] },
  { name: "Surfshark", tile: { img: "surfshark.png" }, match: ["surfshark"] },
  { name: "IPVanish", tile: { img: "ipvanish.png" }, match: ["ipvanish"] },
  { name: "CyberGhost", tile: { img: "cyberghost.png" }, match: ["cyberghost"] },
  { name: "PIA VPN", tile: { img: "pia.png" }, match: ["private internet access", "pia vpn", " pia "] },
  { name: "911 VPN", tile: { img: "vpn_911.png" }, match: ["911"] },
]

const brand = (i: { path: string; hex: string }) => ({ brand: { path: i.path, hex: i.hex } })

/** Brands we have a logo for, from the simple-icons set rather than a picture file. */
const BRAND_PLATFORMS: Platform[] = [
  { name: "GMX", tile: brand(siGmx), match: ["gmx"] },
  { name: "Proton Mail", tile: brand(siProtonmail), match: ["protonmail", "proton mail", "proton"] },
  { name: "Mail.ru", tile: brand(siMaildotru), match: ["mail.ru", "mailru"] },
  { name: "iCloud", tile: brand(siIcloud), match: ["icloud"] },
  { name: "Zoho", tile: brand(siZoho), match: ["zoho"] },
  { name: "GitHub", tile: brand(siGithub), match: ["github"] },
  { name: "Indeed", tile: brand(siIndeed), match: ["indeed"] },
  { name: "Tinder", tile: brand(siTinder), match: ["tinder"] },
  { name: "Badoo", tile: brand(siBadoo), match: ["badoo"] },
  { name: "OkCupid", tile: brand(siOkcupid), match: ["okcupid"] },
  { name: "Roblox", tile: brand(siRoblox), match: ["roblox"] },
  { name: "Steam", tile: brand(siSteam), match: ["steam"] },
  { name: "PlayStation", tile: brand(siPlaystation), match: ["playstation", " psn "] },
  { name: "Epic Games", tile: brand(siEpicgames), match: ["epic games"] },
  { name: "Fortnite", tile: brand(siFortnite), match: ["fortnite"] },
  { name: "Uber", tile: brand(siUber), match: ["uber"] },
  { name: "DoorDash", tile: brand(siDoordash), match: ["doordash"] },
  { name: "Airbnb", tile: brand(siAirbnb), match: ["airbnb"] },
  { name: "Booking.com", tile: brand(siBookingdotcom), match: ["booking.com", "booking"] },
  { name: "Yelp", tile: brand(siYelp), match: ["yelp"] },
  { name: "Trustpilot", tile: brand(siTrustpilot), match: ["trustpilot"] },
  { name: "Etsy", tile: brand(siEtsy), match: ["etsy"] },
  { name: "eBay", tile: brand(siEbay), match: ["ebay"] },
  { name: "Shopify", tile: brand(siShopify), match: ["shopify"] },
  { name: "AliExpress", tile: brand(siAliexpress), match: ["aliexpress"] },
  { name: "PayPal", tile: brand(siPaypal), match: ["paypal"] },
  { name: "Mastercard", tile: brand(siMastercard), match: ["mastercard"] },
  { name: "Odnoklassniki", tile: brand(siOdnoklassniki), match: ["odnoklassniki", "ok.ru"] },
]

/** For categories of a kind with no logo of their own (Yahoo, Outlook, Grindr…): a picture of what they are. */
const KIND_ICONS: Platform[] = [
  { name: "Dating", tile: { icon: Heart, cls: "bg-pink-500 text-white" }, match: ["dating", "grindr", "bumble", "hinge", "match.com"] },
  { name: "Gift cards", tile: { icon: Gift, cls: "bg-emerald-500 text-white" }, match: ["gift card", "giftcard"] },
  { name: "Proxies", tile: { icon: Network, cls: "bg-teal-500 text-white" }, match: ["proxy", "proxies"] },
  { name: "VPN", tile: { icon: Shield, cls: "bg-indigo-500 text-white" }, match: ["vpn"] },
  { name: "Streaming", tile: { icon: Tv, cls: "bg-red-500 text-white" }, match: ["streaming", "iptv"] },
  { name: "AI", tile: { icon: Sparkles, cls: "bg-purple-500 text-white" }, match: [" ai ", "artificial"] },
  { name: "Gaming", tile: { icon: Gamepad2, cls: "bg-green-600 text-white" }, match: ["gaming", "game", "xbox", "nintendo"] },
  { name: "Shopping", tile: { icon: ShoppingBag, cls: "bg-amber-500 text-white" }, match: ["craigslist", "marketplace", "classified", "amazon", "walmart", "commerce", "shop", "store"] },
  { name: "Phone", tile: { icon: Smartphone, cls: "bg-violet-500 text-white" }, match: ["phone", "messaging", "sms", "esim", "sim card", "mobile data", "telecom"] },
  { name: "Email", tile: { icon: Mail, cls: "bg-sky-500 text-white" }, match: ["mail", "yahoo", "outlook", "hotmail", " onet ", "rambler", " aol "] },
  { name: "Premium", tile: { icon: Crown, cls: "bg-amber-600 text-white" }, match: ["premium", "subscription"] },
]

/** Every picture in /assets/product, by the short name an admin can type as a category's icon. */
const ICON_FILES: Record<string, string> = Object.fromEntries(
  [...PLATFORMS, ...LOG_PLATFORMS, OTHER].flatMap((p) => ("img" in p.tile ? [[p.tile.img.replace(/\.\w+$/, ""), p.tile.img]] : []))
)

/**
 * The tile for an admin-made account category: its icon if the admin set one
 * (a picture URL, or the short name of a platform picture such as "instagram"),
 * else the platform its name mentions, else a letter.
 */
export function tileForCategory(name: string, icon: string | null): Platform {
  const key = icon?.trim().toLowerCase().replace(/[\s-]+/g, "_") ?? ""
  if (/^(https?:)?\/\//.test(key) || key.startsWith("/")) return { name, tile: { img: icon!.trim() }, match: [] }
  const file = ICON_FILES[key] ?? ICON_FILES[key.replace(/_/g, "-")]
  if (file) return { name, tile: { img: file }, match: [] }

  // Most specific first: the shop's own platforms, then the social ones, then brand logos, then a kind of account.
  const text = ` ${name.toLowerCase()} `
  const mentions = (p: Platform) => p.match.some((m) => text.includes(m))
  const log = LOG_PLATFORMS.find(mentions)
  if (log) return { name, tile: log.tile, match: [] }
  const found = platformOf(name)
  if (found !== OTHER) return { name, tile: found.tile, match: [] }
  const logo = BRAND_PLATFORMS.find(mentions)
  if (logo) return { name, tile: logo.tile, match: [] }
  const kind = KIND_ICONS.find(mentions)
  if (kind) return { name, tile: kind.tile, match: [] }

  return { name, tile: { letter: name.trim().charAt(0).toUpperCase() || "?" }, match: [] }
}

export function platformOf(category: string): Platform {
  // Padded so short words like "ig " only match as whole words at the edges too.
  const name = ` ${category.toLowerCase()} `
  return PLATFORMS.find((p) => p.match.some((m) => name.includes(m))) ?? OTHER
}

/** Platforms that have at least one category, in list order, "Other" last. */
export function groupByPlatform(categories: BoostCategory[]) {
  const groups = new Map<Platform, BoostCategory[]>()
  for (const c of categories) {
    const p = platformOf(c.name)
    groups.set(p, [...(groups.get(p) ?? []), c])
  }
  return [...PLATFORMS, OTHER]
    .filter((p) => groups.has(p))
    .map((p) => ({ platform: p, categories: groups.get(p)! }))
}

export function PlatformIcon({ platform, className = "size-8 lg:size-10" }: { platform: Platform; className?: string }) {
  const { tile } = platform
  if ("img" in tile) {
    // A bare file name is one of our pictures; anything with a slash is a full address.
    const src = tile.img.includes("/") ? tile.img : `/assets/product/${tile.img}`
    return (
      <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted ${className}`}>
        <img alt={platform.name} className="absolute inset-0 size-full object-contain" src={src} />
      </span>
    )
  }
  if ("icon" in tile) {
    return (
      <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full ${tile.cls} ${className}`}>
        <tile.icon className="size-1/2" />
      </span>
    )
  }
  if ("brand" in tile) {
    return (
      <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-light bg-white ${className}`}>
        <svg viewBox="0 0 24 24" fill={`#${tile.brand.hex}`} className="size-[62%]" role="img" aria-label={platform.name}>
          <path d={tile.brand.path} />
        </svg>
      </span>
    )
  }
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-bold text-muted-foreground ${className}`}
    >
      {tile.letter}
    </span>
  )
}
