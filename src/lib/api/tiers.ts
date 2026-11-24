import { api, apiPage } from "@/lib/api/client"
import type { User } from "@/lib/api/auth"
import type { ApiMoney } from "@/lib/api/wallet"

export type TierKey = "end_user" | "reseller" | "api_user"

/** GET /tiers: every tier, with the signed-in user's view of it. */
export interface Tier {
  tier: TierKey
  name: string
  benefits: string[]
  /** null = can't be bought (the base tier, or no price set). */
  upgrade_price: ApiMoney | null
  is_current: boolean
  can_upgrade: boolean
}

export interface TierUpgrade {
  from_tier: TierKey
  to_tier: TierKey
  price: ApiMoney
  reference: string
  created_at: string
}

export const tiersApi = {
  list: async (): Promise<{ tiers: Tier[]; upgradeEnabled: boolean }> => {
    const { data, meta } = await apiPage<Tier>("/tiers")
    return { tiers: data, upgradeEnabled: meta.upgrade_enabled !== false }
  },

  /** Charges the tier's full price from the wallet. */
  upgrade: (tier: TierKey) =>
    api<{ upgrade: TierUpgrade; user: User }>("/tiers/upgrade", { method: "POST", body: { tier } }),
}
