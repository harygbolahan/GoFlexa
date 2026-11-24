import { useSearchParams } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { NotificationsTab } from "@/pages/app/settings/NotificationsTab"
import { ProfileTab } from "@/pages/app/settings/ProfileTab"
import { SecurityTab } from "@/pages/app/settings/SecurityTab"

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "security", label: "Security" },
  { id: "notifications", label: "Notifications" },
] as const
type Tab = (typeof TABS)[number]["id"]

/** /account/settings?tab=profile|security|notifications */
export function SettingsPage() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const requested = params.get("tab")
  const tab: Tab = TABS.some((t) => t.id === requested) ? (requested as Tab) : "profile"

  // The route is behind <Protected>, so this only guards the type.
  if (!user) return null

  return (
    <div>
      <h2 className="title">Account settings</h2>
      <div className="mt-2 min-h-[80dvh] rounded bg-background py-3 md:mt-4 md:px-10 md:py-6 lg:mt-5 2xl:mt-6">
        <div className="mx-auto md:w-[95%]">
          <div role="tablist" className="no-scrollbar flex justify-stretch gap-1 overflow-x-auto border-b-border sm:gap-2 md:gap-8">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setParams(t.id === "profile" ? {} : { tab: t.id }, { replace: true })}
                className={`relative w-full px-4 py-2 text-xs font-medium transition md:text-sm ${
                  tab === t.id ? "text-primary" : "text-muted-foreground hover:text-primary"
                }`}
                style={{ WebkitTapHighlightColor: "transparent" }}
              >
                {tab === t.id && <span className="absolute inset-0 z-10 border-b border-b-primary md:border-b-2"></span>}
                {t.label}
              </button>
            ))}
          </div>
          <div className="w-full py-2 md:py-4">
            {tab === "profile" && <ProfileTab user={user} />}
            {tab === "security" && <SecurityTab user={user} />}
            {tab === "notifications" && <NotificationsTab />}
          </div>
        </div>
      </div>
    </div>
  )
}
