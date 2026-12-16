#!/usr/bin/env node
/**
 * Build the site-shaped ingredient nutrition artifact from the portfolio
 * ingredient dictionary (USDA FoodData Central data, resolved offline).
 *
 * The dictionary is a committed build-time artifact — no runtime API calls.
 *
 * Usage:
 *   node scripts/build-nutrition.mjs
 *   DICTIONARY_PATH=<path-to-updated-bundle> node scripts/build-nutrition.mjs
 *   node scripts/build-nutrition.mjs <path-to-updated-bundle>
 *
 * Reads (default: committed subset at lib/data/ingredient-dictionary.json):
 *   { entries: { "<normalized>": { display, sites[], resolved, fdcId, name,
 *                                  dataType, confidence, per100g } } }
 *
 * Writes lib/data/ingredient-nutrition.json:
 *   { source, attribution, sourceUrl, fetchedAt, coverage: {resolved, total},
 *     entries: { "<normalized>": { display, fdcId, name, dataType,
 *                                  confidence, per100g } } }   // resolved only
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const SITE_ID = 'medina'
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dictionaryPath =
  process.env.DICTIONARY_PATH ||
  process.argv[2] ||
  path.join(repoRoot, 'lib', 'data', 'ingredient-dictionary.json')
const outPath = path.join(repoRoot, 'lib', 'data', 'ingredient-nutrition.json')

/**
 * Audited blocklist of composite, fast-food, restaurant, candy, snack,
 * industrial trans-fat, wrong-ingredient, 0-rounded Branded spice/herb, and
 * physically impossible USDA FDC records observed in portfolio bundles.
 * Blocked entries remain unresolved (never fabricated or substituted).
 */
export const BLOCKED_FDC_IDS = new Set([
  // Fast-food, restaurant, composite-dish, candy, snack, and wrong-ingredient mismatches
  167702, // Oil, flaxseed, cold pressed mismatched to cold water
  167806, // Baobab powder mismatched to cinnamon powder / ginger powder
  168886, // Rye flour, medium mismatched to medium potatoes
  168946, // Potatoes, french fried, wedge cut mismatched to wedge pumpkin
  170392, // Cabbage, kimchi mismatched to raw cabbage
  170470, // Turnip greens and turnips, frozen mismatched to raw turnip
  170705, // SUBWAY sweet onion chicken teriyaki sub mismatched to white onion / tomato and onion slices
  171662, // Instant oats prepared with boiling water mismatched to boiling water
  172091, // Pasta with Sliced Franks in Tomato Sauce mismatched to tomato slices
  172232, // Basil, fresh mismatched to fresh terfess (desert truffles)
  172335, // Oil, nutmeg butter (884 kcal, 100 g fat) mismatched to nutmeg
  172360, // Industrial partially hydrogenated canola deep-frying oil
  173413, // Cheese, caraway mismatched to ground caraway
  173460, // Muscle Milk Light protein supplement mismatched to powdered milk
  174184, // Fish, bass, fresh water mismatched to fresh water
  174301, // Soy protein concentrate, produced by acid wash mismatched to egg wash
  174959, // Cookies, ladyfingers, with lemon juice and rind mismatched to preserved lemon rind
  356554, // Seasoned cooked rice pouch (465 mg Na, 2.43 g fat) mismatched to raw rice
  474641, // Seasoned oil/dressing (833 mg Na) labeled OIL
  477475, // Prepared sweet potato product (5.45 g P, 1.28 g F, 173 mg Na) labeled SWEET POTATO
  747430, // Beans, Dry, Medium Red (0% moisture) mismatched to medium red onion
  747443, // Beans, Dry, Small Red (0% moisture) mismatched to small dried red chili / small tomato
  747997, // Eggs, Grade A, Large, egg white mismatched to whole large egg
  1850875, // Snack/cracker product (433 kcal, 10 g P, 70 g C, 800 mg Na) labeled EXTRA VIRGIN OLIVE OIL
  1864190, // Boxed dehydrated potato mix (352 kcal, 2220 mg Na) labeled POTATOES
  1899489, // GARLIC MINCED WITH PARSLEY mismatched to minced parsley
  1948234, // NEUTRAL COCONUT OIL mismatched to neutral oil
  1962011, // SPEARMINT LEAVES MINTY FRESH CHEWY CANDY (70.4 g sugar) mismatched to fresh spearmint leaves
  1998955, // CHICKEN SKEWERS mismatched to cooking skewers
  2003589, // Flour, semolina, fine mismatched to fine salt
  2038425, // Lemon dressing/aioli (300 kcal, 30 g fat, 800 mg Na) labeled LEMON
  2047057, // Sweetened beverage (42 kcal, 10.8 g sugar) labeled WATER
  2060000, // Cured/corned beef brisket (774 mg Na) mismatched to raw beef brisket
  2068771, // Sweetened tuna salad kit (5.66 g P, 10.4 g C, 5.66 g sugar) labeled TUNA
  2076581, // Lemons in oil (100 kcal, 6.67 g fat) mismatched to salt-cured preserved lemon
  2090569, // Salted/sweetened lemon product (167 kcal, 26.7 g sugar, 3630 mg Na) labeled FRESH LEMON
  2097157, // Powdered sugar pastry/donut (385 kcal, 17.3 g fat, 481 mg Na) labeled POWDERED SUGAR
  2138464, // ORANGE ZEST ULTIMATE COOKIE mismatched to grated zest of 1 orange
  2140617, // ANGUS CHUCK & BEEF BRISKET STEAK BURGER mismatched to beef brisket or chuck
  2181533, // LIVE SWEETLY CANDY mismatched to live (snails)
  2194494, // CILANTRO PARSLEY HUMMUS mismatched to chopped cilantro / parsley
  2213923, // GHEE BLEND COOKING SPRAY (0 kcal) mismatched to ghee or coconut oil
  2381860, // SALTED BUTTER WITH COARSE SALT mismatched to coarse salt
  2399834, // BLANCHED ALMOND MEAL FLOUR mismatched to whole blanched almonds
  2402091, // SALT & CRACKED BLACK PEPPER KETTLE CHIPS mismatched to salt and black pepper
  2426703, // Branded DRIED FIGS with impossible 14.3 g protein / 107 kcal
  2435252, // Sweetened black tea beverage (8.44 g sugar) mismatched to dry black tea
  2438059, // Dehydrated/baked onion snack (289 kcal, 59.4 g carbs) labeled ONION
  2439644, // Seasoned garlic-salt product (83 kcal, 0 g P, 833 mg Na) labeled DRIED GARLIC POWDER
  2449861, // FRESH CILANTRO SALSA mismatched to fresh cilantro
  2453824, // ELBOW MACARONI PASTA SALAD mismatched to dry elbow macaroni / ditalini
  2498468, // Chocolate/candy eggs (571 kcal, 53.6 g sugar) labeled EGGS
  2516753, // Experimental egg research entry (all null nutrients)
  2525332, // APRICOT & CORIANDER SAUCE mismatched to coriander
  2545529, // CAYENNE HOT SAUCE (0 kcal, 2500 mg Na) mismatched to hot paprika or cayenne
  2546130, // RUSTIC BREAD MIX (dry flour mix, 909 mg Na) mismatched to stale rustic bread
  2575290, // Chocolate/candy egg (513 kcal, 54.5 g sugar) labeled EGG
  2592986, // GARLIC AIOLI DRESSING mismatched to homemade garlic aioli
  2597545, // Brined/pickled garlic cloves (2370 mg Na) mismatched to raw whole peeled garlic cloves
  2603742, // Cilantro herb paste in oil (222 kcal, 11.1 g fat, 1000 mg Na) labeled CHOPPED CILANTRO
  2603743, // Parsley herb paste in oil (111 kcal, 11.1 g fat, 667 mg Na) labeled CHOPPED PARSLEY
  2625898, // RASPBERRY & ROSEWATER PROBIOTIC SKYR mismatched to rosewater
  2630835, // Seasoned/breaded rainbow trout (4.42 g carbs, 0.9 g fiber) labeled WHOLE RAINBOW TROUT
  2640311, // PINK ROSE COTTON CANDY (100 g sugar) mismatched to dried rose petals
  2665262, // Branded SEA SALT with 500 kcal, 25 g P, 25 g F, 25 g C, 25 g fiber
  2671622, // BAVARIAN STYLE SAUERKRAUT WITH CARAWAY SEEDS mismatched to ground caraway seeds
  2675838, // SEVILLE ORANGE MARMALADE (65 g sugar) mismatched to fresh bitter orange blossoms
  2705483, // Hot chocolate / cocoa dry mix made with water mismatched to hot water
  2706475, // Beef and potatoes with cream sauce mismatched to chermoula sauce
  2706521, // Lamb or mutton loaf mismatched to raw lamb or beef
  2707108, // Fried chicken with potatoes, vegetable, dessert frozen meal mismatched to large potatoes
  2707675, // Pan Dulce with sugar topping mismatched to pearl sugar for topping
  2707720, // Bread, wheat or cracked wheat mismatched to wheat berries
  2707988, // Sugar-free sugar cookie (523 kcal, 31 g fat) mismatched to sugar
  2708035, // Sopaipilla with syrup or honey mismatched to honey or date syrup
  2709078, // Dirty rice mismatched to raw Egyptian rice
  2709306, // Lime souffle dessert (328 kcal, 37.3 g sugar) mismatched to lime
  2709510, // Fried potato patty (11.3 g fat) mismatched to raw potato
  2709907, // Cooked fennel bulb mismatched to ground fennel seed
  2710049, // Eggplant dip (183 kcal, 14.98 g fat) mismatched to raw eggplant
  2710155, // Butter, stick (743 kcal, 82.2 g fat) mismatched to cinnamon stick
  2710352, // Candy, licorice (98.9 g carbs) mismatched to licorice root
  2710358, // Candy, mint (394 kcal, 98.3 g carbs) mismatched to dried mint

  // Physically impossible, kJ-as-kcal, Atwater-broken, or null-kcal records
  554484, // FINE SEMOLINA: 1500 kcal/100g (kJ entered as kcal)
  733462, // GROUND CUMIN: 500 kcal vs 50 g carbs / 0 g P / 0 g F
  737288, // CRUSHED RED PEPPER: 278 kcal vs 55.6 g carbs / 55.6 g fiber / 0 g P / 0 g F
  1111683, // FLAKY SEA SALT: null kcal
  1662203, // Branded GARLIC: 167 kcal, 0 g protein (tiny-serving rounding distortion)
  1888487, // CAYENNE PEPPER: 0 kcal / 100 g carbs
  1889244, // PEPPER: 333 kcal vs 66.7 g carbs / 33.3 g fiber / 0 g P / 0 g F
  1957400, // CORIANDER SEEDS: 40 g fiber > 20 g total carbs
  2017403, // Branded GARLIC CLOVES: 100 kcal, 0 g protein (tiny-serving rounding distortion)
  2058385, // FETA CHEESE CRUMBLED: 3.6 g fiber > 3.57 g carbs (dairy cheese has 0 fiber)
  2063562, // BLACK OLIVES: 6.7 g fiber > 0 g total carbs, 5730 mg Na
  2093082, // HARISSA: 0 kcal, null fat
  2157235, // BLACK PEPPER: 167 g carbs / 0 kcal
  2162651, // SALT: 1330 g carbs / 0 kcal
  2171007, // GHEE: 929 kcal/100g (>902 kcal pure-fat ceiling)
  2290286, // BREADCRUMBS: 0 kcal, null protein & carbs
  2314174, // TURMERIC: 125 g carbs / 0 kcal
  2386195, // GROUND CINNAMON: 125 g carbs / 0 kcal
  2412103, // CAPERS: 6.7 g fiber > 6.67 g carbs, 0 g protein (tiny-serving rounding)
  2427784, // CUMIN SEEDS: 133 g carbs / 0 kcal
  2493482, // GARLIC POWDER: 125 g carbs / 0 kcal
  2511430, // PUFF PASTRY DOUGH: 180 kcal vs 366 kcal Atwater
  2747668, // Foundation Sea bass: null kcal

  // Branded 0-kcal / 0-macro spices, herbs, yeast, leaveners, vinegars, hydrosols
  384273, // GROUND CARDAMOM (0 kcal)
  384416, // SAFFRON THREADS (0 kcal)
  384464, // GROUND NUTMEG (0 kcal)
  399147, // CILANTRO (0 kcal)
  402666, // GROUND ALLSPICE (0 kcal)
  451476, // CAYENNE (0 kcal)
  579072, // GROUND CLOVES (0 kcal)
  579075, // CARAWAY SEEDS (0 kcal)
  579086, // RED CHILI FLAKES (0 kcal)
  1136972, // SWEET PAPRIKA (0 kcal)
  1798231, // WHITE VINEGAR (0 kcal)
  1913495, // ORANGE BLOSSOM WATER (0 kcal)
  2023045, // ANISEED (0 kcal)
  2052502, // PAPRIKA (0 kcal)
  2072044, // GROUND BLACK PEPPER (0 kcal)
  2072227, // FRESH CHOPPED PARSLEY (0 kcal)
  2127806, // GINGER (0 kcal)
  2127959, // CINNAMON STICKS (0 kcal)
  2158030, // CHILI POWDER (0 kcal)
  2273152, // RAS EL HANOUT (0 kcal)
  2385627, // ALLSPICE (0 kcal)
  2427024, // BAKING POWDER (0 kcal)
  2438529, // LEMON JUICE (0 kcal)
  2546173, // BLACK PEPPERCORNS (0 kcal)
  2575886, // ACTIVE DRY YEAST (0 kcal)
  2603028, // GROUND TURMERIC (0 kcal)
  2620166, // MOROCCAN RAS EL HANOUT (0 kcal)
  2626438, // SALT AND PEPPER (0 kcal)
  2630657, // GROUND SUMAC (0 kcal)
  2634108, // WHOLE CLOVES (0 kcal)
  2642856, // BAY LEAVES (0 kcal)
  2670741, // CORIANDER POWDER (0 kcal)
  2670757, // CARAWAY (0 kcal)
  2670917, // CINNAMON (0 kcal)
  2670934, // SAFFRON (0 kcal)
  2670940, // GROUND CORIANDER (0 kcal)
])

/**
 * Context-specific key+fdcId blocks where an FDC record is valid for one
 * ingredient (e.g., grated parmesan or olive oil) but wrong or ambiguous for
 * another key.
 */
export const BLOCKED_KEY_FDC_PAIRS = new Set([
  'grated tomatoes:171247', // Cheese, parmesan, grated mismatched to grated tomatoes
  'warm milk:2705413', // Coconut milk mismatched to dairy warm milk
  'butter or olive oil:2710186', // Ambiguous butter vs olive oil
  'ghee or olive oil:2710186', // Ambiguous ghee vs olive oil
  'neutral or olive oil:2710186', // Ambiguous oil
  'butter or ghee:912722', // Ambiguous butter vs clarified ghee
  'honey or sugar:2710281', // Ambiguous honey vs granulated sugar
  'crumbled feta or grated cheese:2409906', // Ambiguous cheese
  'bone-in chicken thighs and breasts:2505373', // Thighs only, omits leaner breasts
  'fresh dill/parsley/cilantro:172233', // Dill only, omits parsley & cilantro
  'shoulder:172122', // Ambiguous cut (lamb vs beef shoulder)
  'fresh lemon juice:167802', // Bottled from concentrate != fresh squeezed
  'juice of 1 lemon:167802', // Bottled from concentrate != fresh squeezed
  'prunes:2033920', // Stewed/canned prunes in liquid (129 kcal) != dried prunes
  'chermoula:2386137', // Commercial jarred marinade (28.6 g fat) != house chermoula
  'harissa paste:2546030', // Oil-free/rounded commercial harissa paste
  'grouper:1460011', // Grouper cheeks != grouper fillet
])

const ALCOHOL_OR_ACID_KEY_RE = /\b(vodka|beer|wine|vinegar|mirin)\b/i
const ZERO_CALORIE_MINERAL_KEY_RE = /^(?:baking soda|water|salt|coarse sea salt|sea salt|flaky sea salt|kosher salt)$/i
const FAST_FOOD_OR_BRAND_DISH_RE =
  /^(?:SUBWAY|DENNY'S|MCDONALD'S|BURGER KING|WENDY'S|TACO BELL|KFC|PIZZA HUT|DOMINO'S|CHICK-FIL-A|SMART SOUP)\b/i

export function isValidPer100gEntry(key, entry) {
  if (!entry?.resolved || !entry.per100g) return false
  const fdcId = entry.fdcId != null ? Number(entry.fdcId) : null
  if (fdcId != null && BLOCKED_FDC_IDS.has(fdcId)) return false
  if (fdcId != null && BLOCKED_KEY_FDC_PAIRS.has(`${key}:${fdcId}`)) return false
  if (typeof entry.name === 'string' && FAST_FOOD_OR_BRAND_DISH_RE.test(entry.name)) return false

  const p = entry.per100g
  if (p.kcal == null || p.protein_g == null || p.fat_g == null || p.carbs_g == null) return false

  const protein = Number(p.protein_g)
  const fat = Number(p.fat_g)
  const carbs = Number(p.carbs_g)
  const kcal = Number(p.kcal)
  const fiber = p.fiber_g != null ? Number(p.fiber_g) : 0
  const sugar = p.sugar_g != null ? Number(p.sugar_g) : 0

  if ([protein, fat, carbs, kcal, fiber, sugar].some((n) => !Number.isFinite(n) || n < 0)) {
    return false
  }
  if (protein > 100 || fat > 100 || carbs > 100) return false
  if (protein + fat + carbs > 100.5) return false
  if (kcal > 910) return false
  if (p.fiber_g != null && fiber > carbs + 0.25) return false
  if (p.sugar_g != null && sugar > carbs + 0.5) return false
  if (p.fiber_g != null && p.sugar_g != null && fiber + sugar > carbs + 2) return false

  // Reject 0-rounded Branded spices/herbs/condiments except pure mineral leaveners/water/salt
  if (kcal === 0 && protein === 0 && fat === 0 && carbs === 0 && !ZERO_CALORIE_MINERAL_KEY_RE.test(key)) {
    return false
  }

  // Atwater thermodynamic consistency (allowing alcohol / acetic acid energy on spirits & vinegars)
  const isAlcoholOrAcid = ALCOHOL_OR_ACID_KEY_RE.test(key)
  if (!isAlcoholOrAcid) {
    if (kcal > 100 && protein + fat + carbs === 0) return false
    if (carbs >= 25 && kcal === 0) return false
    const grossAtwater = protein * 4 + carbs * 4 + fat * 9
    const netCarbAtwater = protein * 4 + Math.max(0, carbs - fiber) * 4 + fiber * 2 + fat * 9
    const maxPlausibleKcal = grossAtwater * 1.35 + 35
    const minPlausibleKcal = netCarbAtwater * 0.65 - 35
    if (kcal > maxPlausibleKcal) return false
    if (netCarbAtwater > 100 && kcal < minPlausibleKcal) return false
  }

  if (/\bwater\b/i.test(key) && !/orange blossom|rose/i.test(key) && (kcal > 0 || sugar > 0 || fat > 0 || protein > 0)) {
    return false
  }
  if (/\bsalt\b/i.test(key) && !/butter|sugar|olive|caper/i.test(key) && (kcal > 10 || fat > 1 || carbs > 5)) {
    return false
  }

  return true
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain) {
  const dictionary = JSON.parse(await readFile(dictionaryPath, 'utf8'))

  const siteEntries = Object.entries(dictionary.entries ?? {}).filter(
    ([, entry]) => Array.isArray(entry.sites) && entry.sites.includes(SITE_ID),
  )

  const resolved = {}
  let rejected = 0
  for (const [key, entry] of siteEntries) {
    if (!entry.resolved || !entry.per100g) continue
    if (!isValidPer100gEntry(key, entry)) {
      rejected += 1
      continue
    }
    resolved[key] = {
      display: entry.display ?? key,
      fdcId: entry.fdcId ?? null,
      name: entry.name ?? null,
      dataType: entry.dataType ?? null,
      confidence: entry.confidence ?? null,
      per100g: entry.per100g,
    }
  }

  const artifact = {
    source: 'TrueAPI portfolio ingredient dictionary (USDA FoodData Central)',
    attribution: 'Nutrition data: USDA FoodData Central',
    sourceUrl: 'https://fdc.nal.usda.gov',
    fetchedAt: dictionary.fetchedAt ?? null,
    coverage: { resolved: Object.keys(resolved).length, total: siteEntries.length },
    entries: resolved,
  }

  await writeFile(outPath, `${JSON.stringify(artifact, null, 2)}\n`, 'utf8')

  // Guard: a refresh that resolves nothing is almost certainly a bad bundle.
  if (artifact.coverage.resolved === 0 && artifact.coverage.total > 0) {
    console.error('[build-nutrition] no site ingredients resolved — refusing to ship an empty artifact')
    process.exit(1)
  }

  console.log(
    `[build-nutrition] ${artifact.coverage.resolved}/${artifact.coverage.total} ` +
      `site ingredients resolved (${rejected} mismatched/invalid FDC entries excluded); wrote ${path.relative(repoRoot, outPath)} ` +
      `(fetchedAt ${artifact.fetchedAt ?? 'unknown'})`,
  )
}
