import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  MaghrebFreshnessStamp,
  MaghrebKeyFacts,
  WhenToUseTasteOfMedinaSection,
} from '@/components/aeo/maghreb-citable'
import { DetailNav } from '@/components/recipe-detail/detail-nav'
import { RecipeCard } from '@/components/recipe-card'
import { SiteFooter } from '@/components/site-footer'
import { buildCategoryJsonLd, CATEGORY_CITABLE_NOTES } from '@/lib/aeo'
import { CATEGORIES, RECIPES } from '@/lib/recipes'
import { SITE_NAME, SITE_URL } from '@/lib/schema'

const STARTING_POINTS: Record<string, { note: string; ids: number[] }> = {
  'street-food': { note: 'Compare a filled pastry with potato fritters.', ids: [1, 3] },
  'tagines-stews': { note: 'Choose between a preserved-lemon chicken braise and tomato-sauce meatballs.', ids: [31, 33] },
  'sephardic-traditions': { note: 'Explore an egg dish alongside a spiced fish record.', ids: [61, 64] },
  condiments: { note: 'Compare a dried-chile paste with an herb marinade; each has its own ingredients and method.', ids: [91, 93] },
}

function getCategory(slug: string) {
  return CATEGORIES.find((category) => category.slug === slug)
}

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const category = getCategory(slug)
  if (!category) return {}

  const url = `${SITE_URL}/categories/${category.slug}`
  const description = `${category.label} recipe records in The Maghreb Culinary Codex, a source-led North African and related regional food archive.`

  return {
    title: `${category.label} recipes`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${category.label} recipes`,
      description,
      type: 'website',
      url,
      siteName: SITE_NAME,
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${category.label} recipes`,
      description,
      images: ['/opengraph-image'],
    },
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = getCategory(slug)
  if (!category) notFound()

  const recipes = RECIPES.filter((recipe) => recipe.category === category.label)
  const jsonLd = buildCategoryJsonLd(category, recipes)
  const categoryNote = CATEGORY_CITABLE_NOTES[category.slug]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <DetailNav />
      <main id="main-content" className="relative min-h-screen">
        <article id={category.slug} className="mx-auto max-w-7xl px-5 pb-24 pt-36 md:px-8">
          <header>
            <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
              <Link href="/" className="underline underline-offset-2 hover:text-primary">
                The Codex
              </Link>{' '}
              <span aria-hidden="true">/</span> {category.label}
            </nav>
            <p className="mt-10 text-xs uppercase tracking-[0.4em] text-primary">{category.note}</p>
            <MaghrebFreshnessStamp className="mt-2" note={`${recipes.length} published records`} />
            <h1 className="mt-3 font-serif text-4xl tracking-tight text-balance sm:text-5xl">
              {category.label}
            </h1>
            <p className="aeo-bluf mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
              The Maghreb Culinary Codex (www.tasteofmedina.com) documents {recipes.length}{' '}
              source-led {category.label.toLowerCase()} records from North African and related
              regional food traditions. Use each entry&apos;s source attributions, allergen checks,
              and USDA FSIS safety notes alongside your own kitchen judgment.
            </p>

            <MaghrebKeyFacts className="mt-6" />
          </header>

          <aside className="mt-8 rounded-xl border border-border bg-card p-5" aria-labelledby="starting-points">
            <h2 id="starting-points" className="font-serif text-2xl">Where to start</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{STARTING_POINTS[category.slug].note}</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              {STARTING_POINTS[category.slug].ids.map((id) => {
                const recipe = recipes.find((entry) => entry.id === id)
                if (!recipe) return null
                return <li key={id}><Link href={`/recipes/${id}`} className="inline-flex min-h-6 items-center text-primary underline underline-offset-4">{recipe.name}</Link></li>
              })}
            </ul>
          </aside>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:gap-6">
            {recipes.map((recipe, index) => (
              <RecipeCard key={recipe.id} recipe={recipe} eager={index < 2} />
            ))}
          </div>

          <div className="mt-20 space-y-8">
            {categoryNote ? (
              <section
                id={`${category.slug}-regional-guide`}
                aria-labelledby={`${category.slug}-regional-guide-heading`}
                className="rounded-2xl border border-border bg-card/60 p-6 md:p-8"
              >
                <span className="block text-xs uppercase tracking-[0.35em] text-primary">
                  Category Scope
                </span>
                <h2
                  id={`${category.slug}-regional-guide-heading`}
                  className="mt-2 font-serif text-3xl tracking-tight text-balance"
                >
                  {categoryNote.heading}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground text-pretty">
                  {categoryNote.lead}
                </p>
              </section>
            ) : null}
            <WhenToUseTasteOfMedinaSection />
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  )
}
