import { api } from "@/lib/api/client"
import type { ApiMoney } from "@/lib/api/wallet"

/** A spend level as the admin configured it. */
export interface Level {
  key: string
  name: string
  /** Total spending (USD, net of refunds) that reaches this level. */
  min_spend: ApiMoney
  /** Percentage taken off every price, e.g. "5". */
  discount_pct: string
  benefits: string[]
}

export interface LevelRow extends Level {
  is_current: boolean
  /** The user's spending has passed this level's threshold. */
  reached: boolean
}

/** GET /levels: every level and where the signed-in user stands. */
export interface LevelsOverview {
  levels: LevelRow[]
  current: Level
  /** null on the top level. */
  next: Level | null
  total_spent: ApiMoney
  /** Spending still needed for the next level; null on the top level. */
  remaining: ApiMoney | null
  /** 0–1, from the current level's threshold to the next one's. */
  progress: number
}

export const levelsApi = {
  overview: () => api<LevelsOverview>("/levels"),
}
