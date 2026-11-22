import { useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { NotificationsTab } from "@/pages/app/settings/NotificationsTab"
import { ProfileTab } from "@/pages/app/settings/ProfileTab"
import { SecurityTab } from "@/pages/app/settings/SecurityTab"

const TABS = ["Profile", "Security", "Notifications"] as const
type Tab = (typeof TABS)[number]

export function SettingsPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>("Profile")

  // The route is behind <Protected>, so this only guards the type.
  if (!user) return null

  return (
    <div>
      <div className="acct-wrap py-5 md:py-10 2xl:py-12">
        <h2 className="title">Account settings</h2>
        <div className="mt-2 min-h-[80dvh] rounded bg-background py-3 md:mt-4 md:px-10 md:py-6 lg:mt-5 2xl:mt-6">
          <div className="mx-auto md:w-[95%]">
            <div className="no-scrollbar flex justify-stretch gap-1 overflow-x-auto border-b-border sm:gap-2 md:gap-8">
              {TABS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`relative w-full px-4 py-2 text-xs font-medium transition md:text-sm ${
                    tab === t ? "text-primary" : "text-muted-foreground hover:text-primary"
                  }`}
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  {tab === t && (
                    <span className="absolute inset-0 z-10 border-b border-b-primary md:border-b-2"></span>
                  )}
                  {t}
                </button>
              ))}
            </div>
            <div className="w-full py-2 md:py-4">
              {tab === "Profile" && <ProfileTab user={user} />}
              {tab === "Security" && <SecurityTab user={user} />}
              {tab === "Notifications" && <NotificationsTab />}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
