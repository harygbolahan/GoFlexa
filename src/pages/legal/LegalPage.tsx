import { Link } from "react-router-dom"
import { useBrand } from "@/lib/api/config"
import { LEGAL, LEGAL_UPDATED, type LegalDoc } from "@/pages/legal/content"

export type { LegalDoc }

const TABS: { doc: LegalDoc; to: string; label: string }[] = [
  { doc: "terms", to: "/terms-and-condition", label: "Terms & Conditions" },
  { doc: "privacy", to: "/privacy-policy", label: "Privacy Policy" },
  { doc: "refund", to: "/refund-policy", label: "Refund Policy" },
]

export function LegalPage({ doc }: { doc: LegalDoc }) {
  const brand = useBrand()
  const content = LEGAL[doc]
  const fill = (s: string) => s.replaceAll("{brand}", brand.name)

  return (
    <main className="bg-Linen pt-28 pb-16 lg:pt-36 lg:pb-24 dark:bg-Zeus">
      <div className="container mx-auto px-4 lg:px-6">
        <nav aria-label="Legal" className="mx-auto mb-8 flex max-w-3xl flex-wrap justify-center gap-2">
          {TABS.map((t) => (
            <Link
              key={t.doc}
              to={t.to}
              aria-current={t.doc === doc ? "page" : undefined}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                t.doc === doc
                  ? "bg-PortlandOrange text-white"
                  : "bg-white text-RangoonGreen hover:text-PortlandOrange dark:bg-RangoonGreen dark:text-white"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <article className="mx-auto max-w-3xl rounded-3xl bg-white p-6 sm:p-10 dark:bg-RangoonGreen">
          <h1 className="font-clash text-3xl font-semibold lg:text-5xl">{content.title}</h1>
          <p className="mt-2 text-sm font-medium text-StormDust dark:text-white/60">Last updated {LEGAL_UPDATED}</p>
          <p className="mt-5 text-base leading-7 text-StormDust lg:text-lg dark:text-white/75">{fill(content.summary)}</p>

          <div className="mt-10 space-y-9">
            {content.sections.map((section, i) => (
              <section key={section.title}>
                <h2 className="text-xl font-bold lg:text-2xl">
                  {i + 1}. {fill(section.title)}
                </h2>
                {section.text?.map((p) => (
                  <p key={p} className="mt-3 text-base leading-7 text-StormDust dark:text-white/75">
                    {fill(p)}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-7 text-StormDust marker:text-PortlandOrange dark:text-white/75">
                    {section.bullets.map((b) => (
                      <li key={b}>{fill(b)}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <section>
              <h2 className="text-xl font-bold lg:text-2xl">{content.sections.length + 1}. Contact us</h2>
              <p className="mt-3 text-base leading-7 text-StormDust dark:text-white/75">
                Questions about this page? Reach us here, or open a ticket from Support after you sign in.
              </p>
              <ul className="mt-3 space-y-1.5 text-base font-medium">
                {brand.email && (
                  <li>
                    Email:{" "}
                    <a className="text-PortlandOrange hover:underline" href={`mailto:${brand.email}`}>
                      {brand.email}
                    </a>
                  </li>
                )}
                {brand.telegram && (
                  <li>
                    Telegram:{" "}
                    <a className="text-PortlandOrange hover:underline" href={brand.telegram} target="_blank" rel="noreferrer">
                      {brand.telegramHandle ?? brand.telegram}
                    </a>
                  </li>
                )}
                {brand.whatsapp && (
                  <li>
                    WhatsApp:{" "}
                    <a className="text-PortlandOrange hover:underline" href={brand.whatsapp} target="_blank" rel="noreferrer">
                      Chat with us
                    </a>
                  </li>
                )}
                {!brand.email && !brand.telegram && !brand.whatsapp && (
                  <li>
                    <Link className="text-PortlandOrange hover:underline" to="/auth/sign-in">
                      Sign in to open a support ticket
                    </Link>
                  </li>
                )}
              </ul>
            </section>
          </div>
        </article>
      </div>
    </main>
  )
}
