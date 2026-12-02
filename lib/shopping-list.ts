/**
 * Shopping-list rules — the pure half.
 *
 * Everything here is a function of its arguments: no `window`, no DOM, no
 * storage, so tests/shopping-list.test.mjs can run it in plain node the way
 * tests/answer-led-shop.mjs runs the affiliate rules. The DOM half lives in
 * lib/shopping-list-dom.ts.
 *
 * A tick is keyed by the ingredient LINE as the recipe writes it, not by its
 * position: a correction to one line ("125 g" put right to "225 g") then drops
 * that line's tick, where a position key would quietly move the tick onto
 * whatever line now sits at that index.
 */

export const SHOPPING_PREFIX = 'medina-shopping:'

/** The group heading a shopper is shown. 88 of the 106 packets put their lines
 *  under a group titled just "Ingredients" (81 have that one group and nothing
 *  else), which says nothing a shopper needs under "Shopping list — …"; that
 *  heading, and only that one, is treated as none. A real sub-heading ("The
 *  filling", "The casings") is kept as written. */
export function groupName(raw: string | null | undefined): string {
  const name = (raw ?? '').replace(/\s+/g, ' ').trim()
  return /^(ingredients?|ingredient list)$/i.test(name) ? '' : name
}

/**
 * Split a recipe's flat ingredient list into its groups. A 'group' entry opens
 * a new group; 'item' entries join the group open at that point. Items before
 * the first heading — or a recipe with no headings at all — form a group with
 * no name. Order is kept exactly as written.
 *
 * This lives here, not in the component that renders it: the first version of
 * it lived there, created its "leading" group at index -1 and so rendered no
 * groups at all, and nothing but a browser caught it.
 */
export function groupIngredients<T extends { type: string; text: string }>(
  entries: readonly T[],
): { name: string | null; items: Extract<T, { type: 'item' }>[] }[] {
  type Group = { name: string | null; items: Extract<T, { type: 'item' }>[] }
  const groups: Group[] = []
  let current: Group | null = null
  for (const entry of entries) {
    if (entry.type === 'group') {
      current = { name: entry.text, items: [] }
      groups.push(current)
      continue
    }
    if (!current) {
      current = { name: null, items: [] }
      groups.push(current)
    }
    current.items.push(entry as Extract<T, { type: 'item' }>)
  }
  return groups
}

export type ShoppingGroup = {
  /** The recipe's own heading for the group ("The filling"), or '' when it has none. */
  name: string
  /** Ingredient lines exactly as the recipe lists them, in recipe order. */
  lines: readonly string[]
}

/** The localStorage key for one recipe's ticks. Callers pass the recipe's id,
 *  never its address, so the ticks survive a slug change. */
export function shoppingKey(recipeKey: string): string {
  return `${SHOPPING_PREFIX}${recipeKey}`
}

/** The lines ticked for a recipe, from whatever storage held. Anything that is
 *  not a JSON list of non-empty strings reads as "nothing ticked": a corrupt or
 *  hand-edited value must not take the page down, and must not tick a line. */
export function parseTicks(raw: string | null | undefined): string[] {
  if (typeof raw !== 'string' || !raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((line): line is string => typeof line === 'string' && line.trim().length > 0)
  } catch {
    return []
  }
}

/** The ticked lines after one line is ticked or unticked. Order is kept: ticking
 *  a line that is already ticked changes nothing, rather than moving it. */
export function toggled(ticks: readonly string[], line: string, checked: boolean): string[] {
  if (checked) return ticks.includes(line) ? [...ticks] : [...ticks, line]
  return ticks.filter((t) => t !== line)
}

/** What is still to buy across every group. */
export function remainingLines(groups: readonly ShoppingGroup[], ticks: readonly string[]): string[] {
  const done = new Set(ticks)
  return groups.flatMap((g) => g.lines.filter((line) => !done.has(line)))
}

/**
 * Plain text for the clipboard — the format that survives being pasted into a
 * notes app, a message to whoever is shopping, or an email. Only the lines
 * still to buy, under the recipe's own group headings. A list that includes
 * what is already in the cart is the thing people copy it to get away from.
 */
export function shoppingText(
  groups: readonly ShoppingGroup[],
  ticks: readonly string[],
  opts: { title?: string } = {},
): string {
  const done = new Set(ticks)
  const open = groups
    .map((g) => ({ name: g.name, lines: g.lines.filter((line) => !done.has(line)) }))
    .filter((g) => g.lines.length > 0)
  if (open.length === 0) return 'Everything on this list is already in the cart.'
  const head = opts.title ? `Shopping list — ${opts.title}` : 'Shopping list'
  const body: string[] = []
  for (const g of open) {
    if (g.name) body.push(g.name)
    body.push(...g.lines.map((line) => `- ${line}`))
  }
  return [head, '', body.join('\n')].join('\n')
}

/** "4 of 12 in the cart" for the status line; '' until something is ticked,
 *  because "0 of 12" is noise on a list nobody has started. */
export function progressLabel(groups: readonly ShoppingGroup[], ticks: readonly string[]): string {
  const total = groups.reduce((n, g) => n + g.lines.length, 0)
  const left = remainingLines(groups, ticks).length
  const done = total - left
  if (done === 0) return ''
  if (left === 0) return 'Everything on this list is in the cart.'
  return `${left} ${left === 1 ? 'thing' : 'things'} left to buy (${done} of ${total} in the cart).`
}
