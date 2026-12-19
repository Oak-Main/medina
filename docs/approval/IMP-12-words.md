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
| `keywords` | present on 96 packet pages | **fixed in the follow-up below:** left out on every page. The 96 packet values were the cuisine and the category repeated, and the other records hold no keyword terms. `region` on those records is a city name, not a keyword in Google's sense, so nothing is guessed |
| `nutrition` | not emitted | left out: the site holds per-ingredient USDA data but no per-recipe total, and `AGENTS.md` forbids unverified `NutritionInformation` |
| `aggregateRating`, `review` | not emitted | left out: no real ratings or reviews |

Home page: one `@graph` block (Organization, WebSite, WebPage, ItemList, FAQPage). No Recipe object.

## Notes for the owner (no change made)

- ~~`keywords` on the 96 packet pages repeat the cuisine and the category (`Tunisian, street-food`).~~
  Decided 2026-12-19: the repeating values are left out. See the follow-up section at the end of this
  sheet. Adding real keyword terms would be editorial, so none is written.
- The packet instruction lists show literal `**…**` marks around each step's lead sentence on the
  visible page (for example `/recipes/1`). The JSON-LD carries the same sentences without the marks.
  This task had to leave the visible page alone, so it is reported, not fixed.
- Total times now follow one rule on all three generators: a total is sent only when the page states
  one amount. On recipe 119 the "plus the ceremony's pour" note costs the page its `totalTime`; if
  that reads as too strict, the rule is the `total &&` line in `statedMinutes` in `lib/packet-render.ts`.

## Follow-up: keyword values left out (branch `zc/imp-12-medina-keywords`, 2026-12-19)

**Reader-facing words added or changed: none.** A before-and-after comparison of the 121 built pages
(120 recipes and the home page) of `main` (`63db25f`) and this branch shows the markup outside
`<script>` elements is identical on all 121. The one other difference is the position of Next.js's
internal `<meta name="next-size-adjust">` tag on 6 pages; it moves between any two builds and is not
content. Only the JSON-LD changed, on 96 pages, and only its `keywords`.

| file | where it shows | old words | new words | the fact and source it rests on |
| --- | --- | --- | --- | --- |
| `lib/packet-render.ts` (`packetJsonld`) | Recipe JSON-LD `keywords`, 96 packet pages | 19 distinct values, for example `Tunisian, street-food` | (removed) | Every value is that page's own `recipeCuisine` and `recipeCategory`, which stay in the JSON-LD under their own names. Google: "Don't use a tag that's actually a `recipeCategory` or `recipeCuisine`." Source: the Google page above, opened 2026-12-19; `content/packets/<id>.json`, read 2026-12-19 |

No other term is held in any packet, so nothing replaces the removed values. A future packet that
carries a term of its own keeps it: the rule drops only the terms that repeat the cuisine or the
category, and leaves the property out when nothing else remains.

### Keyword values left out, page by page

| page | old `keywords` | `recipeCuisine` (unchanged) | `recipeCategory` (unchanged) |
| --- | --- | --- | --- |
| 1 Tunisian Brik | `Tunisian, street-food` | Tunisian | street-food |
| 10 Fricassé Sandwich | `Tunisian, street-food` | Tunisian | street-food |
| 100 Matbucha — The Cooked Pepper-Tomato of the Salad Course | `Moroccan, pantry` | Moroccan | pantry |
| 101 Filfel Chuma — The Libyan Honey-Fire | `Libyan, pantry` | Libyan | pantry |
| 104 Pickled Turnips — The Pink Jar of the Sandwich Block | `Lebanese, pantry` | Lebanese | pantry |
| 105 Mechouia — The Fire-Roasted Salad of the Council | `Tunisian, pantry` | Tunisian | pantry |
| 108 Cardoon Pickle — The Wild Winter's Own Jar | `Moroccan, pantry` | Moroccan | pantry |
| 112 Garlic Confit — The Head's Mercy | `Moroccan, pantry` | Moroccan | pantry |
| 116 Cumin Salt — The Street Block's Own Shaker | `Tunisian, pantry` | Tunisian | pantry |
| 119 Atay — The Mint Tea Ceremony | `Moroccan, pantry` | Moroccan | pantry |
| 120 Saffron — The Bloom and the Thread's Economy | `Moroccan, pantry` | Moroccan | pantry |
| 14 Grilled Sardine Skewers | `Moroccan, street-food` | Moroccan | street-food |
| 17 Feseekh Rolls | `Egyptian, street-food` | Egyptian | street-food |
| 18 Lablabi Chickpea Bowl | `Tunisian, street-food` | Tunisian | street-food |
| 19 Kebda Iskandarani | `Egyptian, street-food` | Egyptian | street-food |
| 2 Egyptian Koshari | `Egyptian, street-food` | Egyptian | street-food |
| 20 Zaalouk Baguette | `Moroccan, street-food` | Moroccan | street-food |
| 21 Batbout Sliders | `Moroccan, street-food` | Moroccan | street-food |
| 22 Chakchouka Wrap | `Tunisian, street-food` | Tunisian | street-food |
| 23 Fried Whitebait Cornet | `Moroccan, street-food` | Moroccan | street-food |
| 24 Harira Night Cup | `Moroccan, street-food` | Moroccan | street-food |
| 26 Kaak Warka Rings | `Tunisian, street-food` | Tunisian | street-food |
| 27 Grilled Corn with Cumin | `Moroccan, street-food` | Moroccan | street-food |
| 28 Douara Offal Skewers | `Moroccan, street-food` | Moroccan | street-food |
| 29 Chermoula — The Marinade of the Sea | `Moroccan, pantry` | Moroccan | pantry |
| 3 Maakouda Potato Fritters | `Moroccan, street-food` | Moroccan | street-food |
| 30 Roasted Chestnut Cone | `Moroccan, street-food` | Moroccan | street-food |
| 31 Chicken M'qualli with Preserved Lemon | `Moroccan, tagine` | Moroccan | tagine |
| 32 Lamb M'hammar | `Moroccan, tagine` | Moroccan | tagine |
| 33 Kefta Mkaouara | `Moroccan, tagine` | Moroccan | tagine |
| 34 Seven-Vegetable Couscous | `Moroccan, tagine` | Moroccan | tagine |
| 35 Lamb Tangia | `Moroccan, tagine` | Moroccan | tagine |
| 36 Beef Tagine with Prunes | `Moroccan, tagine` | Moroccan | tagine |
| 37 Fish Tagine Chermoula | `Moroccan, tagine` | Moroccan | tagine |
| 38 Chicken Pastilla | `Moroccan, tagine` | Moroccan | tagine |
| 39 Rfissa with Fenugreek | `Moroccan, tagine` | Moroccan | tagine |
| 4 Khobz — The Round Loaf of the Everyday Table | `Moroccan, pantry` | Moroccan | pantry |
| 40 Djej Bil Zaytoun | `Moroccan, tagine` | Moroccan | tagine |
| 41 Mrouzia Honey Lamb | `Moroccan, tagine` | Moroccan | tagine |
| 42 Chtitha Djej | `Algerian, tagine` | Algerian | tagine |
| 43 Loubia White Bean Stew | `Moroccan, tagine` | Moroccan | tagine |
| 44 Molokhia with Rabbit | `Egyptian, tagine` | Egyptian | tagine |
| 45 Fasolia Green Bean Stew | `Tunisian, tagine` | Tunisian | tagine |
| 46 Camel Meat Tagine | `Moroccan, tagine` | Moroccan | tagine |
| 47 Quince & Lamb Tagine | `Moroccan, tagine` | Moroccan | tagine |
| 48 Artichoke & Pea Tagine | `Moroccan, tagine` | Moroccan | tagine |
| 5 Bocadillo de Calamares | `Spanish, street-food` | Spanish | street-food |
| 50 Chicken with Almonds & Eggs | `Moroccan, tagine` | Moroccan | tagine |
| 51 Sardine Meatball Tagine | `Moroccan, tagine` | Moroccan | tagine |
| 52 Kaddid Dried Beef Couscous | `Moroccan, tagine` | Moroccan | tagine |
| 53 Marqa Hlowa Sweet Stew | `Algerian, tagine` | Algerian | tagine |
| 54 Osban Stuffed Tripe | `Libyan, tagine` | Libyan | tagine |
| 55 Chakhchoukha Ravioli Stew | `Algerian, tagine` | Algerian | tagine |
| 57 Berkoukes Pearl Couscous | `Algerian, tagine` | Algerian | tagine |
| 58 Lamb & Cardoon Tagine | `Moroccan, tagine` | Moroccan | tagine |
| 59 Squid & Chickpea Marqa | `Tunisian, tagine` | Tunisian | tagine |
| 6 Sfenj Doughnuts | `Moroccan, street-food` | Moroccan | street-food |
| 60 Goat Tagine with Figs | `Moroccan, tagine` | Moroccan | tagine |
| 61 Shakshuka | `Libyan, sephardic` | Libyan | sephardic |
| 62 Mafroum Stuffed Potatoes | `Libyan, sephardic` | Libyan | sephardic |
| 64 Chraime Spiced Fish | `Libyan, sephardic` | Libyan | sephardic |
| 65 Skhina Sabbath Stew | `Moroccan, sephardic` | Moroccan | sephardic |
| 66 Mina de Matza | `Sephardic, sephardic` | Sephardic | sephardic |
| 67 Boyos de Pan | `Sephardic, sephardic` | Sephardic | sephardic |
| 68 Sfenj for Hanukkah | `Moroccan, sephardic` | Moroccan | sephardic |
| 69 Trout with Preserved Lemon | `Moroccan, sephardic` | Moroccan | sephardic |
| 7 Bessara Fava Soup | `Moroccan, street-food` | Moroccan | street-food |
| 70 Couscous with Osban | `Libyan, sephardic` | Libyan | sephardic |
| 71 Fijuelas Fried Ribbons | `Sephardic, sephardic` | Sephardic | sephardic |
| 72 Adafina Chickpea Pot | `Sephardic, sephardic` | Sephardic | sephardic |
| 73 Huevos Haminados | `Sephardic, sephardic` | Sephardic | sephardic |
| 74 Lubia — Black-Eyed Peas for the New Year | `Sephardic, sephardic` | Sephardic | sephardic |
| 76 Sfiria — Chicken Croquettes of the Sabbath Replica | `Sephardic, sephardic` | Sephardic | sephardic |
| 77 Mouna — The Orange Brioche of Oran | `Sephardic, sephardic` | Sephardic | sephardic |
| 78 Pastel de Carne — The Sephardic Meat Pie of the Double Crust | `Sephardic, sephardic` | Sephardic | sephardic |
| 79 Ktzitzot Dagim — Fish Cakes of the Port | `Sephardic, sephardic` | Sephardic | sephardic |
| 8 Hawawshi | `Egyptian, street-food` | Egyptian | street-food |
| 80 Marqa Batata — Sweet-Sour Potatoes of the Pantry Pot | `Sephardic, sephardic` | Sephardic | sephardic |
| 81 Dafina with Kouclas — The Dumpling Seat of the Sabbath Pot | `Sephardic, sephardic` | Sephardic | sephardic |
| 82 Fritada de Espinaca — The Spinach Frittata of the Weekday Spanish Table | `Sephardic, sephardic` | Sephardic | sephardic |
| 83 Debla — Fried Roses in Orange Syrup | `Sephardic, sephardic` | Sephardic | sephardic |
| 84 Salona — Sweet-Sour Fish of the Libyan Sabbath | `Libyan, sephardic` | Libyan | sephardic |
| 85 Arroz a la Bomba — The Sephardic Rice Timbale of the Celebration Table | `Sephardic, sephardic` | Sephardic | sephardic |
| 86 Ojja with Merguez — Eggs Poached in the Sausage's own Fire | `Tunisian, sephardic` | Tunisian | sephardic |
| 87 Kaak b'Yansoun — Anise Rings of the Sephardic Coffee Tray | `Sephardic, sephardic` | Sephardic | sephardic |
| 88 Loubia b'Dersa — White Beans in the Garlic Emulsion | `Tunisian, sephardic` | Tunisian | sephardic |
| 89 Terfess — Desert Truffles of the Spring Souk | `Tunisian, sephardic` | Tunisian | sephardic |
| 9 Ta'ameya Falafel | `Egyptian, street-food` | Egyptian | street-food |
| 90 Boulettes de Poisson — Fish Balls in the Chermoula Pan | `Tunisian, sephardic` | Tunisian | sephardic |
| 91 Harissa — The Pepper Paste That Runs the Kitchen | `Tunisian, pantry` | Tunisian | pantry |
| 92 Preserved Lemons — The Jar That Seasons the Tagine Block | `Moroccan, pantry` | Moroccan | pantry |
| 94 Ras el Hanout — The House's Own Blend | `Moroccan, pantry` | Moroccan | pantry |
| 95 Smen — The Aged Butter of the Berber Pantry | `Moroccan, pantry` | Moroccan | pantry |
| 97 Dukkah — The Nut and Spice Dust of the Bread Basket | `Egyptian, pantry` | Egyptian | pantry |
| 98 Tabil — The Tunisian Spice of the Coriander Seed | `Tunisian, pantry` | Tunisian | pantry |
| 99 Zhug — The Green Fire of the Yemenite Quarter | `Yemenite, pantry` | Yemenite | pantry |

### Counts on this branch (118 pages carry a Recipe object; 2 are on method review)

Before: `keywords` present on 96 pages. After: `keywords` present on 0 pages. Every other field is
unchanged page for page: `name` 118, `image` 118, `author` 118, `dateModified` 118, `description` 118,
`prepTime` 95, `cookTime` 89, `totalTime` 99, `recipeYield` 118, `recipeIngredient` 118 (871 lines),
`recipeInstructions` 118 (413 HowToStep items), `recipeCategory` 118, `recipeCuisine` 118;
`datePublished`, `nutrition`, `aggregateRating` and `review` are not emitted.

The site-wide HTML `<meta name="keywords">` in `app/layout.tsx` is a different thing (an HTML tag for
the whole site, not a property of a Recipe) and is not changed here.

`tests/recipe-jsonld.mjs` now fails a page whose `keywords` only repeat its cuisine and category.
Against the unchanged `main` build it fails 96 of 122 tests; on this branch it passes 122 of 122.
