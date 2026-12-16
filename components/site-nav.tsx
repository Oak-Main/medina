'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Menu, Search, X } from 'lucide-react'
import { CATEGORIES, RECIPES, type Category } from '@/lib/recipes'
import { SITE_URL } from '@/lib/schema'
import type { WebMCPSubmitEvent } from '@/types/webmcp'

export type RecipeFilter = 'All' | Category

export function filterCodexRecipes(query: string, filter: RecipeFilter) {
  const normalizedQuery = query.trim().toLowerCase()
  return RECIPES.filter((recipe) => {
    const matchesFilter = filter === 'All' || recipe.category === filter
    const matchesQuery =
      !normalizedQuery ||
      recipe.name.toLowerCase().includes(normalizedQuery) ||
      recipe.region.toLowerCase().includes(normalizedQuery) ||
      recipe.category.toLowerCase().includes(normalizedQuery)
    return matchesFilter && matchesQuery
  })
}

export function SiteNav({
  query,
  onQueryChange,
  filter = 'All',
  onFilterChange,
}: {
  query: string
  onQueryChange: (value: string) => void
  filter?: RecipeFilter
  onFilterChange?: (value: RecipeFilter) => void
}) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const searchFormRef = useRef<HTMLFormElement>(null)
  const latestRef = useRef({ query, filter, onQueryChange, onFilterChange })

  useEffect(() => {
    latestRef.current = { query, filter, onQueryChange, onFilterChange }
  }, [query, filter, onQueryChange, onFilterChange])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMobileOpen(false)
      menuButtonRef.current?.focus()
    }
    const mediaQuery = window.matchMedia('(min-width: 1024px)')
    const onDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    mediaQuery.addEventListener('change', onDesktop)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      mediaQuery.removeEventListener('change', onDesktop)
    }
  }, [mobileOpen])

  useEffect(() => {
    const form = searchFormRef.current
    if (!form) return

    function handleNativeSubmit(rawEvent: SubmitEvent) {
      const event = rawEvent as WebMCPSubmitEvent
      event.preventDefault()

      const formData = new FormData(form!)
      const rawQuery = formData.get('q')
      const rawCategory = formData.get('category')
      const state = latestRef.current

      const nextQuery = typeof rawQuery === 'string' ? rawQuery.trim().slice(0, 80) : state.query
      const requestedCategory =
        typeof rawCategory === 'string' ? rawCategory.trim().toLowerCase() : ''
      const matchedCategory: RecipeFilter =
        CATEGORIES.find(
          (cat) =>
            cat.label.toLowerCase() === requestedCategory ||
            cat.slug.toLowerCase() === requestedCategory,
        )?.label ?? (requestedCategory === '' || requestedCategory === 'all' ? 'All' : state.filter)

      state.onQueryChange(nextQuery)
      state.onFilterChange?.(matchedCategory)

      if (event.agentInvoked && typeof event.respondWith === 'function') {
        const matches = filterCodexRecipes(nextQuery, matchedCategory)
        event.respondWith(
          Promise.resolve({
            site: SITE_URL,
            tool: 'search_maghreb_culinary_codex_recipes',
            query: nextQuery,
            category: matchedCategory,
            totalCatalogCount: RECIPES.length,
            matchCount: matches.length,
            markdownIndexUrl: `${SITE_URL}/recipes.md`,
            matches: matches.slice(0, 25).map((recipe) => ({
              id: recipe.id,
              name: recipe.name,
              region: recipe.region,
              category: recipe.category,
              minutes: recipe.minutes,
              url: `${SITE_URL}/recipes/${recipe.id}`,
              markdownUrl: `${SITE_URL}/recipes/${recipe.id}.md`,
            })),
          }),
        )
      }
    }

    form.addEventListener('submit', handleNativeSubmit)
    return () => form.removeEventListener('submit', handleNativeSubmit)
  }, [])

  const closeMobileMenu = () => setMobileOpen(false)

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-border bg-background/95 lg:bg-background/85 lg:backdrop-blur-xl'
          : 'border-b border-transparent bg-background/95 lg:bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 md:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/50 font-serif text-lg text-primary">
            ✳
          </span>
          <span className="hidden font-serif text-lg leading-none tracking-tight sm:block">
            The Maghreb
            <span className="block text-[0.68rem] uppercase tracking-[0.32em] text-muted-foreground">
              Culinary Codex
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {CATEGORIES.map((category) => (
            <a
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="group relative text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
            >
              {category.label}
              <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full group-focus-visible:w-full" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <form
            ref={searchFormRef}
            role="search"
            action="/"
            method="get"
            toolname="search_maghreb_culinary_codex_recipes"
            tooldescription="Search and filter the 120 published North African and related regional recipe records in The Maghreb Culinary Codex by keyword, city/region, or category locally in the browser with zero personal data collection."
            className="hidden items-center md:flex"
          >
            <label className="group relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary"
                aria-hidden="true"
              />
              <span className="sr-only">Search the codex</span>
              <input
                name="q"
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search 120 entries…"
                toolparamdescription="Optional search keyword matching recipe title, North African city or region (for example Fez, Tunis, Algiers, Tripoli, or Cairo), or category (max 80 characters)."
                className="h-10 w-52 rounded-full border border-border bg-card/60 pl-9 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:w-64 focus:border-primary/60 focus:ring-2 focus:ring-primary/20 lg:w-56"
              />
            </label>
            <input
              type="hidden"
              name="category"
              value={filter === 'All' ? '' : filter}
              toolparamdescription="Optional category filter: Street Food, Tagines & Stews, Sephardic Traditions, Condiments, or empty for All."
            />
          </form>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-controls="mobile-navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation" className="border-t border-border bg-background/98 px-5 py-5 lg:hidden">
          <nav className="mx-auto max-w-7xl" aria-label="Mobile primary">
            <label className="group relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary"
                aria-hidden="true"
              />
              <span className="sr-only">Search the codex</span>
              <input
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search 120 entries…"
                className="h-11 w-full rounded-full border border-border bg-card pl-9 pr-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
              />
            </label>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map((category) => (
                <a
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  onClick={closeMobileMenu}
                  className="rounded-lg border border-border px-3 py-3 text-sm text-foreground/85 transition-colors hover:border-primary/50 hover:text-primary"
                >
                  {category.label}
                </a>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
