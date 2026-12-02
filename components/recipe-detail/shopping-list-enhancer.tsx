'use client'

import { useEffect } from 'react'
import { enhanceShoppingList, type ShoppingShape } from '@/lib/shopping-list-dom'

/**
 * Mounts the tickable shopping list on a recipe's ingredient list. It renders
 * nothing of its own; lib/shopping-list-dom.ts decorates the list that is
 * already on the page, and undoes everything when this unmounts.
 *
 * recipeKey is the recipe's id, so a visitor's ticks survive a slug change and
 * are never derived from the address.
 */
export function ShoppingListEnhancer({
  recipeKey,
  title,
  target,
  shape,
}: {
  recipeKey: string
  title: string
  /** CSS selector for the element holding the ingredient list. */
  target: string
  shape: ShoppingShape
}) {
  useEffect(() => {
    // Returns null when the page has no ingredient list of the expected shape,
    // in which case there is nothing to undo.
    const dispose = enhanceShoppingList({ root: document.querySelector(target), shape, recipeKey, title })
    return () => dispose?.()
  }, [recipeKey, title, target, shape])
  return null
}
