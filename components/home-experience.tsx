'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { RecipeGrid } from '@/components/recipe-grid'
import { SiteNav, type RecipeFilter } from '@/components/site-nav'
import { CATEGORIES } from '@/lib/recipes'

export function HomeExperience({
  hero,
  featured,
  citable,
}: {
  hero: ReactNode
  featured: ReactNode
  citable?: ReactNode
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<RecipeFilter>('All')

  useEffect(() => {
    const applyHashFilter = () => {
      const slug = window.location.hash.slice(1)
      const category = CATEGORIES.find((entry) => entry.slug === slug)
      setFilter(category?.label ?? 'All')
    }

    applyHashFilter()
    window.addEventListener('hashchange', applyHashFilter)
    return () => window.removeEventListener('hashchange', applyHashFilter)
  }, [])

  return (
    <>
      <SiteNav
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
      />
      <main id="main-content" className="relative min-h-screen">
        <article id="maghreb-culinary-codex">
          {hero}
          {featured}
          <RecipeGrid query={query} filter={filter} onFilterChange={setFilter} />
          {citable}
        </article>
      </main>
    </>
  )
}
