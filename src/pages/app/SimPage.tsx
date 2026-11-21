import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import {
  I_06cfdc1,
  I_1daae43,
  I_4235ee4,
  I_7926f34,
  I_dbd8e5e,
  I_f219f2d,
} from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { PickerModal } from "@/components/app/PickerModal"
import { useApp } from "@/context/AppContext"
import { useUserState } from "@/lib/useUserState"
import { money, shortDate } from "@/mock/helpers"

const COUNTRIES: { id: string; label: string; dial: string; networks: string[] }[] = [
  { id: "ng", label: "Nigeria", dial: "+234", networks: ["MTN", "Airtel", "Glo", "9mobile"] },
  { id: "gh", label: "Ghana", dial: "+233", networks: ["MTN", "Vodafone", "AirtelTigo"] },
  { id: "ke", label: "Kenya", dial: "+254", networks: ["Safaricom", "Airtel", "Telkom"] },
  { id: "za", label: "South Africa", dial: "+27", networks: ["Vodacom", "MTN", "Cell C", "Telkom"] },
  { id: "us", label: "United States", dial: "+1", networks: ["T-Mobile", "AT&T", "Verizon"] },
  { id: "gb", label: "United Kingdom", dial: "+44", networks: ["EE", "O2", "Vodafone", "Three"] },
  { id: "in", label: "India", dial: "+91", networks: ["Jio", "Airtel", "Vi"] },
  { id: "ca", label: "Canada", dial: "+1", networks: ["Rogers", "Bell", "Telus"] },
]

const MIN_AMOUNT = 1
const MAX_AMOUNT = 2000

interface AirtimeOrder {
  id: string
  country: string
  network: string
  phone: string
  amount: number
  createdAt: string
}

export function SimPage() {
  const navigate = useNavigate()
  const { user, spend } = useApp()
  const [orders, setOrders] = useUserState<AirtimeOrder[]>("airtime", [])
  const [country, setCountry] = useState<(typeof COUNTRIES)[number] | null>(null)
  const [phone, setPhone] = useState("")
  const [network, setNetwork] = useState<string | null>(null)
  const [amount, setAmount] = useState("")
  const [picker, setPicker] = useState(false)
  const [history, setHistory] = useState(false)

  const countryItems = useMemo(
    () => COUNTRIES.map((c) => ({ id: c.id, label: c.label, hint: c.dial })),
    []
  )

  const value = Number(amount)
  const valid =
    !!country && !!network && phone.replace(/\D/g, "").length >= 7 && value >= MIN_AMOUNT && value <= MAX_AMOUNT

  const proceed = () => {
    if (!country || !network) return
    if (phone.replace(/\D/g, "").length < 7) return void toast.error("Enter a valid phone number")
    if (value < MIN_AMOUNT) return void toast.error(`Minimum recharge is $${MIN_AMOUNT}`)
    if (value > MAX_AMOUNT) return void toast.error(`Maximum recharge is $${MAX_AMOUNT}`)
    if (!spend(value)) return void toast.error("Insufficient balance. Please fund your wallet.")
    setOrders((prev) => [
      {
        id: crypto.randomUUID(),
        country: country.label,
        network,
        phone: `${country.dial}${phone.replace(/^0/, "")}`,
        amount: value,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
    toast.success(`$${value.toFixed(2)} airtime sent to ${country.dial}${phone.replace(/^0/, "")}`)
    setPhone("")
    setAmount("")
    setNetwork(null)
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Back button"
            onClick={() => navigate(-1)}
            className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden md:size-10 lg:size-12"
          >
            <I_7926f34 className="size-4 lg:size-5" />
          </button>
          <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
            Global Recharge
          </p>
        </div>
        <button
          type="button"
          aria-label="Airtime history"
          onClick={() => setHistory(true)}
          className="flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-xs font-medium text-foreground hover:bg-background lg:px-4 lg:py-3 lg:text-sm"
        >
          <I_06cfdc1 className="size-4 lg:size-5" />
          History
        </button>
      </div>
      <div className="flex w-full flex-col gap-5 rounded-3xl py-2 md:bg-background md:p-6">
        <a
          href="https://www.youtube.com"
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
        >
          <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
          <span className="flex-1 text-xs font-medium text-foreground">
            Watch tutorial on how to buy airtime
          </span>
          <I_f219f2d className="size-5 shrink-0 text-primary" />
        </a>
        <div className="flex w-full flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">Number</label>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center rounded-lg border border-border-light bg-background">
                <button
                  type="button"
                  onClick={() => setPicker(true)}
                  className="flex shrink-0 items-center gap-1.5 border-r border-border-light py-3.5 pr-3 pl-4 text-sm text-foreground disabled:opacity-50"
                >
                  <span className={country ? "text-foreground" : "text-muted-foreground"}>
                    {country ? `${country.label} (${country.dial})` : "Country"}
                  </span>
                  <I_dbd8e5e className="size-4 text-muted-foreground" />
                </button>
                <input
                  type="tel"
                  autoComplete="tel-national"
                  placeholder="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^\d\s-]/g, ""))}
                  className="w-full flex-1 bg-transparent px-3 py-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">Select network</label>
            {country ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {country.networks.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNetwork(n)}
                    className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                      network === n
                        ? "border-primary bg-destructive-surface text-primary"
                        : "border-border-light text-foreground hover:border-primary"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-border-light px-4 py-6 text-center text-xs text-muted-foreground">
                Pick a country to see the available networks.
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground">Amount</label>
              <span className="text-xs text-muted-foreground">Balance: {money(user.balance)}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-border-light bg-background px-4 py-3.5">
              <span className="text-sm font-medium text-foreground">$</span>
              <input
                type="number"
                min="0"
                step="0.01"
                disabled={!network}
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
              />
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-warning bg-warning-surface p-3.5">
            <I_1daae43 className="size-[18px] shrink-0 text-warning" />
            <p className="text-xs text-warning">
              Buying airtime is ONLY for users who already own real numbers / SIM cards / eSIM that
              are rechargeable and want to top up. Users who purchased rented numbers or eSIM on the
              app CANNOT use this feature.
            </p>
          </div>
          <button
            type="button"
            disabled={!valid}
            onClick={proceed}
            className="flex h-[50px] w-full items-center justify-center rounded-lg bg-primary px-6 font-satoshi text-sm text-white disabled:opacity-50"
          >
            Proceed
          </button>
        </div>
      </div>

      <PickerModal
        open={picker}
        title="Country"
        placeholder="Search country"
        items={countryItems}
        onClose={() => setPicker(false)}
        onPick={(i) => {
          setCountry(COUNTRIES.find((c) => c.id === i.id) ?? null)
          setNetwork(null)
          setPicker(false)
        }}
      />

      <Modal open={history} onClose={() => setHistory(false)} width={460}>
        <div className="flex flex-col gap-4 p-6">
          <h3 className="text-xl font-bold text-foreground">Airtime history</h3>
          {orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No airtime purchases yet</p>
          ) : (
            <div className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto">
              {orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between rounded-xl border border-border-light px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-foreground">
                      {o.network} · {o.phone}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {o.country} · {shortDate(o.createdAt)}
                    </p>
                  </div>
                  <span className="font-bold text-foreground">{money(o.amount)}</span>
                </div>
              ))}
            </div>
          )}
          <button className="appBtn w-full" onClick={() => setHistory(false)}>
            Close
          </button>
        </div>
      </Modal>
    </div>
  )
}
