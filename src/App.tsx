import { useEffect, useLayoutEffect, useState } from "react"
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
  useParams,
} from "react-router-dom"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { AppProvider } from "@/context/AppContext"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { Protected, PublicOnly } from "@/components/auth/SessionGate"
import { MobileAppModal } from "@/components/MobileAppModal"
import { LandingHeader } from "@/pages/landing/LandingHeader"
import { Hero } from "@/pages/landing/Hero"
import { Features } from "@/pages/landing/Features"
import { HowItWorks } from "@/pages/landing/HowItWorks"
import { WhyUs } from "@/pages/landing/WhyUs"
import { MerchantBanner } from "@/pages/landing/MerchantBanner"
import { ExploreBanner } from "@/pages/landing/ExploreBanner"
import { LandingFooter } from "@/pages/landing/LandingFooter"

// Authentication Pages
import { SignInPage } from "@/pages/auth/SignInPage"
import { SignUpPage } from "@/pages/auth/SignUpPage"
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage"
import { VerifyEmailPage } from "@/pages/auth/VerifyEmailPage"
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage"
import { TwoFactorPage } from "@/pages/auth/TwoFactorPage"
import { SuccessPage } from "@/pages/auth/SuccessPage"

// Internal App Shell and Pages
import { AppLayout } from "@/components/app/AppLayout"
import { HomePage as InternalHomePage } from "@/pages/app/HomePage"
import { ProductModalProvider } from "@/components/app/ProductModal"
import { MarketplacePage } from "@/pages/app/MarketplacePage"
import { SmsServicePage } from "@/pages/app/SmsServicePage"
import { BoostPage } from "@/pages/app/BoostPage"
import { VirtualCardPage } from "@/pages/app/VirtualCardPage"
import { GiftcardsPage } from "@/pages/app/GiftcardsPage"
import { PremiumPage } from "@/pages/app/PremiumPage"
import { EsimPage } from "@/pages/app/EsimPage"
import { EsimCompatibilityPage } from "@/pages/app/EsimCompatibilityPage"
import { SimPage } from "@/pages/app/SimPage"
import { TutorialsPage } from "@/pages/app/TutorialsPage"
import { LogsPage } from "@/pages/app/LogsPage"
import { ProxyPage } from "@/pages/app/ProxyPage"
import { ServiceGate } from "@/pages/app/soon/ServiceGate"
import { WalletPage } from "@/pages/app/WalletPage"
import { OrdersPage } from "@/pages/app/OrdersPage"
import { AdsPage } from "@/pages/app/AdsPage"
import { CheckoutPage } from "@/pages/app/CheckoutPage"
import { MerchantsPage } from "@/pages/app/MerchantsPage"
import { SellPage } from "@/pages/app/SellPage"
import { ReferralPage } from "@/pages/app/ReferralPage"
import { SettingsPage } from "@/pages/app/SettingsPage"
import { SupportPage } from "@/pages/app/SupportPage"
import { ProfilePage } from "@/pages/app/ProfilePage"
import { DeveloperPage } from "@/pages/app/DeveloperPage"
import { LevelsPage } from "@/pages/app/LevelsPage"
import { DevelopersPage } from "@/pages/developers/DevelopersPage"
import { SellerPage } from "@/pages/app/SellerPage"
import { BecomeMerchantContent } from "@/pages/landing/BecomeMerchantContent"
import { PrivacyContent } from "@/pages/landing/PrivacyContent"
import { TermsPage } from "@/pages/TermsPage"

/** Scrolls to the `#hash` target (or the top) when a marketing page mounts. */
function useHashScroll() {
  const { hash, pathname } = useLocation()
  useEffect(() => {
    if (!hash) return void window.scrollTo(0, 0)
    const el = document.getElementById(hash.slice(1))
    if (el) el.scrollIntoView()
  }, [hash, pathname])
}

/** Public marketing shell: floating header + footer around the page body. */
function SiteShell({
  active,
  children,
}: {
  active: "home" | "merchant" | null
  children: (openApp: () => void) => React.ReactNode
}) {
  const [appModalOpen, setAppModalOpen] = useState(false)
  const openApp = () => setAppModalOpen(true)
  useHashScroll()

  return (
    <div>
      <section>
        <LandingHeader onOpenApp={openApp} active={active} />
        {children(openApp)}
        <LandingFooter onOpenApp={openApp} />
      </section>
      <MobileAppModal
        isOpen={appModalOpen}
        onClose={() => setAppModalOpen(false)}
      />
    </div>
  )
}

function LandingPage() {
  return (
    <SiteShell active="home">
      {(openApp) => (
        <main className="overflow-hidden">
          <Hero onOpenApp={openApp} />
          <Features />
          <HowItWorks />
          <WhyUs />
          <MerchantBanner />
          <ExploreBanner />
        </main>
      )}
    </SiteShell>
  )
}

function BecomeMerchantPage() {
  return (
    <SiteShell active="merchant">
      {() => (
        <main className="overflow-hidden">
          <BecomeMerchantContent />
        </main>
      )}
    </SiteShell>
  )
}

function PrivacyPage() {
  return <SiteShell active={null}>{() => <PrivacyContent />}</SiteShell>
}

/** A redirect that keeps the query string (e.g. ?tab=security, ?order=…). */
function Redirect({ to }: { to: string }) {
  const { search } = useLocation()
  return <Navigate to={to + search} replace />
}

/** Your own seller link from the old template goes to your profile; others stay on the marketplace mock. */
function SellerRoute() {
  const { id } = useParams()
  const { user } = useAuth()
  if (user && id === user.uuid) return <Navigate to="/account" replace />
  return <SellerPage />
}

/** Marks <html> as `app-v3` while the dashboard / auth screens are mounted (see index.css). */
function V3Scope() {
  useLayoutEffect(() => {
    document.documentElement.classList.add("app-v3")
    return () => document.documentElement.classList.remove("app-v3")
  }, [])
  return <Outlet />
}

export function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <ToastContainer />
          <Routes>
            {/* Public Landing Page */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/become-a-merchant" element={<BecomeMerchantPage />} />
            <Route path="/privacy-policy" element={<PrivacyPage />} />

            <Route element={<V3Scope />}>
              <Route path="/terms-and-condition" element={<TermsPage />} />
              {/* Public API reference: readable before signing up. */}
              <Route path="/developers" element={<DevelopersPage />} />

              {/* Authentication Routes */}
              <Route element={<PublicOnly />}>
                <Route path="/auth/sign-in" element={<SignInPage />} />
                <Route path="/auth/sign-up" element={<SignUpPage />} />
                <Route
                  path="/auth/forgot-password"
                  element={<ForgotPasswordPage />}
                />
                <Route path="/auth/two-factor" element={<TwoFactorPage />} />
              </Route>
              <Route
                path="/auth/enter-forgot-otp/:email"
                element={<ResetPasswordPage />}
              />
              <Route
                path="/auth/password-reset-success"
                element={<SuccessPage />}
              />


              {/* Signed-in routes */}
              <Route element={<Protected />}>
                <Route path="/auth/enter-otp" element={<VerifyEmailPage />} />
                <Route path="/auth/sign-up-success" element={<SuccessPage />} />
                <Route path="/auth/success" element={<SuccessPage />} />

                <Route
                  element={
                    <ProductModalProvider>
                      <AppLayout />
                    </ProductModalProvider>
                  }
                >
                  <Route path="/home" element={<InternalHomePage />} />
                  <Route path="/marketplace" element={<MarketplacePage />} />
                  <Route path="/sms-service" element={<SmsServicePage />} />
                  <Route path="/boost" element={<BoostPage />} />
                  <Route path="/virtual-card" element={<VirtualCardPage />} />
                  <Route
                    path="/giftcards"
                    element={
                      <ServiceGate service="giftcards">
                        <GiftcardsPage />
                      </ServiceGate>
                    }
                  />
                  <Route path="/verification" element={<PremiumPage />} />
                  <Route
                    path="/esim"
                    element={
                      <ServiceGate service="esim">
                        <EsimPage />
                      </ServiceGate>
                    }
                  />
                  <Route
                    path="/esim/compatibility"
                    element={
                      <ServiceGate service="esim" allowWhileSoon>
                        <EsimCompatibilityPage />
                      </ServiceGate>
                    }
                  />
                  <Route path="/sim" element={<SimPage />} />
                  <Route path="/tutorials" element={<TutorialsPage />} />
                  <Route path="/logs" element={<LogsPage />} />
                  <Route
                    path="/proxy"
                    element={
                      <ServiceGate service="proxy">
                        <ProxyPage />
                      </ServiceGate>
                    }
                  />
                  <Route path="/account/wallet" element={<WalletPage />} />
                  <Route path="/my-ads" element={<AdsPage />} />
                  <Route path="/referral" element={<ReferralPage />} />
                  <Route path="/my-purchase" element={<OrdersPage />} />
                  <Route path="/account" element={<ProfilePage />} />
                  <Route path="/account/settings" element={<SettingsPage />} />
                  <Route path="/account/levels" element={<LevelsPage />} />
                  <Route path="/account/developer" element={<DeveloperPage />} />
                  <Route path="/account/support" element={<SupportPage />} />
                </Route>
                <Route
                  element={
                    <ProductModalProvider>
                      <AppLayout variant="plain" />
                    </ProductModalProvider>
                  }
                >
                  <Route path="/merchants" element={<MerchantsPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/seller/:id" element={<SellerRoute />} />
                </Route>
                <Route
                  element={
                    <ProductModalProvider>
                      <AppLayout variant="header" />
                    </ProductModalProvider>
                  }
                >
                  <Route
                    path="/account/sell-your-account"
                    element={<SellPage />}
                  />
                </Route>
                {/* Old addresses, kept so saved links still work. */}
                <Route
                  path="/account/account-setting"
                  element={<Redirect to="/account/settings" />}
                />
                <Route path="/account/upgrade" element={<Redirect to="/account/levels" />} />
                <Route path="/account/plans" element={<Redirect to="/account/levels" />} />
                <Route path="/orders" element={<Redirect to="/my-purchase" />} />
                <Route
                  path="/premium"
                  element={<Navigate to="/verification" replace />}
                />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  )
}

export default App
