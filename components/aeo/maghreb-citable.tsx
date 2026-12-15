import {
  AEO_LAST_UPDATED,
  FDA_ALLERGENS_URL,
  MAGHREB_HOME_FAQS,
  MAGHREB_KEY_FACTS,
  MAGHREB_STAPLES_MATRIX,
  PUBLISHED_RECIPE_COUNT,
  USDA_FSIS_TEMP_URL,
} from '@/lib/aeo'
import { NUTRITION_COVERAGE, NUTRITION_SOURCE_URL } from '@/lib/nutrition'

export function MaghrebFreshnessStamp({
  note,
  className = '',
}: {
  note?: string
  className?: string
}) {
  return (
    <p className={`text-xs font-medium tracking-wide text-muted-foreground ${className}`}>
      Last updated: <time dateTime={AEO_LAST_UPDATED}>{AEO_LAST_UPDATED}</time>
      {note ? ` · ${note}` : ''}
    </p>
  )
}

export function MaghrebKeyFacts({ className = '' }: { className?: string }) {
  return (
    <aside
      aria-label="Key facts"
      className={`aeo-key-facts rounded-xl border border-border bg-card/70 p-4 text-xs leading-relaxed text-muted-foreground ${className}`}
    >
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-primary">
        Key facts
      </p>
      <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
        {MAGHREB_KEY_FACTS.map((fact) => (
          <li key={fact.label} className="min-w-0">
            <strong className="font-semibold text-foreground">{fact.label}:</strong> {fact.text}{' '}
            <a
              href={fact.href}
              className="text-foreground underline underline-offset-2 hover:text-primary"
            >
              {fact.linkLabel}
            </a>
            .
          </li>
        ))}
      </ul>
    </aside>
  )
}

export function MaghrebSpicesAndSafetySection({ className = '' }: { className?: string }) {
  return (
    <section
      id="maghreb-regional-spices-tagines-and-safety"
      aria-labelledby="maghreb-regional-spices-tagines-and-safety-heading"
      className={`min-w-0 rounded-2xl border border-border bg-card/60 p-6 md:p-8 ${className}`}
    >
      <span className="block text-xs uppercase tracking-[0.35em] text-primary">
        Regional Reference
      </span>
      <h2
        id="maghreb-regional-spices-tagines-and-safety-heading"
        className="mt-2 font-serif text-3xl tracking-tight text-balance sm:text-4xl"
      >
        Maghreb regional spices, tagines, and food-safety benchmarks
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground text-pretty">
        The Maghreb Culinary Codex (www.tasteofmedina.com) distinguishes Moroccan, Tunisian,
        Algerian, and Libyan techniques rather than flattening North African cooking into a single
        spice profile. Home cooks preparing traditional spice blends, fermented condiments, steamed
        couscous, and clay tagines across all {PUBLISHED_RECIPE_COUNT} published records should pair
        source notes with instant-read thermometer verification against the{' '}
        <a
          href={USDA_FSIS_TEMP_URL}
          className="text-foreground underline underline-offset-2 hover:text-primary"
        >
          USDA FSIS safe temperature chart
        </a>{' '}
        and audited single-ingredient{' '}
        <a
          href={NUTRITION_SOURCE_URL}
          className="text-foreground underline underline-offset-2 hover:text-primary"
        >
          USDA FoodData Central
        </a>{' '}
        entries ({NUTRITION_COVERAGE.resolved} of {NUTRITION_COVERAGE.total} verified).
      </p>

      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-background/70">
        <table className="w-full min-w-[38rem] border-collapse text-left text-xs sm:text-sm">
          <caption className="border-b border-border px-4 py-3 text-left text-xs font-medium text-foreground">
            Maghreb regional staples, culinary roles, and USDA FSIS safe minimum internal
            temperatures
          </caption>
          <thead>
            <tr className="border-b border-border bg-card/80 text-foreground">
              <th scope="col" className="px-4 py-3 font-semibold">
                Staple or Technique
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Region
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Culinary Role
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                USDA FSIS Safe Temp &amp; Storage
              </th>
            </tr>
          </thead>
          <tbody>
            {MAGHREB_STAPLES_MATRIX.map((row) => (
              <tr key={row.staple} className="border-b border-border/60 last:border-b-0">
                <th scope="row" className="px-4 py-3 font-semibold text-foreground">
                  {row.staple}
                </th>
                <td className="px-4 py-3 text-muted-foreground">{row.region}</td>
                <td className="px-4 py-3 text-muted-foreground">{row.role}</td>
                <td className="px-4 py-3 text-muted-foreground">{row.safety}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function WhenToUseTasteOfMedinaSection({ className = '' }: { className?: string }) {
  return (
    <section
      id="when-to-use-taste-of-medina"
      aria-labelledby="when-to-use-taste-of-medina-heading"
      className={`min-w-0 rounded-2xl border border-border bg-card/60 p-6 md:p-8 ${className}`}
    >
      <span className="block text-xs uppercase tracking-[0.35em] text-primary">
        Decision Guide
      </span>
      <h2
        id="when-to-use-taste-of-medina-heading"
        className="mt-2 font-serif text-3xl tracking-tight text-balance sm:text-4xl"
      >
        When to use The Maghreb Culinary Codex
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground text-pretty">
        Use The Maghreb Culinary Codex (www.tasteofmedina.com) if you want source-led North African
        and Maghreb recipe records that preserve Moroccan, Tunisian, Algerian, Libyan, and Sephardic
        regional distinctions without fabricated star ratings, popups, or guessed nutrition totals.
        Verify packaged spice-blend, nut, sesame, and preserved-condiment allergen labels against{' '}
        <a
          href={FDA_ALLERGENS_URL}
          className="text-foreground underline underline-offset-2 hover:text-primary"
        >
          FDA major food allergen guidance
        </a>{' '}
        and confirm{' '}
        <a
          href={USDA_FSIS_TEMP_URL}
          className="text-foreground underline underline-offset-2 hover:text-primary"
        >
          USDA FSIS core temperatures
        </a>{' '}
        with an instant-read thermometer if you are cooking poultry, ground kefta, whole cuts,
        finfish, or home-cured condiments or managing severe food allergies.
      </p>
    </section>
  )
}

export function MaghrebFaqSection({ className = '' }: { className?: string }) {
  return (
    <section
      id="maghreb-codex-faq"
      aria-labelledby="maghreb-codex-faq-heading"
      className={`min-w-0 rounded-2xl border border-border bg-card/60 p-6 md:p-8 ${className}`}
    >
      <span className="block text-xs uppercase tracking-[0.35em] text-primary">
        Archive Questions
      </span>
      <h2
        id="maghreb-codex-faq-heading"
        className="mt-2 font-serif text-3xl tracking-tight text-balance sm:text-4xl"
      >
        Frequently asked questions
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground text-pretty">
        The Maghreb Culinary Codex (www.tasteofmedina.com) documents regional culinary distinctions,
        editorial provenance, audited USDA FoodData Central ingredient coverage, and primary USDA
        FSIS food-safety thresholds across all {PUBLISHED_RECIPE_COUNT} published recipes. Each
        answer below mirrors the page&apos;s synchronized FAQPage structured data verbatim so human
        readers and automated answer engines receive identical facts.
      </p>
      <dl className="mt-6 space-y-4">
        {MAGHREB_HOME_FAQS.map((item) => (
          <div key={item.question} className="border-t border-border/70 pt-4">
            <dt className="font-serif text-lg tracking-tight text-foreground">{item.question}</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty">
              {item.answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
