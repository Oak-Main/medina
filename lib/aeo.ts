import { NUTRITION_COVERAGE, NUTRITION_SOURCE_URL } from './nutrition'
import { CATEGORIES, RECIPES, type Category, type Recipe } from './recipes'
import { SITE_NAME, SITE_URL } from './schema'

export const AEO_LAST_UPDATED = '2026-12-14'
export const PUBLISHER_LEGAL_NAME = 'Oak and Main Developers LLC'
export const PUBLISHED_RECIPE_COUNT = RECIPES.length
export const PUBLISHED_CATEGORY_COUNT = CATEGORIES.length

export const USDA_FSIS_TEMP_URL =
  'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart'
export const FDA_ALLERGENS_URL =
  'https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies'
export const NCHFP_PICKLING_URL =
  'https://nchfp.uga.edu/how/pickle/general-information-pickling/'

export type KeyFactItem = {
  label: string
  text: string
  linkLabel: string
  href: string
}

export const MAGHREB_KEY_FACTS: KeyFactItem[] = [
  {
    label: 'Archive scope',
    text: `${SITE_NAME} (www.tasteofmedina.com) publishes ${PUBLISHED_RECIPE_COUNT} live source-led recipe records across ${PUBLISHED_CATEGORY_COUNT} categories with zero fabricated star ratings; browse the`,
    linkLabel: 'complete 120-recipe index',
    href: `${SITE_URL}/recipes`,
  },
  {
    label: 'Regional traditions',
    text: 'Records preserve distinct Moroccan, Tunisian, Algerian, Libyan, Egyptian, and Sephardic culinary methods across ras el hanout, harissa, preserved lemons, smen, tagines, and couscous; read our',
    linkLabel: 'editorial standards',
    href: `${SITE_URL}/editorial-standards`,
  },
  {
    label: 'Food safety & nutrition',
    text: `Every meat, poultry, fish, and reheated dish should be verified against primary temperature thresholds (165°F / 74°C poultry, 160°F / 71°C ground kefta, 145°F / 63°C whole cuts and finfish) via the`,
    linkLabel: 'USDA FSIS safe temperature chart',
    href: USDA_FSIS_TEMP_URL,
  },
  {
    label: 'Publisher & nutrition audit',
    text: `Operated by ${PUBLISHER_LEGAL_NAME} as a read-only archive with ${NUTRITION_COVERAGE.resolved} of ${NUTRITION_COVERAGE.total} single-ingredient per-100 g reference entries verified against`,
    linkLabel: 'USDA FoodData Central',
    href: NUTRITION_SOURCE_URL,
  },
]

export type MaghrebStapleRow = {
  staple: string
  region: string
  role: string
  safety: string
}

export const MAGHREB_STAPLES_MATRIX: MaghrebStapleRow[] = [
  {
    staple: 'Ras el Hanout',
    region: 'Morocco (Marrakech, Fez)',
    role: 'Aromatic multi-spice blend (cinnamon, cardamom, nutmeg, ginger, mace) for mrouzia and slow braises.',
    safety: 'Verify packaged spice allergen labels; cook whole lamb or beef cuts to 145°F / 63°C + 3 min rest.',
  },
  {
    staple: 'Tunisian Harissa',
    region: 'Tunisia (Nabeul, Cap Bon)',
    role: 'Sun-dried chili paste pounded with garlic, caraway, and coriander for brik, lablabi, and ojja.',
    safety: 'Refrigerate homemade chili-garlic oil pastes at <=40°F / 4°C; follow USDA FSIS cold-holding guidance.',
  },
  {
    staple: "Preserved Lemons (L'hamd Mraqqad)",
    region: 'Morocco (Safi, Fez)',
    role: 'Salt-cured citrus rind lending bright, floral acidity to chicken m’qualli, olives, and fish tagines.',
    safety: 'Cook poultry tagines to 165°F / 74°C and finfish tagines to 145°F / 63°C; chill cured jars at <=40°F / 4°C.',
  },
  {
    staple: 'Aged Smen',
    region: 'Morocco & Algeria',
    role: 'Salted, fermented clarified butter folded into couscous, lamb m’hammar, and tangia for savory depth.',
    safety: 'Reheat leftovers containing dairy and meat to 165°F / 74°C; check dairy allergen labels.',
  },
  {
    staple: 'Hand-Rolled Steamed Couscous',
    region: 'Morocco, Tunisia, Algeria, Libya',
    role: 'Fine or coarse durum semolina steamed in a couscoussier over spiced vegetable, chickpea, or meat broths.',
    safety: 'Hold cooked grain and broth above 140°F / 60°C or chill within 2 hours to <=40°F / 4°C; wheat allergen.',
  },
  {
    staple: 'Clay Tagine Braising',
    region: 'Morocco, Algeria, Tunisia',
    role: 'Conical earthenware slow-braising returning condensate over lamb, chicken, kefta, or vegetables.',
    safety: 'Verify ground lamb/beef kefta at 160°F / 71°C, whole cuts at 145°F / 63°C + 3 min rest, poultry at 165°F / 74°C.',
  },
]

export type FaqItem = {
  question: string
  answer: string
}

export const MAGHREB_HOME_FAQS: FaqItem[] = [
  {
    question: 'How do Moroccan, Tunisian, Algerian, and Libyan spice blends and staples differ?',
    answer:
      'Moroccan kitchens lean on warm, sweet-savory ras el hanout, saffron, preserved lemons, and aged smen; Tunisian cooking centers on caraway-coriander tabil and fiery Nabeul harissa; Algerian dishes pair ras el hanout with garlic-chili dersa and semolina flatbreads; Libyan and Tripolitanian traditions emphasize bright garlic-caraway filfel chuma and spiced fish chraime.',
  },
  {
    question: 'How many recipes are published in The Maghreb Culinary Codex, and are star ratings shown?',
    answer: `The Maghreb Culinary Codex (www.tasteofmedina.com) publishes ${PUBLISHED_RECIPE_COUNT} static, source-led recipe records across Street Food, Tagines & Stews, Sephardic Traditions, and Condiments. The archive publishes zero fabricated star ratings and separates editorial citations from optional affiliate links.`,
  },
  {
    question: 'What USDA FSIS minimum internal temperatures apply to North African tagines, kefta, and poultry?',
    answer:
      'Use an instant-read thermometer to confirm 165°F / 74°C for poultry and reheated dishes, 160°F / 71°C for ground lamb or beef kefta, 145°F / 63°C with a 3-minute rest for whole cuts of lamb or beef, 145°F / 63°C for finfish, and <=40°F / 4°C for cold holding of condiments and leftovers.',
  },
  {
    question: 'How is ingredient nutrition verified across the archive?',
    answer: `Per-100 g reference notes appear only for single ingredients audited against USDA FoodData Central (${NUTRITION_COVERAGE.resolved} of ${NUTRITION_COVERAGE.total} dictionary entries verified). Composite, mismatched, or unverified ingredients remain blank rather than shipping guessed Recipe nutrition totals.`,
  },
]

export const CATEGORY_CITABLE_NOTES: Record<string, { heading: string; lead: string }> = {
  'street-food': {
    heading: 'Maghreb and North African street-food craft and food safety',
    lead: 'Street Food records in The Maghreb Culinary Codex (www.tasteofmedina.com) document 30 souk and sidewalk classics from Tunis, Algiers, Casablanca, Fez, Cairo, and Tangier—including shattering warqa brik, Algerian karantita and mahjouba, Moroccan maakouda, and Egyptian koshari. Home cooks frying or grilling street dishes should monitor oil temperatures carefully, confirm 160°F / 71°C for ground meat fillings and 145°F / 63°C for finfish or whole cuts, and verify wheat, egg, sesame, and nut allergen labels.',
  },
  'tagines-stews': {
    heading: 'Regional tagines, couscous, and slow-braising safety thresholds',
    lead: 'Tagines & Stews in The Maghreb Culinary Codex (www.tasteofmedina.com) preserve 30 slow-cooked Moroccan, Algerian, Tunisian, and Egyptian pots ranging from Fez chicken m’qualli and Marrakech lamb tangia to Algerian chtitha djej, berkoukes, and overnight Sabbath stews. Because conical clay lids and Dutch ovens retain heat differently across stoves, verify poultry at 165°F / 74°C, ground kefta at 160°F / 71°C, whole lamb or beef cuts at 145°F / 63°C plus a 3-minute rest, and chill leftovers to <=40°F / 4°C within two hours.',
  },
  'sephardic-traditions': {
    heading: 'North African Sephardic culinary heritage and kitchen verification',
    lead: 'Sephardic Traditions in The Maghreb Culinary Codex (www.tasteofmedina.com) gather 30 documented dishes from Moroccan, Tunisian, Libyan, and Algerian Jewish communities—including Tripolitanian chraime and mafroum, Tunisian pkaila, Fez skhina, and Tétouan pastel de carne. Entries cite primary historical cookbooks and food-society archives while highlighting modern USDA FSIS temperature benchmarks (165°F / 74°C for poultry and reheating, 145°F / 63°C for finfish and whole cuts) and allergen checks on nuts, wheat, eggs, and dairy.',
  },
  condiments: {
    heading: 'Maghreb spice blends, chili pastes, and cold-holding guidance',
    lead: 'Condiments in The Maghreb Culinary Codex (www.tasteofmedina.com) detail 30 foundational North African pantry preparations—including Nabeul harissa, Safi preserved lemons, Marrakech ras el hanout, Fez aged smen, Agadir amlou, Tripolitanian filfel chuma, and Egyptian dukkah. Because homemade oil-packed garlic, fresh herb pastes, and salt-cured citrus carry distinct spoilage risks compared with commercial jars, store perishable pastes at <=40°F / 4°C, follow National Center for Home Food Preservation guidance, and inspect tree-nut and sesame allergen labels.',
  },
}

export function buildHomeJsonLd() {
  const featuredIds = [1, 2, 31, 34, 64, 91, 92, 94, 95, 13]
  const featuredRecipes = featuredIds
    .map((id) => RECIPES.find((r) => r.id === id))
    .filter((r): r is Recipe => Boolean(r))

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/#webpage`,
        url: SITE_URL,
        name: `${SITE_NAME} | North African Recipe Archive`,
        description: `Source-led archive of ${PUBLISHED_RECIPE_COUNT} North African and related regional recipe records across Moroccan, Tunisian, Algerian, Libyan, and Sephardic culinary traditions.`,
        dateModified: AEO_LAST_UPDATED,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#featured-records`,
        name: 'Featured North African & Maghreb Recipe Records',
        numberOfItems: PUBLISHED_RECIPE_COUNT,
        itemListElement: featuredRecipes.map((recipe, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: recipe.name,
          url: `${SITE_URL}/recipes/${recipe.id}`,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        mainEntity: MAGHREB_HOME_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  }
}

export function buildRecipeIndexJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/recipes#webpage`,
        url: `${SITE_URL}/recipes`,
        name: `All ${PUBLISHED_RECIPE_COUNT} recipe records`,
        description: `Complete index of ${PUBLISHED_RECIPE_COUNT} source-led North African and related regional recipe records in ${SITE_NAME}.`,
        dateModified: AEO_LAST_UPDATED,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/recipes#itemlist`,
        name: `${SITE_NAME} Recipe Index`,
        numberOfItems: PUBLISHED_RECIPE_COUNT,
        itemListElement: RECIPES.map((recipe, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: recipe.name,
          url: `${SITE_URL}/recipes/${recipe.id}`,
        })),
      },
    ],
  }
}

export function buildCategoryJsonLd(category: { label: Category; slug: string; note: string }, recipes: Recipe[]) {
  const url = `${SITE_URL}/categories/${category.slug}`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        name: `${category.label} recipes`,
        description: `${recipes.length} ${category.label} recipe records in ${SITE_NAME}.`,
        url,
        dateModified: AEO_LAST_UPDATED,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'ItemList',
        '@id': `${url}#itemlist`,
        name: `${category.label} Recipe Records`,
        numberOfItems: recipes.length,
        itemListElement: recipes.map((recipe, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: recipe.name,
          url: `${SITE_URL}/recipes/${recipe.id}`,
        })),
      },
    ],
  }
}

export function buildEditorialStandardsJsonLd() {
  const url = `${SITE_URL}/editorial-standards`
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${url}#webpage`,
    url,
    name: `Editorial standards | ${SITE_NAME}`,
    description: `How ${SITE_NAME} presents ${PUBLISHED_RECIPE_COUNT} North African recipe records, source attributions, audited USDA FoodData Central notes, and USDA FSIS safety references.`,
    dateModified: AEO_LAST_UPDATED,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      legalName: PUBLISHER_LEGAL_NAME,
      url: SITE_URL,
    },
  }
}
