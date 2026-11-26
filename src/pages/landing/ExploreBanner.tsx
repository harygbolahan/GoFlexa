import { Link } from "react-router-dom"
import { useBrand } from "@/lib/api/config"

export function ExploreBanner() {
  const brand = useBrand()
  return (
    <section className="bg-white px-4 py-16 lg:px-6 lg:py-24 dark:bg-RangoonGreen">
      <div className="container mx-auto rounded-[32px] bg-PortlandOrange px-6 py-14 text-center text-white lg:px-16 lg:py-20">
        <h2 className="mx-auto max-w-3xl font-clash text-3xl font-semibold lg:text-5xl">
          Create your {brand.name} account and place your first order today
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-white/85 lg:text-lg">
          It takes a minute to sign up, and your wallet works across every service.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/auth/sign-up"
            className="inline-flex h-13 items-center rounded-full bg-white px-8 text-base font-semibold text-RangoonGreen transition hover:bg-white/90"
          >
            Get started
          </Link>
          <Link
            to="/auth/sign-in"
            className="inline-flex h-13 items-center rounded-full border border-white/60 px-8 text-base font-semibold text-white transition hover:bg-white/10"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
  )
}
