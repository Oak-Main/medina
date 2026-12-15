#!/usr/bin/env node
/**
 * Regression audit for The Maghreb Culinary Codex (www.tasteofmedina.com)
 * USDA FoodData Central ingredient bindings and Recipe structured-data
 * truthfulness invariants.
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { BLOCKED_FDC_IDS, BLOCKED_KEY_FDC_PAIRS, isValidPer100gEntry } from './build-nutrition.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dictionary = JSON.parse(readFileSync(path.join(root, 'lib', 'data', 'ingredient-dictionary.json'), 'utf8'))
const nutrition = JSON.parse(readFileSync(path.join(root, 'lib', 'data', 'ingredient-nutrition.json'), 'utf8'))
const schemaSource = readFileSync(path.join(root, 'lib', 'schema.ts'), 'utf8')
const packetRenderSource = readFileSync(path.join(root, 'lib', 'packet-render.ts'), 'utf8')
const packetsDir = path.join(root, 'content', 'packets')

test('ingredient-nutrition.json is strictly synchronized with ingredient-dictionary.json', () => {
  const siteEntries = Object.entries(dictionary.entries ?? {}).filter(
    ([, entry]) => Array.isArray(entry.sites) && entry.sites.includes('medina'),
  )
  const expectedResolved = siteEntries.filter(([key, entry]) => isValidPer100gEntry(key, entry))
  const actualKeys = Object.keys(nutrition.entries ?? {}).sort()
  const expectedKeys = expectedResolved.map(([key]) => key).sort()

  assert.equal(nutrition.coverage.total, siteEntries.length, 'coverage.total must match site entry count')
  assert.equal(nutrition.coverage.resolved, actualKeys.length, 'coverage.resolved must match entries length')
  assert.deepEqual(
    actualKeys,
    expectedKeys,
    'ingredient-nutrition.json must contain the exact audited subset from ingredient-dictionary.json',
  )
})

test('every resolved FDC entry passes thermodynamic, null, and semantic guards', () => {
  const entries = Object.entries(nutrition.entries ?? {})
  assert.ok(entries.length >= 80, `expected at least 80 clean verified FDC entries, got ${entries.length}`)

  for (const [key, entry] of entries) {
    assert.ok(
      isValidPer100gEntry(key, { ...entry, resolved: true }),
      `invalid or blocked FDC binding shipped for "${key}" (fdcId=${entry.fdcId}, name=${entry.name})`,
    )
    assert.ok(!BLOCKED_FDC_IDS.has(Number(entry.fdcId)), `blocked fdcId ${entry.fdcId} present for "${key}"`)
    assert.ok(
      !BLOCKED_KEY_FDC_PAIRS.has(`${key}:${Number(entry.fdcId)}`),
      `blocked key/fdcId pair "${key}:${entry.fdcId}" present`,
    )
  }
})

test('known composite, fast-food, candy, and physically impossible Branded corruptions stay absent', () => {
  const forbiddenIds = [
    167702, // Flaxseed oil labeled cold water
    167806, // Baobab powder labeled cinnamon/ginger powder
    168886, // Rye flour labeled medium potatoes
    168946, // Frozen french fries labeled wedge pumpkin
    170392, // Kimchi labeled cabbage
    170705, // SUBWAY sweet onion chicken teriyaki sub labeled white onion
    171662, // Instant oats cereal labeled boiling water
    172091, // Canned pasta with sliced franks labeled tomato slices
    172232, // Fresh basil labeled fresh terfess (desert truffles)
    172335, // Nutmeg butter oil labeled nutmeg
    172360, // Industrial partially hydrogenated canola oil
    173413, // Caraway cheese labeled ground caraway
    173460, // Muscle Milk Light labeled powdered milk
    174184, // Fresh water bass fish labeled fresh water
    174301, // Acid-wash soy protein labeled egg wash
    174959, // Ladyfinger cookies labeled preserved lemon rind
    554484, // Fine semolina with 1500 kcal (kJ stored as kcal)
    733462, // Ground cumin with 500 kcal vs 50 g carbs
    1850875, // 433 kcal snack/cracker labeled extra virgin olive oil
    1864190, // Boxed dehydrated potato mix (2220 mg Na) labeled potatoes
    1957400, // Coriander seeds with 40 g fiber > 20 g carbs
    1962011, // Spearmint chewy candy labeled fresh spearmint leaves
    1998955, // Chicken skewers labeled skewers equipment
    2003589, // Semolina flour labeled fine salt
    2038425, // Lemon dressing/aioli labeled lemon
    2047057, // Sweetened beverage labeled water
    2058385, // Feta cheese with fiber > carbs
    2063562, // Black olives with 6.7 g fiber > 0 g carbs
    2097157, // Powdered sugar pastry (17.3 g fat) labeled powdered sugar
    2138464, // Orange zest cookie labeled orange zest
    2157235, // Black pepper with 167 g carbs / 0 kcal
    2162651, // Salt with 1330 g carbs / 0 kcal
    2171007, // Ghee with 929 kcal (>902 kcal pure fat ceiling)
    2181533, // Live Sweetly candy labeled live (snails)
    2194494, // Cilantro parsley hummus labeled chopped cilantro/parsley
    2314174, // Turmeric with 125 g carbs / 0 kcal
    2381860, // Salted butter labeled coarse salt
    2386195, // Ground cinnamon with 125 g carbs / 0 kcal
    2402091, // Kettle chips labeled salt and cracked black pepper
    2426703, // Dried figs with 14.3 g protein / 107 kcal
    2427784, // Cumin seeds with 133 g carbs / 0 kcal
    2438059, // Dehydrated onion snack labeled onion
    2493482, // Garlic powder with 125 g carbs / 0 kcal
    2498468, // Chocolate candy eggs labeled eggs
    2511430, // Puff pastry with 180 kcal vs 366 kcal Atwater
    2575290, // Chocolate candy egg labeled egg
    2625898, // Raspberry rosewater skyr labeled rosewater
    2630835, // Seasoned/breaded trout (4.42 g carbs) labeled whole rainbow trout
    2640311, // Pink rose cotton candy labeled dried rose petals
    2665262, // Sea salt with 500 kcal, 25 g P, 25 g F, 25 g C
    2705483, // Hot chocolate made with water labeled hot water
    2706475, // Beef and potatoes with cream sauce labeled chermoula sauce
    2707108, // Frozen fried chicken dinner labeled large potatoes
    2707988, // Sugar-free cookie labeled sugar
    2709078, // Dirty rice labeled Egyptian rice
    2709306, // Lime souffle labeled lime
    2710049, // Eggplant dip labeled raw eggplant
    2710155, // Butter stick labeled cinnamon stick
    2710352, // Licorice candy labeled licorice root
    2710358, // Mint candy labeled dried mint
  ]

  const presentIds = new Set(Object.values(nutrition.entries ?? {}).map((e) => Number(e.fdcId)))
  for (const badId of forbiddenIds) {
    assert.ok(!presentIds.has(badId), `corrupted FDC ID ${badId} must never appear in ingredient-nutrition.json`)
  }

  for (const [key, entry] of Object.entries(dictionary.entries ?? {})) {
    if (entry.resolved) {
      assert.ok(
        isValidPer100gEntry(key, entry),
        `ingredient-dictionary.json has unresolved-worthy binding still marked resolved: ${key} (${entry.fdcId})`,
      )
    }
  }
})

test('zero fabricated aggregateRating or unverified NutritionInformation in Recipe structured data', () => {
  assert.doesNotMatch(schemaSource, /aggregateRating|ratingValue|reviewCount/, 'lib/schema.ts must never emit fabricated ratings')
  assert.doesNotMatch(schemaSource, /NutritionInformation|\bnutrition\s*:/, 'lib/schema.ts must not emit unverified Recipe nutrition')
  assert.match(packetRenderSource, /delete ld\.aggregateRating/, 'lib/packet-render.ts must strip aggregateRating')

  const packetFiles = readdirSync(packetsDir).filter((f) => f.endsWith('.json'))
  assert.ok(packetFiles.length >= 100, `expected >= 100 recipe packets, found ${packetFiles.length}`)

  for (const file of packetFiles) {
    const pkt = JSON.parse(readFileSync(path.join(packetsDir, file), 'utf8'))
    const ld = pkt.jsonld ?? {}
    assert.equal(ld.aggregateRating, undefined, `packet ${file} must not ship aggregateRating`)
    assert.equal(ld.nutrition, undefined, `packet ${file} must not ship unverified NutritionInformation`)
  }
})
