// IMP-12: every built recipe page carries one valid Recipe JSON-LD object that
// says what the visible page says. Run after `pnpm build`: this reads the pages
// Next wrote to .next/server/app, so a missing or stale build fails loudly.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { RECIPES } from '../lib/recipes.ts'
import { ANSWER_LED_RECIPES } from '../lib/answer-led.ts'
import { recipeStepName } from '../lib/recipe-step-name.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const app = path.join(root, '.next', 'server', 'app')
const details = JSON.parse(readFileSync(new URL('../lib/data/recipe-details.json', import.meta.url)))
const SITE = 'https://www.tasteofmedina.com'
const ISO_DURATION = /^P(?!$)(\d+Y)?(\d+M)?(\d+W)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+(\.\d+)?S)?)?$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T[0-9:.+Z-]+)?$/
const NUMBERED_STEP_TITLE = /^\s*(?:step\s+\d+\b|\d+\s*[.):]\s*)/i
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', frac12: '½', frac14: '¼', frac34: '¾' }
const text = value => typeof value === 'string' && value.trim().length > 0
const decode = value => String(value)
  .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
  .replace(/&([a-z]+);/gi, (entity, name) => (name.toLowerCase() in NAMED ? NAMED[name.toLowerCase()] : entity))
const FRACTIONS = { '½': ' 1/2 ', '¼': ' 1/4 ', '¾': ' 3/4 ' }
// The card and the composer word a step differently ("Checkpoint —" against
// "Checkpoint:"), so page and schema are compared as runs of words.
const words = value => decode(value).toLowerCase().replace(/[½¼¾]/g, glyph => FRACTIONS[glyph]).replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/)
const visibleWords = html => words(html.replace(/<script\b[\s\S]*?<\/script\b[^>]*>/gi, ' ').replace(/<style\b[\s\S]*?<\/style\b[^>]*>/gi, ' ').replace(/<[^>]+>/g, ' '))
const runIn = (haystack, needle) => {
  outer: for (let start = 0; start + needle.length <= haystack.length; start++) {
    for (let offset = 0; offset < needle.length; offset++) if (haystack[start + offset] !== needle[offset]) continue outer
    return true
  }
  return needle.length === 0
}

function jsonLdBlocks(html, file) {
  const blocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script\b[^>]*>/gi)]
  assert.ok(blocks.length > 0, `${file}: page has no JSON-LD`)
  // JSON.parse throws on invalid JSON, which fails the page.
  return blocks.map(block => JSON.parse(block[1]))
}
const recipeObjects = blocks => blocks.flatMap(block => (block['@graph'] || [block])).filter(node => node?.['@type'] === 'Recipe')

// Select the original record using the same precedence as the route, without
// importing either JSON-LD generator. A packet may be superseded by an edition.
function sourceInstructions(recipe) {
  const packetFile = path.join(root, 'content', 'packets', `${recipe.id}.json`)
  if (!ANSWER_LED_RECIPES[recipe.id] && existsSync(packetFile)) {
    return JSON.parse(readFileSync(packetFile, 'utf8')).jsonld.recipeInstructions
  }
  return details.find(detail => detail.id === recipe.id).method.map((instruction, index) => ({
    '@type': 'HowToStep', position: index + 1, text: instruction,
  }))
}

function assertStepMarkup(schema, originals, file) {
  assert.ok(Array.isArray(schema.recipeInstructions), `${file}: missing recipeInstructions`)
  assert.equal(schema.recipeInstructions.length, originals.length, `${file}: instruction count differs from source`)
  schema.recipeInstructions.forEach((step, index) => {
    const label = `${file}: step ${index + 1}`
    assert.equal(step?.['@type'], 'HowToStep', `${label}: invalid type`)
    const { name, ...unchanged } = step
    const { name: heading, ...source } = originals[index]
    // Exact strings, order, position and every other field survive unchanged.
    // Packet steps have no position: do not invent one just to satisfy a test.
    assert.deepEqual(unchanged, source, `${label}: non-name fields differ from source`)
    assert.ok(text(name), `${label}: missing descriptive name`)
    assert.doesNotMatch(name, NUMBERED_STEP_TITLE, `${label}: numbered name`)
    if (String(heading ?? '').trim() && !NUMBERED_STEP_TITLE.test(String(heading))) {
      assert.equal(name, heading, `${label}: meaningful heading changed`)
    } else {
      const instruction = source.text.trim().replace(/\s+/g, ' ')
      assert.ok(name.length <= 60, `${label}: derived name exceeds 60 characters`)
      assert.ok(instruction === name || instruction.startsWith(`${name} `), `${label}: name is not a whole-word instruction prefix`)
      if (name !== instruction && name.includes(' ')) {
        assert.doesNotMatch(name, /\s(?:a|an|the|and|or|but|to|for|with|over|in|into|on|of|at|while|until)$/i, `${label}: clipped name ends on a connective`)
      }
    }
  })
}

const FRACTION_MINUTES = { '¼': 15, '½': 30, '¾': 45, '&frac14;': 15, '&frac12;': 30, '&frac34;': 45 }
// Minutes in the one amount a visible time segment opens with; undefined when it
// states anything else: nothing ("No cook"), a range ("6–12 h", "6 h 5 min – 12 h"),
// or a total that leaves time out ("25 min plus the 3–4 week cure").
function statedMinutes(segment, total = false) {
  const value = segment?.trim()
  if (!value) return undefined
  const hour = /^(?:about\s+)?(\d+)\s?(¼|½|¾|&frac14;|&frac12;|&frac34;)?\s*(?:hours?|hrs?|h)\b(?:\s*(?:and\s+)?(\d+)\s*(?:minutes?|mins?|m)\b)?/i.exec(value)
  const minute = hour ? null : /^(?:about\s+)?(\d+)\s*(?:minutes?|mins?|m)\b/i.exec(value)
  const lead = hour ?? minute
  if (!lead) return undefined
  const rest = value.slice(lead[0].length)
  if (/^\s*(?:-|–|—)\s*\d/.test(rest) || /^\s+to\s+\d/.test(rest)) return undefined
  if (total && /^\s*(?:,\s*)?\(?\s*plus\b/i.test(rest)) return undefined
  return hour ? Number(hour[1]) * 60 + (FRACTION_MINUTES[hour[2]] ?? 0) + Number(hour[3] ?? 0) : Number(minute?.[1] ?? 0)
}
const isoMinutes = value => {
  const match = typeof value === 'string' ? value.match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/) : null
  return match ? Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0) : undefined
}

let checked = 0
let held = 0
let ingredients = 0
let steps = 0
let without = 0
const pages = readdirSync(path.join(app, 'recipes')).filter(file => /^\d+\.html$/.test(file))

for (const recipe of RECIPES) {
  test(`recipe ${recipe.id}: one valid Recipe object that matches the page`, () => {
    const file = `recipes/${recipe.id}.html`
    const html = readFileSync(path.join(app, file), 'utf8')
    const blocks = jsonLdBlocks(html, file)
    for (const block of blocks) if (block['@graph']) assert.equal(block['@context'], 'https://schema.org', `${file}: @context`)
    const objects = recipeObjects(blocks)
    // A recipe whose method is under review shows no method, so it carries no Recipe object.
    const review = /data-block="method-review"/.test(html)
    assert.equal(objects.length, review ? 0 : 1, `${file}: expected ${review ? 'no' : 'exactly one'} Recipe object, found ${objects.length}`)
    if (review) { held++; return }
    const schema = objects[0]
    const page = visibleWords(html)
    checked++
    // Required by Google: name and image.
    assert.ok(text(schema.name), `${file}: missing required name`)
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''
    assert.ok(runIn(words(h1), words(schema.name)), `${file}: name must match the visible h1 (${schema.name})`)
    assert.ok(Array.isArray(schema.image) && schema.image.length > 0, `${file}: missing required image`)
    for (const src of schema.image) {
      assert.match(src, /^https:\/\/www\.tasteofmedina\.com\//i, `${file}: image must be an absolute site URL (${src})`)
      assert.ok(existsSync(path.join(root, 'public', decodeURIComponent(new URL(src).pathname))), `${file}: image file is not in public/ (${src})`)
    }
    assert.deepEqual(schema.image, [SITE + recipe.image], `${file}: image must be the recipe's own image`)
    // Recommended by Google; each is mapped from data the recipe already holds.
    assert.equal(schema.author?.['@type'], 'Organization', `${file}: author @type`)
    assert.ok(text(schema.author?.name), `${file}: missing author name`)
    assert.ok(text(schema.description), `${file}: missing description`)
    assert.ok(text(schema.recipeYield), `${file}: missing recipeYield`)
    assert.ok(runIn(page, words(schema.recipeYield)), `${file}: recipeYield must match the visible yield (${schema.recipeYield})`)
    assert.ok(text(schema.recipeCategory), `${file}: missing recipeCategory`)
    assert.ok(text(schema.recipeCuisine), `${file}: missing recipeCuisine`)
    // Google: "Don't use a tag that's actually a recipeCategory or recipeCuisine."
    if (schema.keywords !== undefined) {
      const terms = (Array.isArray(schema.keywords) ? schema.keywords.map(String) : String(schema.keywords).split(',')).map(term => term.trim())
      assert.ok(terms.some(Boolean), `${file}: empty keywords`)
      const fields = [schema.recipeCategory, schema.recipeCuisine].map(field => String(field ?? '').trim().toLowerCase())
      assert.ok(terms.some(term => !fields.includes(term.toLowerCase())), `${file}: keywords only repeat the cuisine and the category (${schema.keywords})`)
    }
    for (const key of ['prepTime', 'cookTime', 'totalTime']) {
      if (schema[key] === undefined) { without++; continue }
      assert.match(schema[key], ISO_DURATION, `${file}: ${key} must be ISO 8601 (${schema[key]})`)
    }
    // Google: cookTime is always used together with prepTime.
    if ('cookTime' in schema) assert.ok('prepTime' in schema, `${file}: cookTime without prepTime`)
    for (const key of ['datePublished', 'dateModified']) {
      if (schema[key] !== undefined) assert.match(schema[key], ISO_DATE, `${file}: ${key} must be an ISO 8601 date (${schema[key]})`)
    }
    assert.ok(Array.isArray(schema.recipeIngredient) && schema.recipeIngredient.length > 0, `${file}: missing recipeIngredient`)
    for (const line of schema.recipeIngredient) {
      assert.ok(text(line), `${file}: blank ingredient line`)
      assert.ok(runIn(page, words(line)), `${file}: ingredient is not on the visible page (${line})`)
    }
    ingredients += schema.recipeIngredient.length
    assert.ok(Array.isArray(schema.recipeInstructions) && schema.recipeInstructions.length > 0, `${file}: missing recipeInstructions`)
    assertStepMarkup(schema, sourceInstructions(recipe), file)
    for (const step of schema.recipeInstructions) {
      assert.equal(step?.['@type'], 'HowToStep', `${file}: every instruction must be a HowToStep`)
      assert.ok(text(step.text), `${file}: step missing text`)
      assert.doesNotMatch(step.text, /^\s*(step\s*\d+|directions?|watch the video)\b/i, `${file}: step text must not open with a label`)
      assert.ok(runIn(page, words(step.text)), `${file}: step is not on the visible page (${step.text.slice(0, 60)}…)`)
      steps++
    }
    // Times must say what the visible card says, and nothing else is invented.
    const card = html.match(/<p class="rpc-times">([\s\S]*?)<\/p>/)?.[1] ?? ''
    const shown = {}
    for (const part of card.split('·')) {
      const segment = part.replace(/<[^>]+>/g, ' ').match(/^\s*(Prep|Cook|Total)\s*:\s*(.*?)\s*$/i)
      if (segment) shown[segment[1].toLowerCase()] = segment[2]
    }
    if (Object.keys(shown).length > 0) {
      for (const [key, label] of [['prepTime', 'prep'], ['cookTime', 'cook'], ['totalTime', 'total']]) {
        assert.equal(isoMinutes(schema[key]), statedMinutes(shown[label], label === 'total'), `${file}: ${key} must equal the visible card's ${label} time`)
      }
    } else {
      // These cards state one time. It is a total only when it is a single stated
      // amount; a range or "plus soaking" line is not, and is left out.
      const stated = details.find(detail => detail.id === recipe.id).timeText.trim()
      assert.equal(isoMinutes(schema.totalTime), statedMinutes(stated, true), `${file}: totalTime must equal the recipe's one stated duration (${stated})`)
    }
    for (const key of ['aggregateRating', 'review', 'nutrition']) assert.equal(key in schema, false, `${file}: ${key} must not be emitted`)
  })
}

// Corrupt copies of actual built output. These prove that the output check
// rejects regressions; the built pages and canonical sources are never edited.
for (const [kind, recipe] of [
  ['packet', RECIPES.find(recipe => !ANSWER_LED_RECIPES[recipe.id] && existsSync(path.join(root, 'content', 'packets', `${recipe.id}.json`)))],
  ['answer-led', RECIPES.find(recipe => ANSWER_LED_RECIPES[recipe.id] && !ANSWER_LED_RECIPES[recipe.id].methodHold)],
  ['canonical', RECIPES.find(recipe => !ANSWER_LED_RECIPES[recipe.id] && !existsSync(path.join(root, 'content', 'packets', `${recipe.id}.json`)))],
]) {
  test(`${kind}: checker rejects name, text, position, count and order regressions in built output`, () => {
    assert.ok(recipe, `${kind}: expected an active recipe`)
    const file = `recipes/${recipe.id}.html`
    const html = readFileSync(path.join(app, file), 'utf8')
    const actual = recipeObjects(jsonLdBlocks(html, file))[0]
    const originals = sourceInstructions(recipe)
    assertStepMarkup(actual, originals, file)
    const mutations = [
      ['missing name', schema => { delete schema.recipeInstructions[0].name }, /missing descriptive name/],
      ['empty name', schema => { schema.recipeInstructions[0].name = ' ' }, /missing descriptive name/],
      ['numbered name', schema => { schema.recipeInstructions[0].name = 'Step 1: Prepare' }, /numbered name/],
      ['numeric name', schema => { schema.recipeInstructions[0].name = '1. Prepare' }, /numbered name/],
      ['invented name', schema => { schema.recipeInstructions[0].name = 'Invented content' }, /whole-word instruction prefix/],
      ['changed text', schema => { schema.recipeInstructions[0].text += ' ' }, /non-name fields differ/],
      ['missing text', schema => { delete schema.recipeInstructions[0].text }, /non-name fields differ/],
      ['changed position', schema => { schema.recipeInstructions[0].position = 99 }, /non-name fields differ/],
      ['missing instruction', schema => { schema.recipeInstructions.pop() }, /instruction count differs/],
      ['reordered instructions', schema => { schema.recipeInstructions.reverse() }, /non-name fields differ/],
    ]
    for (const [label, mutate, expected] of mutations) {
      const corrupt = structuredClone(actual)
      mutate(corrupt)
      assert.throws(() => assertStepMarkup(corrupt, originals, file), expected, `${kind}: ${label} must be rejected`)
    }
  })
}

test('approved name helper preserves meaningful headings and rejects unusable instructions', () => {
  assert.equal(recipeStepName({ phaseTitle: 'Brown the onions', instruction: 'Cook the onions until golden.', stepNumber: 1 }), 'Brown the onions')
  assert.equal(recipeStepName({ phaseTitle: 'Step 2', instruction: 'Fold the dough.', stepNumber: 2 }), 'Fold the dough.')
  assert.equal(recipeStepName({ instruction: '  Fold\n the   dough.  ', stepNumber: 2 }), 'Fold the dough.')
  assert.throws(() => recipeStepName({ instruction: '', stepNumber: 1 }), /Cannot derive a descriptive name/)
  assert.throws(() => recipeStepName({ instruction: 'Step 1: Fold the dough.', stepNumber: 1 }), /Cannot derive a descriptive name/)
  assert.throws(() => recipeStepName({ instruction: 'x'.repeat(61), stepNumber: 1 }), /Cannot derive a descriptive name/)
})

test('every recipe has a built page and the home page carries no Recipe object', () => {
  assert.deepEqual(pages.map(file => Number(file.replace('.html', ''))).sort((a, b) => a - b), RECIPES.map(recipe => recipe.id).sort((a, b) => a - b))
  const home = jsonLdBlocks(readFileSync(path.join(app, 'index.html'), 'utf8'), 'index.html')
  assert.equal(recipeObjects(home).length, 0, 'index.html: the home page must not carry a Recipe object')
})

test('recipe JSON-LD summary', () => {
  console.log(`PASS Recipe JSON-LD: ${checked} recipe pages with one valid Recipe object each (required name and image, author, description, yield, ${ingredients} ingredients and ${steps} HowToStep items with descriptive names and exact source text/order/positions, all on the visible page, every stated time equal to what the page shows, no keyword list that only repeats the cuisine and the category); ${held} page${held === 1 ? '' : 's'} on method review with no Recipe object; ${without} recommended time properties left out because the recipe states no single prep, cook or total amount; no ratings, reviews or nutrition.`)
})
