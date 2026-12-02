/**
 * Shopping-list enhancer — the DOM half.
 *
 * Turns a recipe's already-rendered ingredient list into a tickable shopping
 * list without changing the markup it decorates. It runs after the page has
 * rendered, on two shapes of ingredient list:
 *
 *   'packet'  the Recipe Finalz recipe card (markup contract v1), which is how
 *             106 of the site's 120 recipes render
 *   'panel'   the React IngredientsPanel, for recipes without a packet yet
 *
 * Nothing here touches the packet HTML at build time, so the packet contract
 * and its drift checks are unaffected. If the shape it is pointed at does not
 * match — a future packet with different groups, or a recipe with no
 * ingredients — it returns null and the page is left exactly as it was.
 *
 * Ticked lines stay where they are and are struck through. They are not moved
 * into an "in the cart" section: the thing a visitor just tapped would move out
 * from under their finger, and a keyboard visitor would lose focus on every
 * tick because the checkbox they were on would be replaced by one elsewhere.
 */
import {
  groupIngredients,
  groupName,
  parseTicks,
  progressLabel,
  remainingLines,
  shoppingKey,
  shoppingText,
  toggled,
  type ShoppingGroup,
} from './shopping-list'

export type ShoppingShape = 'packet' | 'panel'

type Line = { li: HTMLElement; text: string }
type Group = { name: string; lines: Line[] }
type Wrapped = { label: HTMLElement; input: HTMLInputElement }

/** Where a shape keeps its ingredient lines.
 *
 *  packet: groups are containers (div[data-lock="ingredient-group"] > h4 + ul > li)
 *  panel:  one flat list (ul > li), where a heading line opens a new group */
const SHAPES: Record<
  ShoppingShape,
  { group: string; name: string; line?: string; lineText: string | null }
> = {
  packet: { group: '[data-lock="ingredient-group"]', name: 'h4', line: 'li', lineText: null },
  panel: {
    group: '[data-shopping-list]',
    name: '[data-shopping-name]',
    // The panel's line also carries a per-100g nutrition sub-line, which is
    // not something anyone buys: the ingredient is the element's own text.
    lineText: '[data-shopping-text]',
  },
}

const collapse = (s: string) => s.replace(/\s+/g, ' ').trim()

/** The ingredient line: the element's own text nodes only, so a nested
 *  sub-line (the panel's per-100g note) never becomes part of a tick's key or
 *  of the copied list. Falls back to the whole text when the line is wrapped
 *  in an element for some other reason. */
function lineTextOf(el: Element): string {
  const own = Array.from(el.childNodes)
    .filter((n): n is Text => n.nodeType === Node.TEXT_NODE)
    .map((n) => n.textContent || '')
    .join(' ')
  return collapse(own) || collapse(el.textContent || '')
}

function button(label: string, className: string): HTMLButtonElement {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = className
  el.textContent = label
  return el
}

/** The ingredient lines of one shape of list, grouped as the recipe groups
 *  them. `marked` lists elements given an attribute while the list is in use,
 *  so dispose() can take it off again. */
function collect(root: Element, shape: ShoppingShape): { groups: Group[]; anchor: Element | null; marked: Element[] } {
  const sel = SHAPES[shape]
  const groups: Group[] = []
  const marked: Element[] = []

  if (shape === 'packet') {
    root.querySelectorAll(sel.group).forEach((groupEl) => {
      const nameEl = groupEl.querySelector(sel.name)
      const lines: Line[] = []
      groupEl.querySelectorAll(sel.line ?? 'li').forEach((li) => {
        const text = lineTextOf(li)
        if (text) lines.push({ li: li as HTMLElement, text })
      })
      if (!lines.length) return
      // A heading that is really no heading ("Ingredients", on most packets) is
      // hidden while shopping: under the toolbar it only repeats the title.
      if (nameEl?.textContent?.trim() && !groupName(nameEl.textContent)) {
        groupEl.setAttribute('data-shopping-noheading', '')
        marked.push(groupEl)
      }
      groups.push({ name: groupName(nameEl?.textContent), lines })
    })
    return { groups, anchor: groups[0]?.lines[0].li.closest(sel.group) ?? null, marked }
  }

  // panel: one flat list. The same grouping rule the tests pin, run over the
  // list's own lines: a heading line opens a group, the rest join it.
  const list = root.querySelector(sel.group)
  if (!list) return { groups, anchor: null, marked }
  const entries = Array.from(list.children)
    .filter((el): el is HTMLElement => el.tagName === 'LI')
    .map((li) =>
      li.matches(sel.name)
        ? { type: 'group' as const, text: lineTextOf(li), li }
        : {
            type: 'item' as const,
            text: lineTextOf(sel.lineText ? li.querySelector(sel.lineText) ?? li : li),
            li,
          },
    )
  for (const g of groupIngredients(entries)) {
    const lines = g.items.filter((item) => item.text).map((item) => ({ li: item.li, text: item.text }))
    if (lines.length) groups.push({ name: groupName(g.name), lines })
  }
  return { groups, anchor: groups.length ? list : null, marked }
}

/** Returns a function that undoes everything, for React's unmount. */
export function enhanceShoppingList(opts: {
  root: Element | null
  shape: ShoppingShape
  recipeKey: string
  title: string
}): (() => void) | null {
  const { root } = opts
  if (!root) return null
  // A non-null alias for the closures below: they run long after this check,
  // and TypeScript does not carry a narrowing into them.
  const host: Element = root
  const { groups, anchor, marked } = collect(root, opts.shape)
  if (!groups.length || !anchor) {
    for (const el of marked) el.removeAttribute('data-shopping-noheading')
    return null
  }

  const key = shoppingKey(opts.recipeKey)
  const asModel = (): ShoppingGroup[] => groups.map((g) => ({ name: g.name, lines: g.lines.map((l) => l.text) }))

  function load(): string[] {
    try {
      return parseTicks(window.localStorage.getItem(key))
    } catch {
      return []
    }
  }
  let ticks = load()

  // ---- toolbar ----
  const toolbar = document.createElement('div')
  toolbar.className = 'shop-toolbar'
  toolbar.setAttribute('data-print-hidden', '')

  const toggle = button('Shopping list', 'shop-toggle')
  toggle.setAttribute('aria-pressed', 'false')
  const title = `Shopping list for ${opts.title}`
  toggle.setAttribute('aria-label', title)
  toggle.title = 'Tick ingredients off as they go in the cart'

  const copy = button('Copy list', 'shop-copy')
  const clear = button('Clear ticks', 'shop-clear')
  clear.hidden = true
  const status = document.createElement('span')
  status.className = 'shop-status'
  status.setAttribute('role', 'status')
  status.setAttribute('aria-live', 'polite')

  const fallback = document.createElement('textarea')
  fallback.className = 'shop-fallback'
  fallback.readOnly = true
  fallback.rows = 8
  fallback.setAttribute('aria-label', 'Shopping list text, ready to copy')
  fallback.hidden = true
  fallback.addEventListener('focus', () => fallback.select())

  toolbar.append(toggle, copy, clear, status, fallback)
  anchor.before(toolbar)

  // ---- line wrapping ----
  const wrapped = new Map<HTMLInputElement, Wrapped & { line: Line }>()
  const isTicked = (line: Line) => ticks.includes(line.text)

  /* The label takes the line's own nodes as they are — no wrapper element of
   * its own. Inside the recipe card a span nested in a span is styled muted
   * (.rpc-card li span span), so wrapping the panel's existing span in another
   * would have greyed every ingredient the moment shopping mode was switched on. */
  function wrap(line: Line): Wrapped & { line: Line } {
    const label = document.createElement('label')
    label.className = 'shop-line'
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.className = 'shop-tick'
    // The whole row is the tap target. The accessible name is the ingredient
    // alone, not everything the row shows: in the panel that includes a
    // per-100g nutrition note nobody needs read out to tick the line.
    input.setAttribute('aria-label', line.text)
    while (line.li.firstChild) label.appendChild(line.li.firstChild)
    label.prepend(input)
    line.li.appendChild(label)
    line.li.classList.add('shop-item')
    const entry = { label, input, line }
    wrapped.set(input, entry)
    return entry
  }
  function unwrap(entry: Wrapped & { line: Line }) {
    entry.input.remove()
    while (entry.label.firstChild) entry.line.li.insertBefore(entry.label.firstChild, entry.label)
    entry.label.remove()
    entry.line.li.classList.remove('shop-item')
    delete entry.line.li.dataset.inCart
    wrapped.delete(entry.input)
  }

  let active = false
  function activate() {
    if (active) return
    active = true
    host.classList.add('is-shopping')
    for (const g of groups) for (const line of g.lines) {
      const entry = wrap(line)
      entry.input.checked = isTicked(line)
      if (entry.input.checked) entry.line.li.setAttribute('data-in-cart', '')
    }
    toggle.textContent = 'Ingredient list'
    toggle.setAttribute('aria-pressed', 'true')
    toggle.removeAttribute('title')
    sync()
  }
  function deactivate() {
    if (!active) return
    active = false
    host.classList.remove('is-shopping')
    for (const entry of [...wrapped.values()]) unwrap(entry)
    toggle.textContent = 'Shopping list'
    toggle.setAttribute('aria-pressed', 'false')
    toggle.title = 'Tick ingredients off as they go in the cart'
    fallback.hidden = true
    sync()
  }

  // ---- state ----
  function save() {
    const present = new Set(groups.flatMap((g) => g.lines.map((l) => l.text)))
    // A tick for a line the recipe no longer has is dropped here, not kept.
    ticks = ticks.filter((t) => present.has(t))
    try {
      if (ticks.length) window.localStorage.setItem(key, JSON.stringify(ticks))
      else window.localStorage.removeItem(key)
    } catch {
      /* storage unavailable: the list still works for this visit */
    }
  }
  function sync() {
    const model = asModel()
    const left = remainingLines(model, ticks).length
    status.textContent = active ? progressLabel(model, ticks) : ''
    clear.hidden = !active || ticks.length === 0
    clear.textContent = confirming ? `Clear ${ticks.length} ${ticks.length === 1 ? 'tick' : 'ticks'}?` : 'Clear ticks'
    copy.textContent = copyFlash ? 'Copied' : 'Copy list'
    copy.hidden = !active || left === 0
  }
  let confirming = false
  let confirmTimer: number | null = null
  let copyFlash = false
  let copyTimer: number | null = null

  // ---- events (delegated, so wrapped lines need no handlers of their own) ----
  function onChange(event: Event) {
    const input = event.target as HTMLInputElement | null
    if (!input || !wrapped.has(input)) return
    const entry = wrapped.get(input)!
    ticks = toggled(ticks, entry.line.text, input.checked)
    if (input.checked) entry.line.li.setAttribute('data-in-cart', '')
    else entry.line.li.removeAttribute('data-in-cart')
    save()
    copyFlash = false
    sync()
  }
  function onToggle() {
    // Re-read on the way in: another tab may have ticked things since.
    if (!active) ticks = load()
    if (active) deactivate()
    else activate()
    toggle.focus()
  }
  async function onCopy() {
    const text = shoppingText(asModel(), ticks, { title: opts.title })
    if (!navigator.clipboard?.writeText) {
      fallback.value = text
      fallback.hidden = false
      status.textContent = 'Your browser would not let the page copy for you. The text is below, ready to select.'
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      fallback.hidden = true
      copyFlash = true
      sync()
      status.textContent = `Copied. ${remainingLines(asModel(), ticks).length} things left to buy.`
      if (copyTimer) window.clearTimeout(copyTimer)
      copyTimer = window.setTimeout(() => {
        copyFlash = false
        sync()
      }, 2000)
    } catch {
      fallback.value = text
      fallback.hidden = false
      status.textContent = 'Copying was blocked. The text is below, ready to select.'
    }
  }
  function onClear() {
    if (!confirming) {
      confirming = true
      sync()
      if (confirmTimer) window.clearTimeout(confirmTimer)
      confirmTimer = window.setTimeout(() => {
        confirming = false
        sync()
      }, 4000)
      return
    }
    confirming = false
    if (confirmTimer) window.clearTimeout(confirmTimer)
    ticks = []
    for (const entry of wrapped.values()) {
      entry.input.checked = false
      entry.line.li.removeAttribute('data-in-cart')
    }
    save()
    copyFlash = false
    fallback.hidden = true
    sync()
    status.textContent = 'Every line is back on the list.'
  }
  function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape' && confirming) {
      confirming = false
      sync()
    }
  }

  host.addEventListener('change', onChange)
  toggle.addEventListener('click', onToggle)
  copy.addEventListener('click', onCopy)
  clear.addEventListener('click', onClear)
  toolbar.addEventListener('keydown', onKey)

  // Someone coming back mid-shop finds their ticks already on screen.
  if (ticks.length) activate()

  return function dispose() {
    if (confirmTimer) window.clearTimeout(confirmTimer)
    if (copyTimer) window.clearTimeout(copyTimer)
    host.removeEventListener('change', onChange)
    toggle.removeEventListener('click', onToggle)
    copy.removeEventListener('click', onCopy)
    clear.removeEventListener('click', onClear)
    toolbar.removeEventListener('keydown', onKey)
    deactivate()
    toolbar.remove()
    for (const el of marked) el.removeAttribute('data-shopping-noheading')
  }
}
