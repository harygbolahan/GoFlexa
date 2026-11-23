import type { ComponentType } from "react"
import { EsimIcon, GiftcardIcon, ProxyIcon } from "@/components/app/navIcons"
import type { SoonService } from "@/lib/api/config"

export interface SoonContent {
  /** Short name, e.g. in "eSIM isn't available right now". */
  label: string
  /** Sidebar / Home tile label. */
  navLabel: string
  /** One line for the Home tile. */
  tileText: string
  headline: string
  pitch: string
  points: string[]
  Icon: ComponentType<{ className?: string }>
  /** An extra link shown on the coming-soon page. */
  extra?: { to: string; label: string }
}

export const SOON_CONTENT: Record<SoonService, SoonContent> = {
  esim: {
    label: "eSIM",
    navLabel: "eSIM",
    tileText: "Data eSIMs for travel, delivered as a QR code",
    headline: "Data eSIMs are coming soon",
    pitch:
      "Stay online abroad without hunting for a local SIM. Pick a data plan, scan a QR code and you're connected.",
    points: [
      "Data plans for countries and regions around the world",
      "Delivered instantly as a QR code and activation code",
      "Paid from your wallet balance, no card needed",
      "Works on any eSIM-capable phone, tablet or watch",
    ],
    Icon: EsimIcon,
    extra: { to: "/esim/compatibility", label: "Check if your phone supports eSIM" },
  },
  proxy: {
    label: "Proxies",
    navLabel: "Proxy",
    tileText: "Residential, datacenter and mobile proxies",
    headline: "Proxies are coming soon",
    pitch: "Private, reliable proxies for managing accounts, running tools and browsing from another country.",
    points: [
      "Residential, datacenter and mobile IPs",
      "Choose the country you need",
      "Login details delivered the moment you pay",
      "Paid from your wallet balance",
    ],
    Icon: ProxyIcon,
  },
  giftcards: {
    label: "Gift cards",
    navLabel: "Giftcard",
    tileText: "Digital gift cards for popular brands",
    headline: "Gift cards are coming soon",
    pitch: "Buy digital gift cards for popular stores, games and streaming platforms, delivered in seconds.",
    points: [
      "Popular brands and regions in one place",
      "Codes delivered instantly to your orders",
      "Paid from your wallet balance",
    ],
    Icon: GiftcardIcon,
  },
}

/**
 * Whether the real shop page for a service is wired to the API. While false,
 * switching coming-soon off shows "not available yet" instead of the mock
 * shop, so customers never see invented products or codes.
 */
export const SHOP_READY: Record<SoonService, boolean> = {
  esim: true,
  proxy: false,
  giftcards: false,
}
