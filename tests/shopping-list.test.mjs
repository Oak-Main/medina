import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import {
  groupIngredients,
  groupName,
  parseTicks,
  progressLabel,
  remainingLines,
  shoppingKey,
  shoppingText,
  toggled,
} from '../lib/shopping-list.ts'

const item = (text) => ({ type: 'item', text })
const group = (text) => ({ type: 'group', text })

test('a list with no headings is one group with no name — never no groups', () => {
  // The regression this pins: the first grouping lived in the component, put
  // its leading group at index -1, and rendered nothing at all.
  const flat = [item('salt'), item('1 onion'), item('300 g rice')]
  assert.deepEqual(groupIngredients(flat), [{ name: null, items: flat }])
  assert.deepEqual(groupIngredients([]), [])
})

test('headings open groups and items join the group open at that point, in order', () => {
  const entries = [item('salt'), group('The filling'), item('rice'), item('onion'), group('The sauce'), item('tahini')]
  const grouped = groupIngredients(entries)
  assert.deepEqual(grouped.map((g) => g.name), [null, 'The filling', 'The sauce'])
  assert.deepEqual(grouped.map((g) => g.items.map((i) => i.text)), [['salt'], ['rice', 'onion'], ['tahini']])
  assert.equal(grouped[1].items[0], entries[2], 'the items are the original objects, not copies')
})

test('a heading with nothing under it is an empty group', () => {
  const grouped = groupIngredients([group('A'), group('B'), item('x')])
  assert.deepEqual(grouped.map((g) => [g.name, g.items.map((i) => i.text)]), [
    ['A', []],
    ['B', ['x']],
  ])
})

test('only the generic "Ingredients" heading is dropped from a shopper’s list', () => {
  assert.equal(groupName('Ingredients'), '', '88 of 106 packets are titled just this')
  assert.equal(groupName('  ingredient list '), '')
  assert.equal(groupName('INGREDIENTS'), '')
  assert.equal(groupName(null), '')
  assert.equal(groupName(''), '')
  // A real sub-heading is the recipe's own grouping and is kept.
  assert.equal(groupName(' The   filling '), 'The filling')
  assert.equal(groupName('Ingredients for the syrup'), 'Ingredients for the syrup', 'a longer heading that merely starts with the word is a real heading')
})

const groups = [
  { name: 'The casings', lines: ['About 1.5 m lamb intestine', 'Splash of vinegar'] },
  { name: 'The filling', lines: ['300 g Egyptian rice', '1 onion', '100 g ground beef'] },
  { name: '', lines: ['Salt'] },
]

test('the storage key is the recipe id, never its address', () => {
  assert.equal(shoppingKey('25'), 'medina-shopping:25')
  assert.equal(shoppingKey('mombar'), 'medina-shopping:mombar')
})

test('ticks survive storage only as a list of non-empty strings', () => {
  assert.deepEqual(parseTicks('["salt","1 onion"]'), ['salt', '1 onion'])
  assert.deepEqual(parseTicks('[]'), [])
  for (const bad of [null, undefined, '', 'not json', '{"a":1}', '"salt"', '12', '[1,null,{"a":1},["x"]]', '[null]']) {
    assert.deepEqual(parseTicks(bad), [], JSON.stringify(bad))
  }
  assert.deepEqual(parseTicks('["salt", "", "   ", "pepper"]'), ['salt', 'pepper'], 'blank lines are dropped')
})

test('ticking adds an unticked line once and unticking removes it, keeping order', () => {
  let ticks = []
  ticks = toggled(ticks, 'salt', true)
  ticks = toggled(ticks, '1 onion', true)
  assert.deepEqual(ticks, ['salt', '1 onion'])
  ticks = toggled(ticks, 'salt', true)
  assert.deepEqual(ticks, ['salt', '1 onion'], 'ticking a ticked line changes nothing')
  ticks = toggled(ticks, 'salt', false)
  assert.deepEqual(ticks, ['1 onion'])
  assert.deepEqual(toggled(ticks, 'pepper', false), ['1 onion'], 'unticking a line that was not ticked changes nothing')
})

test('what is left to buy leaves out every ticked line', () => {
  assert.equal(remainingLines(groups, []).length, 6)
  assert.deepEqual(remainingLines(groups, ['1 onion', 'Salt']), [
    'About 1.5 m lamb intestine', 'Splash of vinegar', '300 g Egyptian rice', '100 g ground beef',
  ])
  // A tick for a line this recipe no longer has simply matches nothing.
  assert.equal(remainingLines(groups, ['a line that was corrected']).length, 6)
})

test('copied text carries only what is left, under the recipe’s own headings', () => {
  const text = shoppingText(groups, ['Splash of vinegar', '100 g ground beef'], { title: 'Mombar' })
  assert.equal(
    text,
    [
      'Shopping list — Mombar',
      '',
      'The casings',
      '- About 1.5 m lamb intestine',
      'The filling',
      '- 300 g Egyptian rice',
      '- 1 onion',
      // A group with no heading contributes its lines and no heading.
      '- Salt',
    ].join('\n'),
  )
  assert.equal(shoppingText(groups, []).startsWith('Shopping list\n\n'), true, 'no title, plain heading')
})

test('a group with everything ticked leaves the copied list, and so does its heading', () => {
  const text = shoppingText(groups, ['About 1.5 m lamb intestine', 'Splash of vinegar'])
  assert.ok(!text.includes('The casings'), text)
  assert.ok(text.includes('The filling'))
})

test('with nothing left to buy the copied text says so', () => {
  const all = groups.flatMap((g) => g.lines)
  assert.equal(shoppingText(groups, all, { title: 'Mombar' }), 'Everything on this list is already in the cart.')
  assert.equal(shoppingText([], []), 'Everything on this list is already in the cart.')
})

test('progress is only spoken once something is ticked', () => {
  assert.equal(progressLabel(groups, []), '')
  assert.equal(progressLabel(groups, ['Salt']), '5 things left to buy (1 of 6 in the cart).')
  const all = groups.flatMap((g) => g.lines)
  assert.equal(progressLabel(groups, all.slice(1)), '1 thing left to buy (5 of 6 in the cart).')
  assert.equal(progressLabel(groups, all), 'Everything on this list is in the cart.')
})

// The enhancer decorates markup it does not own, and its rule when the markup
// is not the shape it expects is to show nothing. That is the right behaviour
// for a page, and a silent way for the feature to disappear from the whole site
// if the packet shape ever changed — so the shape is pinned here.
test('every packet keeps the ingredient shape the shopping list decorates', () => {
  const dir = new URL('../content/packets/', import.meta.url)
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'))
  assert.ok(files.length > 100, `expected the packet set, found ${files.length} files`)
  for (const file of files) {
    const skeleton = JSON.parse(readFileSync(new URL(file, dir), 'utf8')).skeleton
    const card = skeleton.match(/<section[^>]*data-block="recipe-card"[^>]*>([\s\S]*?)<h3>Instructions<\/h3>/)
    assert.ok(card, `${file}: no recipe card before the instructions`)
    const groupsFound = [...card[1].matchAll(/<div[^>]*data-lock="ingredient-group"[^>]*>([\s\S]*?)<\/div>/g)]
    assert.ok(groupsFound.length > 0, `${file}: no ingredient groups`)
    for (const g of groupsFound) {
      assert.match(g[1], /^<h4>[^<]+<\/h4>/, `${file}: a group without an h4 heading`)
      const ul = g[1].match(/<ul>([\s\S]*)<\/ul>/)
      assert.ok(ul, `${file}: a group without a list`)
      // A group may have no lines at all (packet 38 has one); what it may not
      // have is content that is not a plain <li> line, which the enhancer
      // would not find and the visitor would never be able to tick.
      if (ul[1].length) assert.match(ul[1], /^<li>/, `${file}: list content before the first line`)
      assert.equal(ul[1].replace(/<li>[\s\S]*?<\/li>/g, '').trim(), '', `${file}: list content outside a line`)
    }
  }
})

test('every recipe has at least one ingredient line to put on a list', () => {
  const details = JSON.parse(readFileSync(new URL('../lib/data/recipe-details.json', import.meta.url)))
  assert.equal(details.length, 120)
  for (const detail of details) {
    const items = detail.ingredients.filter((entry) => entry.type === 'item')
    assert.ok(items.length > 0, `recipe ${detail.id} (${detail.name}) has no ingredient items`)
  }
})
