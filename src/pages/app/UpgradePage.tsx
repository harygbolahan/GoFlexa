import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { Modal } from "@/components/app/Modal"
import { Spinner } from "@/components/auth/Spinner"
import { useApp } from "@/context/AppContext"
import { useAuth } from "@/context/AuthContext"
import { ApiError, errorMessage } from "@/lib/api/client"
import { apiAccessMinBalance, apiAccessRequestsOpen, apiTiers, usePublicConfig } from "@/lib/api/config"
import { tiersApi, type Tier } from "@/lib/api/tiers"
import { toNumber } from "@/lib/api/wallet"
import { ModalBody } from "@/pages/app/settings/shared"

const money = (amount: string) => `$${Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}`

/** Account → Plans: the tiers, and a paid upgrade from the wallet. */
export function UpgradePage() {
  const config = usePublicConfig()
  const [tiers, setTiers] = useState<Tier[] | null>(null)
  const [upgradeEnabled, setUpgradeEnabled] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [buying, setBuying] = useState<Tier | null>(null)

  const load = useCallback(
    () =>
      tiersApi.list().then(
        (result) => {
          setTiers(result.tiers)
          setUpgradeEnabled(result.upgradeEnabled)
          setError(null)
        },
        (err) => setError(errorMessage(err, "Unable to load the plans"))
      ),
    []
  )

  useEffect(() => {
    void load()
  }, [load])

  const withApi = new Set(apiTiers(config))

  return (
    <div className="acct-wrap">
      <h2 className="title">Plans</h2>
      <p className="textG mt-1">Higher plans pay less on every service. An upgrade is paid once from your wallet.</p>

      <div className="mt-4 rounded bg-background px-4 py-5 md:px-10 md:py-8">
        {error && (
          <div className="space-y-3 py-16 text-center">
            <p className="text-sm text-destructive">{error}</p>
            <button
              type="button"
              className="appOutlineBtn mx-auto w-auto!"
              onClick={() => {
                setError(null)
                void load()
              }}
            >
              Try again
            </button>
          </div>
        )}
        {!error && !tiers && (
          <div className="flex justify-center py-20 text-primary">
            <Spinner className="size-7" />
          </div>
        )}
        {tiers && (
          <>
            {!upgradeEnabled && (
              <p className="mb-4 rounded-xl border border-warning/40 bg-warning-surface px-4 py-2 text-sm text-foreground">
                Upgrades are paused for now. Contact support if you need a different plan.
              </p>
            )}
            <div className="grid gap-4 md:grid-cols-3">
              {tiers.map((tier) => (
                <TierCard
                key={tier.tier}
                tier={tier}
                hasApi={withApi.has(tier.tier)}
                onUpgrade={() => setBuying(tier)}
                accessRequest={
                  withApi.has(tier.tier) && !tier.upgrade_price && apiAccessRequestsOpen(config)
                    ? { minBalance: apiAccessMinBalance(config) }
                    : null
                }
              />
              ))}
            </div>
          </>
        )}
      </div>

      <ConfirmUpgrade
        key={buying?.tier ?? "none"}
        tier={buying}
        onClose={() => setBuying(null)}
        onDone={() => {
          setBuying(null)
          void load()
        }}
      />
    </div>
  )
}

/** accessRequest: this tier is not sold; users ask for it once their wallet holds minBalance. */
function TierCard({
  tier,
  hasApi,
  onUpgrade,
  accessRequest,
}: {
  tier: Tier
  hasApi: boolean
  onUpgrade: () => void
  accessRequest: { minBalance: number } | null
}) {
  return (
    <div
      className={`flex flex-col rounded-2xl border p-5 ${
        tier.is_current ? "border-primary ring-1 ring-primary" : "border-border-light"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-clash text-lg font-semibold">{tier.name}</h3>
        {tier.is_current && (
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">Your plan</span>
        )}
      </div>
      <p className="mt-2 text-2xl font-bold">
        {tier.upgrade_price ? money(tier.upgrade_price.amount) : accessRequest ? "By request" : "Free"}
        {tier.upgrade_price && <span className="ml-1 text-sm font-normal text-muted-foreground">one time</span>}
        {!tier.upgrade_price && accessRequest && !tier.is_current && (
          <span className="mt-1 block text-sm font-normal text-muted-foreground">
            No fee. Needs {money(String(accessRequest.minBalance))} in your wallet.
          </span>
        )}
      </p>
      <ul className="mt-4 flex-1 space-y-2 text-sm">
        {tier.benefits.map((benefit) => (
          <li key={benefit} className="flex gap-2">
            <span className="text-success">✓</span>
            <span>{benefit}</span>
          </li>
        ))}
        {hasApi && !tier.benefits.some((b) => /api/i.test(b)) && (
          <li className="flex gap-2">
            <span className="text-success">✓</span>
            <span>Developer API access</span>
          </li>
        )}
      </ul>
      <div className="mt-5">
        {tier.can_upgrade ? (
          <button type="button" className="appBtn" onClick={onUpgrade}>
            Upgrade to {tier.name}
          </button>
        ) : tier.is_current && hasApi ? (
          <Link to="/account/developer" className="appOutlineBtn">
            Manage API tokens
          </Link>
        ) : accessRequest && !tier.is_current ? (
          <Link to="/account/developer" className="appBtn">
            Request API access
          </Link>
        ) : null}
      </div>
    </div>
  )
}

function ConfirmUpgrade({ tier, onClose, onDone }: { tier: Tier | null; onClose: () => void; onDone: () => void }) {
  const navigate = useNavigate()
  const { wallet, refreshWallet } = useApp()
  const { updateUser } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ message: string; fund?: boolean } | null>(null)

  if (!tier?.upgrade_price) return null

  const price = tier.upgrade_price
  const balance = toNumber(wallet?.balance)
  const short = balance < Number(price.amount)

  const confirm = async () => {
    setBusy(true)
    setError(null)
    try {
      const { user } = await tiersApi.upgrade(tier.tier)
      updateUser(user)
      await refreshWallet()
      toast.success(`You're now on ${tier.name}`)
      onDone()
    } catch (err) {
      const fund = err instanceof ApiError && err.code === "INSUFFICIENT_FUNDS"
      setError({ message: errorMessage(err, "Unable to upgrade"), fund })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={busy ? () => {} : onClose} width={440}>
      <ModalBody title={`Upgrade to ${tier.name}`} description="The price is taken from your wallet once. It isn't a subscription.">
        <dl className="space-y-2 rounded-xl border border-border-light p-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Price</dt>
            <dd className="font-semibold">{money(price.amount)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Wallet balance</dt>
            <dd className={short ? "font-semibold text-destructive" : "font-semibold"}>
              {wallet ? money(wallet.balance.amount) : "…"}
            </dd>
          </div>
        </dl>
        {(error?.fund || (short && wallet)) && (
          <p className="text-sm text-destructive">
            {error?.message ?? "Your balance is too low for this upgrade."}{" "}
            <button type="button" className="font-semibold underline" onClick={() => navigate("/account/wallet")}>
              Add funds
            </button>
          </p>
        )}
        {error && !error.fund && <p className="text-sm text-destructive">{error.message}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="appOutlineBtn w-auto!" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="appBtn w-auto!" onClick={confirm} disabled={busy || (short && !!wallet)}>
            {busy ? <Spinner /> : `Pay ${money(price.amount)}`}
          </button>
        </div>
      </ModalBody>
    </Modal>
  )
}
