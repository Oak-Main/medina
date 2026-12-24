import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AnswerLedArticle } from '@/components/recipe-detail/answer-led-article'
import { ANSWER_LED_RECIPES } from '@/lib/answer-led'
import { RECIPES } from '@/lib/recipes'
import { getRecipeDetail } from '@/lib/recipe-details'
import { getPacket } from '@/lib/packet-bundle';
import { renderPacketArticle } from '@/lib/packet-render';
import { recipeSeoDescription, recipeSeoTitle } from '@/lib/seo'
import { USDA_FSIS_TEMP_URL } from '@/lib/aeo'
import { buildRecipeJsonLd, recipeUrl, SITE_NAME } from '@/lib/schema'
import { DetailNav } from '@/components/recipe-detail/detail-nav'
import { RecipeHero } from '@/components/recipe-detail/recipe-hero'
import { IngredientsPanel } from '@/components/recipe-detail/ingredients-panel'
import { MethodPanel } from '@/components/recipe-detail/method-panel'
import { NoteCallout } from '@/components/recipe-detail/note-callout'
import { KitchenNote } from '@/components/recipe-detail/chefs-note'
import { ShopModule } from '@/components/recipe-detail/shop-module'
import { SourcesPanel } from '@/components/recipe-detail/sources-panel'
import { RecipeProvenance } from '@/components/recipe-detail/recipe-provenance'
import { PrintRecipeButton } from '@/components/recipe-detail/print-button'
import { RecipeCard } from '@/components/recipe-card'
import { SiteFooter } from '@/components/site-footer'

export function generateStaticParams() {
  return RECIPES.map((r) => ({ id: String(r.id) }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const recipe = RECIPES.find((r) => r.id === Number(id))
  const detail = getRecipeDetail(Number(id))
  if (!recipe || !detail) return {}

  const title = recipeSeoTitle(recipe)
  const description = recipeSeoDescription(recipe)
  const url = recipeUrl(recipe.id)
  const edition = ANSWER_LED_RECIPES[recipe.id]

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: 'article',
      url,
      siteName: SITE_NAME,
      locale: 'en_US',
      images: [
        {
          url: recipe.image,
          alt: edition ? `${recipe.name} (${edition.cuisine})` : `${recipe.name}, a ${recipe.category.toLowerCase()} dish from ${recipe.region}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [recipe.image],
    },
  }
}

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const recipe = RECIPES.find((r) => r.id === Number(id))
  const detail = getRecipeDetail(Number(id))

  if (!recipe || !detail) notFound()

  // These reviewed IDs have a different formulation in the legacy packet bundle.
  // Select the canonical source before rendering any instructions or structured data.
  const edition = ANSWER_LED_RECIPES[recipe.id]
  if (edition) {
    return (
      <>
        <DetailNav />
        <main id="main-content" className="relative min-h-screen">
          <div className="mx-auto max-w-3xl px-5 py-10 md:px-8">
            <AnswerLedArticle recipe={recipe} detail={detail} edition={edition} />
          </div>
        </main>
        <SiteFooter />
      </>
    )
  }

  // Recipe Finalz presentation-packet rollout (markup contract v1)
  const packet = getPacket(id)
  if (packet) {
    const html = renderPacketArticle(packet, recipe.image)
    return (
      <>
        <DetailNav />
        <main id="main-content" className="relative min-h-screen">
          <div className="mx-auto max-w-3xl px-5 py-10 md:px-8" dangerouslySetInnerHTML={{ __html: html }} />
        </main>
        <SiteFooter />
      </>
    )
  }

  const related = RECIPES.filter(
    (r) => r.category === recipe.category && r.id !== recipe.id,
  ).slice(0, 4)

  const jsonLd = buildRecipeJsonLd(recipe, detail)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\u003c') }}
      />
      <DetailNav />
      <main id="main-content" className="relative min-h-screen">
        <article id={`recipe-${recipe.id}`}>
          <RecipeHero recipe={recipe} detail={detail} />

          <div className="mx-auto flex max-w-7xl justify-end px-5 pt-6 md:px-8" data-print-hidden>
            <PrintRecipeButton />
          </div>

          <div
            role="region"
            aria-label="Recipe ingredients and method"
            className="relative mx-auto max-w-7xl px-5 py-16 md:px-8"
          >
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="space-y-14">
                <div id="ingredients" className="scroll-mt-24"><IngredientsPanel detail={detail} /></div>
                <div id="method" className="scroll-mt-24"><MethodPanel detail={detail} /></div>
                <NoteCallout detail={detail} />
                <KitchenNote detail={detail} />
                <RecipeProvenance detail={detail} />
                <section
                  id="food-safety-and-provenance"
                  aria-labelledby="food-safety-and-provenance-heading"
                  className="rounded-xl border border-border bg-card/60 p-5"
                >
                  <h2
                    id="food-safety-and-provenance-heading"
                    className="font-serif text-2xl tracking-tight"
                  >
                    Food safety &amp; allergen verification
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    This recipe record is published by The Maghreb Culinary Codex
                    (www.tasteofmedina.com), operated by Oak and Main Developers LLC, with zero
                    fabricated star ratings. Verify packaged spice-blend, nut, sesame, and dairy
                    allergen labels and confirm{' '}
                    <a
                      href={USDA_FSIS_TEMP_URL}
                      className="text-foreground underline underline-offset-2 hover:text-primary"
                    >
                      USDA FSIS safe minimum internal temperatures
                    </a>{' '}
                    (165°F / 74°C poultry and reheating, 160°F / 71°C ground meat, 145°F / 63°C
                    whole cuts and finfish, &lt;=40°F / 4°C cold holding) with an instant-read
                    thermometer.
                  </p>
                </section>
              </div>

              <aside className="space-y-8 lg:border-l lg:border-border lg:pl-8" aria-label="Recipe sources and resources">
                <ShopModule recipe={recipe} detail={detail} />
                <SourcesPanel
                  crossRefCodes={detail.crossRefCodes}
                  finalizedSources={detail.finalizedSources}
                />
              </aside>
            </div>
          </div>

          {related.length > 0 && (
            <section
              id="related-category-recipes"
              data-aeo-interactive="true"
              className="relative mx-auto max-w-7xl border-t border-border px-5 py-16 md:px-8"
            >
              <p className="text-xs uppercase tracking-[0.4em] text-primary">Keep exploring</p>
              <h2 className="mt-3 font-serif text-3xl tracking-tight text-balance sm:text-4xl">
                More from {recipe.category}
              </h2>
              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:gap-6">
                {related.map((relatedRecipe) => (
                  <RecipeCard key={relatedRecipe.id} recipe={relatedRecipe} />
                ))}
              </div>
            </section>
          )}
        </article>
      </main>

      <SiteFooter />
    </>
  )
}
