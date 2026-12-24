import Image from 'next/image'
import { Flame } from 'lucide-react'
import { AEO_LAST_UPDATED } from '@/lib/aeo'
import type { Recipe } from '@/lib/recipes'
import type { RecipeDetail } from '@/lib/recipe-details'
import { QuickFacts } from './quick-facts'

export function RecipeHero({ recipe, detail }: { recipe: Recipe; detail: RecipeDetail }) {
  return (
    <header className="relative grid min-h-[70svh] grid-cols-1 pt-20 lg:grid-cols-2 lg:pt-0">
      <div className="relative z-10 flex flex-col justify-center gap-5 px-5 py-8 md:px-12 lg:py-24 lg:pl-16 xl:pl-24">
        <p className="flex items-center gap-3 text-xs uppercase tracking-[0.4em] text-primary">
          <span className="h-px w-10 bg-primary" />
          {recipe.category}
        </p>

        <h1 className="font-serif text-4xl leading-[1.02] tracking-tight text-balance sm:text-5xl">
          {recipe.name}
        </h1>

        <p className="aeo-bluf max-w-md text-base leading-relaxed text-muted-foreground text-pretty">
          {detail.originStatus}
        </p>

        <p className="rpc-meta">
          {detail.finalizedSources?.length
            ? `Sources consulted: ${detail.finalizedSources.join(' · ')} · `
            : null}
          Last updated: <time dateTime={AEO_LAST_UPDATED}>{AEO_LAST_UPDATED}</time>
        </p>

        <QuickFacts
          facts={[
            { label: 'Time', value: detail.timeText },
            { label: 'Yield', value: detail.yieldText },
            { label: 'Region', value: recipe.region },
          ]}
        />

        <nav aria-label="Page navigation" className="flex flex-wrap gap-2" data-print-hidden>
          <a
            href="#ingredients"
            className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            Jump to recipe
          </a>
          <a
            href="#method"
            className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-semibold hover:border-primary/50"
          >
            Method
          </a>
        </nav>
      </div>

      <div className="relative min-h-[42svh] overflow-hidden border-y border-border lg:order-first lg:min-h-[70svh] lg:border-y-0 lg:border-r">
        <Image
          src={recipe.image || '/placeholder.svg'}
          alt={`${recipe.name}, a ${recipe.category.toLowerCase()} dish from ${recipe.region}`}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
          className="object-cover"
        />
        <div className="grain absolute inset-0 opacity-40" aria-hidden="true" />
        <div
          className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-background/90"
          aria-hidden="true"
        />
        <span className="absolute left-5 top-5 rounded-full bg-background/70 px-3 py-1.5 font-mono text-xs tracking-widest text-primary backdrop-blur-sm">
          №{String(recipe.id).padStart(3, '0')}
        </span>
        <div className="absolute right-5 top-5 rounded-full bg-background/70 px-2.5 py-1.5 backdrop-blur-sm">
          <div className="flex gap-1" aria-hidden="true">
            {[1, 2, 3].map((level) => (
              <Flame
                key={level}
                className={`h-3.5 w-3.5 ${level <= recipe.heat ? 'text-accent' : 'text-muted-foreground/30'}`}
                fill={level <= recipe.heat ? 'currentColor' : 'none'}
              />
            ))}
          </div>
          <span className="sr-only">Heat level {recipe.heat} of 3</span>
        </div>
      </div>
    </header>
  )
}
