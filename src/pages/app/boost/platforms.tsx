import { I_02fc921, I_8a191ae, I_e8a6170, I_f36f16c } from "@/components/icons/gen"
import type { BoostCategory } from "@/lib/api/boosting"

type Tile =
  | { img: string }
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
  { name: "Apple", tile: { img: "apple.png" }, match: ["apple music", "itunes", "apple podcast"] },
  { name: "Bluesky", tile: { img: "bluesky.png" }, match: ["bluesky"] },
  { name: "Likee", tile: { icon: I_f36f16c, cls: "bg-[#FE2C55] text-white" }, match: ["likee"] },
  { name: "Shopee", tile: { img: "shopee.png" }, match: ["shopee"] },
  { name: "Yandex", tile: { img: "yandex.png" }, match: ["yandex"] },
  { name: "Google", tile: { icon: I_e8a6170, cls: "border border-border-light bg-white text-[#4285F4]" }, match: ["google"] },
  { name: "Website", tile: { img: "website.png" }, match: ["website", "web traffic", "traffic"] },
]

export const OTHER: Platform = { name: "Other", tile: { img: "other.png" }, match: [] }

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
    return (
      <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted ${className}`}>
        <img alt={platform.name} className="absolute inset-0 size-full object-contain" src={`/assets/product/${tile.img}`} />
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
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-bold text-muted-foreground ${className}`}
    >
      {tile.letter}
    </span>
  )
}
