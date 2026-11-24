import { API_BASE_URL, api, apiPage } from "@/lib/api/client"
import type { ApiMoney } from "@/lib/api/wallet"

/** GET /referrals: the user's link, the programme terms and their totals. */
export interface ReferralSummary {
  enabled: boolean
  code: string
  link: string
  terms: {
    /** fixed = USD per referee; percent = of the referee's first qualifying purchase. */
    reward: { type: "fixed" | "percent"; value: string }
    qualifying_min: ApiMoney
    hold_days: number
    /** "0" = no ongoing commission. */
    commission_pct: string
    commission_days: number
  }
  stats: {
    referred: number
    rewarded: number
    earned: ApiMoney
    pending: ApiMoney
  }
}

/** GET /referrals/list: someone who signed up with the user's code (username masked). */
export interface Referee {
  username: string
  joined_at: string
  reward_status: "none" | "held" | "paid" | "void"
  earned: ApiMoney
}

/**
 * The link to share. The backend's default points at the API host, which has
 * no sign-up page; until an admin sets referrals.signup_url, use this app's.
 */
export function shareLink(summary: ReferralSummary): string {
  try {
    if (new URL(summary.link).origin !== new URL(API_BASE_URL).origin) return summary.link
  } catch {
    /* fall through */
  }
  return `${window.location.origin}/auth/sign-up?ref=${encodeURIComponent(summary.code)}`
}

export const referralsApi = {
  summary: () => api<ReferralSummary>("/referrals"),
  list: (page: number, perPage = 20) => apiPage<Referee>("/referrals/list", { query: { page, per_page: perPage } }),
}
