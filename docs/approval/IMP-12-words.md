# IMP-12 words sheet — The Maghreb Culinary Codex (www.tasteofmedina.com)

Task: repair the Recipe structured data. Audited 2026-12-19 (America/Los_Angeles) against
https://developers.google.com/search/docs/appearance/structured-data/recipe (opened 2026-12-19).

## Reader-facing words added or changed

**None.** No title, meta description, heading, sentence, label or alt text changed. A before-and-after
comparison of all 120 built recipe pages and the home page shows the markup outside `<script>` elements
is identical; only the JSON-LD changed.

Structured data is read by search engines rather than visitors, so every changed value is listed here.

| file | where it shows | old words | new words | the fact and source it rests on |
| --- | --- | --- | --- | --- |
| `lib/packet-render.ts` (`packetJsonld`) | Recipe JSON-LD, `recipeInstructions[].name`, 96 packet pages, 321 steps | `Step 1`, `Step 2`, … | (removed; the step `text` is unchanged) | Google's Recipe guidance for `HowToStep.name`: it must describe the step — "Don't use non-descriptive text (for example, "Step 1: [text]")". Source: the Google page above, opened 2026-12-19 |
| `lib/packet-render.ts` (`packetJsonld`) | Recipe JSON-LD `totalTime`, 12 packet pages | see the table below | (removed) | The page's own recipe card states a range, or a total that leaves time out. Source: the recipe card on each page (`content/packets/<id>.json`), read 2026-12-19 |
| `lib/packet-render.ts` (`packetJsonld`) | Recipe JSON-LD `cookTime`, recipe 73 | `PT6H` | (removed) | The card says "Cook: 6–12 h (unattended)": a range, not one amount |
| `lib/packet-render.ts` (`packetJsonld`) | Recipe JSON-LD `prepTime`, recipe 120 | `PT10M` | (removed) | The card says "Prep: No prep (a 10 min bloom)" |
| `lib/schema.ts` (`buildRecipeJsonLd`) | Recipe JSON-LD `totalTime`, 4 pages | see the table below | (removed) | The page states a range, or a time plus fermenting. Source: `lib/data/recipe-details.json`, read 2026-12-19 |

### Time values left out, page by page

| page | what the page says | old value | left out |
| --- | --- | --- | --- |
| 18 Lablabi Chickpea Bowl | Total: About 30 minutes (plus cooking the chickpeas) | `PT30M` | `totalTime` |
| 38 Chicken Pastilla | Total: About 3 hours (plus the warqa's prep or thaw) | `PT3H` | `totalTime` |
| 39 Rfissa with Fenugreek | Total: About 2 hours 15 minutes (plus the msemen or store bridge) | `PT2H15M` | `totalTime` |
| 52 Kaddid Dried Beef Couscous | Total: About 3 hours (plus curing and soaks) | `PT3H` | `totalTime` |
| 54 Osban Stuffed Tripe | Total: About 3 hours (plus soaks) | `PT3H` | `totalTime` |
| 73 Huevos Haminados | Cook: 6–12 h (unattended) · Total: 6 h 5 min – 12 h | `PT6H` · `PT18H5M` | `cookTime`, `totalTime` |
| 92 Preserved Lemons | Total: 25 min plus the 3–4 week cure | `PT25M` | `totalTime` |
| 95 Smen | Total: 30 min plus the aging (from 2 weeks to years) | `PT30M` | `totalTime` |
| 104 Pickled Turnips | Total: 25 min plus 5 days' pickling | `PT25M` | `totalTime` |
| 108 Cardoon Pickle | Total: 50 min plus 5 days' pickling | `PT50M` | `totalTime` |
| 119 Mint Tea | Total: 15 min (plus the ceremony's pour) | `PT15M` | `totalTime` |
| 120 Saffron | Prep: No prep (a 10 min bloom) · Total: The reading (5 min) plus the bloom (10 min) | `PT10M` · `PT5M` | `prepTime`, `totalTime` |
| 107 Orange Blossom Water | 1-2 hours | `PT1H` | `totalTime` |
| 113 Preserved Green Chilies | 15 minutes, plus 2 weeks fermenting | `PT15M` | `totalTime` |
| 114 Msir Salt-Cured Citrus | 20 minutes, plus 4 weeks | `PT20M` | `totalTime` |
| 118 Fermented Caper Berries | 15 minutes, plus 3-4 weeks fermenting | `PT15M` | `totalTime` |

## What was checked, per recipe (120 pages)

Three generators produce these pages: 96 from committed content packets, 9 from the answer-led
edition, 14 from the canonical record, and recipe 15 (Snail Babbouche Broth) is on method review and
correctly carries no Recipe object.

| field | state | action |
| --- | --- | --- |
| `name` (required) | present; equals the visible `h1` | none |
| `image` (required) | one absolute `https://www.tasteofmedina.com/images/recipes/<id>.webp`; file exists | none. The 16x9, 4x3 and 1x1 crops the packets list do not exist on this site: `public/images/recipes/` holds one 1024x1024 WebP per recipe (1,048,576 pixels, above Google's 50K floor) |
| `author` | Organization `The Maghreb Culinary Codex` | none |
| `datePublished` | not emitted | **left out: no publish date is held.** No recipe record, packet or content file carries one; the packet `generated_at` stamp is a build time, not a publish date. UNKNOWN |
| `description` | the lead paragraph, or the meta description on answer-led pages | none |
| `prepTime` | ISO 8601 on 95 | left out on 24: the 23 non-packet recipes state one time only, and recipe 120's card says "No prep" |
| `cookTime` | ISO 8601 on 89 | left out on 30: the same 23, six "No cook" recipes, and recipe 73's range |
| `totalTime` | ISO 8601 on 99 | **fixed:** left out on the 16 pages above where the page does not state one amount |
| `recipeYield` | present; equals the visible yield | none |
| `recipeIngredient` | 887 lines across 119 recipes, each on the visible page | none |
| `recipeInstructions` | 418 HowToStep items, each on the visible page | **fixed:** the `Step N` label is no longer sent as a step name |
| `recipeCategory` | packet pages carry the slug (`street-food`, `pantry`, `tagine`, `sephardic`); other pages the category name | none. See note |
| `recipeCuisine` | a named cuisine on packet and answer-led pages; the constant `North African` on the 14 canonical-record pages | none. See note |
| `keywords` | present on 96 packet pages | left out on 23: the records hold no keyword terms. `region` on those records is a city name, not a keyword in Google's sense, so nothing is guessed |
| `nutrition` | not emitted | left out: the site holds per-ingredient USDA data but no per-recipe total, and `AGENTS.md` forbids unverified `NutritionInformation` |
| `aggregateRating`, `review` | not emitted | left out: no real ratings or reviews |

Home page: one `@graph` block (Organization, WebSite, WebPage, ItemList, FAQPage). No Recipe object.

## Notes for the owner (no change made)

- `keywords` on the 96 packet pages repeat the cuisine and the category (`Tunisian, street-food`).
  Google's page says "Don't use a tag that's actually a `recipeCategory` or `recipeCuisine`". Choosing
  other terms is editorial, so they are left as they are.
- The packet instruction lists show literal `**…**` marks around each step's lead sentence on the
  visible page (for example `/recipes/1`). The JSON-LD carries the same sentences without the marks.
  This task had to leave the visible page alone, so it is reported, not fixed.
- Total times now follow one rule on all three generators: a total is sent only when the page states
  one amount. On recipe 119 the "plus the ceremony's pour" note costs the page its `totalTime`; if
  that reads as too strict, the rule is the `total &&` line in `statedMinutes` in `lib/packet-render.ts`.
