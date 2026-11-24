import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import { I_06cfdc1, I_1daae43, I_4235ee4, I_7926f34, I_f219f2d } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { ApiError, errorMessage } from "@/lib/api/client"
import { tutorialsEnabled, usePublicConfig } from "@/lib/api/config"
import {
  airtimeApi,
  dataApi,
  detectNetwork,
  formatNgPhone,
  formatSize,
  formatValidity,
  normalizeNgPhone,
  type AirtimeInfo,
  type DataNetwork,
  type DataOrder,
  type DataPlan,
} from "@/lib/api/data"
import { formatMoney, toNumber } from "@/lib/api/wallet"
import { VERIFY_EMAIL_PATH } from "@/lib/authRedirect"
import { AirtimeForm } from "@/pages/app/sim/AirtimeForm"
import { DataHistory, DataOrderView } from "@/pages/app/sim/DataOrders"

type PlanList = { plans: DataPlan[]; pricingAvailable: boolean } | { error: string }

const ALL = "__all__"

/** The map without one network's entry, so its plans are fetched again. */
function without(m: Record<number, PlanList>, id: number): Record<number, PlanList> {
  const next = { ...m }
  delete next[id]
  return next
}

export function SimPage() {
  const navigate = useNavigate()
  const { user, wallet, refreshWallet } = useApp()
  const config = usePublicConfig()
  const requirePrefixMatch = config?.data?.require_prefix_match ?? false

  const [networks, setNetworks] = useState<DataNetwork[] | null>(null)
  const [networksError, setNetworksError] = useState<string>()
  const [networksVersion, setNetworksVersion] = useState(0)
  const [plansByNetwork, setPlansByNetwork] = useState<Record<number, PlanList>>({})

  const [phone, setPhone] = useState("")
  const [phoneError, setPhoneError] = useState<string>()
  const [networkId, setNetworkId] = useState<number | null>(null)
  const [planType, setPlanType] = useState(ALL)
  const [planId, setPlanId] = useState<number | null>(null)

  const [confirming, setConfirming] = useState(false)
  const [buying, setBuying] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())
  const [viewing, setViewing] = useState<DataOrder | null>(null)
  const [history, setHistory] = useState(false)

  // Airtime shows as a second tab while it is on sale.
  const [params, setParams] = useSearchParams()
  const [airtime, setAirtime] = useState<AirtimeInfo | null>(null)
  useEffect(() => {
    let live = true
    airtimeApi.info().then(
      (info) => live && setAirtime(info),
      () => live && setAirtime(null)
    )
    return () => {
      live = false
    }
  }, [])
  const airtimeOn = !!airtime?.available && airtime.networks.length > 0 && config?.features?.airtime !== false
  const mode = airtimeOn && params.get("tab") === "airtime" ? "airtime" : "data"
  const setMode = (m: "data" | "airtime") =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (m === "airtime") next.set("tab", "airtime")
        else next.delete("tab")
        return next
      },
      { replace: true }
    )

  useEffect(() => {
    let live = true
    dataApi.networks().then(
      (list) => {
        if (!live) return
        setNetworks(list)
        setNetworksError(undefined)
      },
      (err) => live && setNetworksError(errorMessage(err))
    )
    return () => {
      live = false
    }
  }, [networksVersion])

  // Plans for the chosen network, fetched once per network.
  const cached = networkId === null ? undefined : plansByNetwork[networkId]
  useEffect(() => {
    if (networkId === null || cached) return
    let live = true
    dataApi.plans(networkId).then(
      (res) => live && setPlansByNetwork((m) => ({ ...m, [networkId]: res })),
      (err) => live && setPlansByNetwork((m) => ({ ...m, [networkId]: { error: errorMessage(err) } }))
    )
    return () => {
      live = false
    }
  }, [networkId, cached])

  const network = networks?.find((n) => n.id === networkId) ?? null
  const planList = cached && "plans" in cached ? cached : null
  const plans = planList?.plans ?? []
  const types = useMemo(() => [...new Set((planList?.plans ?? []).map((p) => p.plan_type ?? "Other"))], [planList])
  const shown = planType === ALL ? plans : plans.filter((p) => (p.plan_type ?? "Other") === planType)
  const plan = plans.find((p) => p.id === planId) ?? null

  const normalized = normalizeNgPhone(phone)
  const mismatch = !!normalized && !!network && !network.prefixes.some((p) => normalized.startsWith(p))
  const balance = toNumber(wallet?.balance)
  const short = !!plan && toNumber(plan.price) > balance
  const ready = !!normalized && !!plan && !short && !(mismatch && requirePrefixMatch) && !!user.uuid

  const onPhone = (value: string) => {
    const next = value.replace(/[^\d\s+-]/g, "")
    setPhone(next)
    setPhoneError(undefined)
    if (!networks) return
    const before = detectNetwork(phone, networks)
    const after = detectNetwork(next, networks)
    // Suggest the network once the prefix is known; a manual pick stays until the prefix changes.
    if (after && after.id !== before?.id) pickNetwork(after.id)
  }

  const pickNetwork = (id: number) => {
    if (id === networkId) return
    setNetworkId(id)
    setPlanType(ALL)
  }

  const proceed = () => {
    if (!normalized) return setPhoneError("Enter a valid Nigerian mobile number, e.g. 0803 123 4567.")
    if (!plan) return
    setConfirming(true)
  }

  const buy = async () => {
    if (!plan || !normalized) return
    setBuying(true)
    try {
      const order = await dataApi.buy(plan.id, normalized, plan.price.amount, idempotencyKey)
      setIdempotencyKey(crypto.randomUUID())
      void refreshWallet()
      setConfirming(false)
      setPlanId(null)
      setViewing(order)
    } catch (err) {
      if (err instanceof ApiError && err.code === "PRICE_CHANGED") {
        const total = err.field("total")
        if (total && networkId !== null) {
          setPlansByNetwork((m) => {
            const entry = m[networkId]
            if (!entry || !("plans" in entry)) return m
            const updated = entry.plans.map((p) => (p.id === plan.id ? { ...p, price: { ...p.price, amount: total } } : p))
            return { ...m, [networkId]: { ...entry, plans: updated } }
          })
        }
        setIdempotencyKey(crypto.randomUUID())
        toast.warning(err.message)
      } else if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        setConfirming(false)
        toast.error(
          <span>
            {err.message}{" "}
            <Link to={VERIFY_EMAIL_PATH} state={{ send: true, from: "/sim" }} className="underline">
              Verify now
            </Link>
          </span>
        )
      } else if (err instanceof ApiError && err.field("phone")) {
        setConfirming(false)
        setPhoneError(err.field("phone"))
      } else if (err instanceof ApiError && (err.code === "PLAN_UNAVAILABLE" || err.code === "NETWORK_NOT_MAPPED")) {
        // The plan list is stale: reload it.
        setConfirming(false)
        setPlanId(null)
        if (networkId !== null) setPlansByNetwork((m) => without(m, networkId))
        toast.error(err.message)
      } else {
        toast.error(errorMessage(err))
      }
    } finally {
      setBuying(false)
    }
  }

  const openFromHistory = async (o: DataOrder) => {
    try {
      setViewing(await dataApi.show(o.uuid))
      setHistory(false)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  let plansBody: React.ReactNode
  if (!network) {
    plansBody = (
      <p className="rounded-lg border border-dashed border-border-light px-4 py-6 text-center text-xs text-muted-foreground">
        Enter the number or pick a network to see the plans.
      </p>
    )
  } else if (!cached) {
    plansBody = (
      <div className="flex justify-center py-6 text-primary">
        <Spinner className="size-6" />
      </div>
    )
  } else if ("error" in cached) {
    plansBody = (
      <div className="flex flex-col items-center gap-3 py-6 text-center text-sm text-muted-foreground">
        <p>{cached.error}</p>
        <button
          type="button"
          className="appOutlineBtn"
          onClick={() => setPlansByNetwork((m) => without(m, network.id))}
        >
          Try again
        </button>
      </div>
    )
  } else if (plans.length === 0) {
    plansBody = (
      <p className="rounded-lg border border-dashed border-border-light px-4 py-6 text-center text-xs text-muted-foreground">
        {cached.pricingAvailable
          ? `No ${network.name} plans are available right now. Please check back later.`
          : "Data bundles aren't available right now. Please check back later."}
      </p>
    )
  } else {
    plansBody = (
      <div className="flex flex-col gap-3">
        {types.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {[ALL, ...types].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPlanType(t)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  planType === t
                    ? "border-primary bg-destructive-surface text-primary"
                    : "border-border-light text-foreground hover:border-primary"
                }`}
              >
                {t === ALL ? "All" : t}
              </button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {shown.map((p) => {
            const size = formatSize(p.size_mb)
            const validity = formatValidity(p.validity_days)
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlanId(p.id)}
                className={`flex flex-col items-start gap-1 rounded-lg border px-3.5 py-3 text-left transition-colors ${
                  planId === p.id
                    ? "border-primary bg-destructive-surface"
                    : "border-border-light hover:border-primary"
                }`}
              >
                <span className={`text-base font-bold ${planId === p.id ? "text-primary" : "text-foreground"}`}>
                  {size ?? p.name}
                </span>
                {validity && <span className="text-xs text-muted-foreground">{validity}</span>}
                {size && <span className="line-clamp-2 text-[11px] text-muted-foreground">{p.name}</span>}
                <span className="mt-auto pt-1 text-sm font-medium text-foreground">{formatMoney(p.price)}</span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  let form: React.ReactNode
  if (networksError) {
    form = (
      <div className="flex flex-col items-center gap-3 py-16 text-center text-sm text-muted-foreground">
        <p>{networksError}</p>
        <button type="button" className="appOutlineBtn" onClick={() => setNetworksVersion((v) => v + 1)}>
          Try again
        </button>
      </div>
    )
  } else if (!networks) {
    form = (
      <div className="flex justify-center py-16 text-primary">
        <Spinner className="size-8" />
      </div>
    )
  } else if (networks.length === 0) {
    form = <p className="py-16 text-center text-sm text-muted-foreground">Data bundles aren't available right now.</p>
  } else {
    form = (
      <div className="flex w-full flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="data-phone" className="text-sm font-medium text-foreground">
            Phone number
          </label>
          <div
            className={`flex items-center rounded-lg border bg-background ${
              phoneError ? "border-destructive" : "border-border-light"
            }`}
          >
            <span className="shrink-0 border-r border-border-light py-3.5 pr-3 pl-4 text-sm text-foreground">
              Nigeria (+234)
            </span>
            <input
              id="data-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="0803 123 4567"
              value={phone}
              onChange={(e) => onPhone(e.target.value)}
              onBlur={() => phone.trim() && !normalized && setPhoneError("Enter a valid Nigerian mobile number, e.g. 0803 123 4567.")}
              className="w-full flex-1 bg-transparent px-3 py-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          {phoneError && <p className="text-xs text-destructive">{phoneError}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">Network</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {networks.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => pickNetwork(n.id)}
                className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                  networkId === n.id
                    ? "border-primary bg-destructive-surface text-primary"
                    : "border-border-light text-foreground hover:border-primary"
                }`}
              >
                {n.name}
              </button>
            ))}
          </div>
          {mismatch && network && (
            <p className={`text-xs ${requirePrefixMatch ? "text-destructive" : "text-warning"}`}>
              {requirePrefixMatch
                ? `This number does not look like a ${network.name} number.`
                : `This number does not look like a ${network.name} number. If it was ported to ${network.name}, you can continue.`}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">Plan</label>
            <span className="text-xs text-muted-foreground">Balance: {formatMoney(wallet?.balance ?? null)}</span>
          </div>
          {plansBody}
          {short && (
            <p className="text-xs text-destructive">
              Not enough balance.{" "}
              <Link to="/account/wallet" className="font-medium underline">
                Add funds
              </Link>
            </p>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-warning bg-warning-surface p-3.5">
          <I_1daae43 className="size-[18px] shrink-0 text-warning" />
          <p className="text-xs text-warning">
            Data bundles are for Nigerian SIM cards (MTN, Airtel, Glo, 9mobile) only. Check the number
            before you buy: data sent to a wrong number can't be reversed.
          </p>
        </div>

        <button
          type="button"
          disabled={!ready}
          onClick={proceed}
          className="flex h-[50px] w-full items-center justify-center rounded-full bg-primary px-6 font-satoshi text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {plan ? `Buy for ${formatMoney(plan.price)}` : "Proceed"}
        </button>
      </div>
    )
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
            {mode === "airtime" ? "Buy Airtime" : "Buy Data"}
          </p>
        </div>
        <button
          type="button"
          aria-label="Data history"
          onClick={() => setHistory(true)}
          className="flex items-center gap-1.5 rounded-full bg-card px-3 py-2 text-xs font-medium text-foreground hover:bg-background lg:px-4 lg:py-3 lg:text-sm"
        >
          <I_06cfdc1 className="size-4 lg:size-5" />
          History
        </button>
      </div>
      <div className="flex w-full flex-col gap-5 rounded-3xl py-2 md:bg-background md:p-6">
        {airtimeOn && (
          <div className="grid grid-cols-2 gap-1 rounded-full bg-card p-1" role="tablist" aria-label="Data or airtime">
            {(["data", "airtime"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-full py-2.5 text-sm font-medium transition-colors ${
                  mode === m ? "bg-primary text-white" : "text-foreground hover:bg-background"
                }`}
              >
                {m === "data" ? "Data bundles" : "Airtime"}
              </button>
            ))}
          </div>
        )}
        {tutorialsEnabled(config) && (
          <Link
            to="/tutorials?category=Data"
            className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
          >
            <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
            <span className="flex-1 text-xs font-medium text-foreground">
              Watch tutorial on how to buy {mode === "airtime" ? "airtime" : "data"}
            </span>
            <I_f219f2d className="size-5 shrink-0 text-primary" />
          </Link>
        )}
        {mode === "airtime" && airtime ? <AirtimeForm info={airtime} onBought={setViewing} /> : form}
      </div>

      <Modal open={confirming} onClose={() => !buying && setConfirming(false)} width={420}>
        {plan && network && normalized && (
          <div className="flex flex-col gap-4 p-6">
            <h3 className="text-xl font-bold text-foreground">Confirm purchase</h3>
            <div className="flex flex-col divide-y divide-border-light rounded-xl border border-border-light text-sm">
              {(
                [
                  ["Phone", formatNgPhone(normalized)],
                  ["Network", network.name],
                  ["Plan", plan.name],
                  ["Validity", formatValidity(plan.validity_days)],
                  ["Price", formatMoney(plan.price)],
                ] as [string, string | null][]
              )
                .filter(([, v]) => v)
                .map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="text-right font-medium text-foreground">{value}</span>
                  </div>
                ))}
            </div>
            {mismatch && (
              <p className="text-xs text-warning">
                This number doesn't look like a {network.name} number. It will be sent as a ported number.
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                className="appOutlineBtn flex-1"
                disabled={buying}
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="appBtn flex flex-1 items-center justify-center"
                disabled={buying}
                onClick={() => void buy()}
              >
                {buying ? <Spinner /> : `Pay ${formatMoney(plan.price)}`}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={viewing !== null} onClose={() => setViewing(null)} width={440}>
        {viewing && <DataOrderView order={viewing} onClose={() => setViewing(null)} />}
      </Modal>

      <Modal open={history} onClose={() => setHistory(false)} width={460}>
        {history && <DataHistory onOpen={(o) => void openFromHistory(o)} onClose={() => setHistory(false)} />}
      </Modal>
    </div>
  )
}
