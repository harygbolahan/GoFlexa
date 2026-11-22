import { api } from "@/lib/api/client"
import type { Order } from "@/lib/api/orders"

/** An eSIM order. `details` only on the single-order view. */
export interface EsimOrder extends Order {
  details?: {
    package: string | null
    region: string | null
    countries: string[]
    data_mb: number | null
    validity_days: number | null
    /** true once the supplier has issued the profile; the codes below are null until then. */
    profile_ready: boolean
    profile_status: string
    iccid: string | null
    smdp_address: string | null
    activation_code: string | null
    /** The LPA string the QR code encodes. */
    qr_payload: string | null
  }
}

/** Order views only for now: the eSIM shop page is still a mock. */
export const esimApi = {
  show: (uuid: string) => api<EsimOrder>(`/esim/orders/${uuid}`),
}
