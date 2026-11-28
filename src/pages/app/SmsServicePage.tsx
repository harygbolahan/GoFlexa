import { NumberOrdersPage } from "@/pages/app/sms/NumberOrdersPage"

/** One-time numbers: a code in a few minutes. */
export function SmsServicePage() {
  return <NumberOrdersPage key="verification" type="verification" />
}
