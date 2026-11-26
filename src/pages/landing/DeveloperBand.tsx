import { Link } from "react-router-dom"
import { Code2 } from "lucide-react"
import { devApiEnabled, usePublicConfig } from "@/lib/api/config"

export function DeveloperBand() {
  const config = usePublicConfig()
  if (!devApiEnabled(config)) return null
  return (
    <section className="bg-Linen px-4 py-16 lg:px-6 lg:py-20 dark:bg-Zeus">
      <div className="container mx-auto flex flex-col items-start justify-between gap-8 rounded-[32px] bg-RangoonGreen p-8 text-white lg:flex-row lg:items-center lg:p-14 dark:bg-Oil">
        <div className="max-w-2xl">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-PortlandOrange">
            <Code2 className="size-6" />
          </span>
          <h2 className="mt-5 font-clash text-3xl font-semibold lg:text-4xl">Building something? Use the API</h2>
          <p className="mt-3 text-base leading-7 text-white/75 lg:text-lg">
            Connect your own app or reseller panel to GoFlexa services through a documented REST API. Read the
            reference before you sign up; API access is requested from your account.
          </p>
        </div>
        <Link
          to="/developers"
          className="inline-flex h-13 shrink-0 items-center rounded-full bg-PortlandOrange px-7 text-base font-semibold text-white transition hover:bg-PortlandOrange/90"
        >
          View API docs
        </Link>
      </div>
    </section>
  )
}
