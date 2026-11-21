import { useEffect, useLayoutEffect, useState } from "react"
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { AppProvider } from "@/context/AppContext"
import { AuthProvider, useAuth } from "@/context/AuthContext"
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
import { OtpVerificationPage } from "@/pages/auth/OtpVerificationPage"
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
import { ProxyPage } from "@/pages/app/ProxyPage"
import { WalletPage } from "@/pages/app/WalletPage"
import { OrdersPage } from "@/pages/app/OrdersPage"
import { AdsPage } from "@/pages/app/AdsPage"
import { CheckoutPage } from "@/pages/app/CheckoutPage"
import { MerchantsPage } from "@/pages/app/MerchantsPage"
import { SellPage } from "@/pages/app/SellPage"
import { ReferralPage } from "@/pages/app/ReferralPage"
import { SettingsPage } from "@/pages/app/SettingsPage"
import { SupportPage } from "@/pages/app/SupportPage"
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

/** Marks <html> as `app-v3` while the dashboard / auth screens are mounted (see index.css). */
function V3Scope() {
  useLayoutEffect(() => {
    document.documentElement.classList.add("app-v3")
    return () => document.documentElement.classList.remove("app-v3")
  }, [])
  return <Outlet />
}

/** Redirects signed-in users away from sign-in / sign-up / forgot-password. */
function PublicOnly() {
  const { user } = useAuth()
  return user ? <Navigate to="/home" replace /> : <Outlet />
}

/** Gates the dashboard behind a session. */
function Protected() {
  const { user } = useAuth()
  return user ? <Outlet /> : <Navigate to="/auth/sign-in" replace />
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

              {/* Authentication Routes */}
              <Route element={<PublicOnly />}>
                <Route path="/auth/sign-in" element={<SignInPage />} />
                <Route path="/auth/sign-up" element={<SignUpPage />} />
                <Route
                  path="/auth/forgot-password"
                  element={<ForgotPasswordPage />}
                />
              </Route>
              <Route path="/auth/enter-otp" element={<OtpVerificationPage />} />
              <Route
                path="/auth/enter-forgot-otp/:email"
                element={<OtpVerificationPage />}
              />
              <Route
                path="/auth/password-reset-success"
                element={<SuccessPage />}
              />
              <Route path="/auth/sign-up-success" element={<SuccessPage />} />
              <Route path="/auth/success" element={<SuccessPage />} />

              {/* Dashboard (requires a session) */}
              <Route element={<Protected />}>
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
                  <Route path="/giftcards" element={<GiftcardsPage />} />
                  <Route path="/verification" element={<PremiumPage />} />
                  <Route path="/esim" element={<EsimPage />} />
                  <Route path="/esim/compatibility" element={<EsimCompatibilityPage />} />
                  <Route path="/sim" element={<SimPage />} />
                  <Route path="/proxy" element={<ProxyPage />} />
                  <Route path="/account/wallet" element={<WalletPage />} />
                  <Route path="/my-ads" element={<AdsPage />} />
                  <Route path="/referral" element={<ReferralPage />} />
                </Route>
                <Route
                  element={
                    <ProductModalProvider>
                      <AppLayout variant="plain" />
                    </ProductModalProvider>
                  }
                >
                  <Route path="/my-purchase" element={<OrdersPage />} />
                  <Route path="/merchants" element={<MerchantsPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/seller/:id" element={<SellerPage />} />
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
                  <Route
                    path="/account/account-setting"
                    element={<SettingsPage />}
                  />
                  <Route path="/account/support" element={<SupportPage />} />
                </Route>
                <Route
                  path="/orders"
                  element={<Navigate to="/my-purchase" replace />}
                />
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
