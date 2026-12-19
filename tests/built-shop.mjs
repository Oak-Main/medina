import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// Source and behavior contract, retrieved 2026-12-06:
// https://github.com/Oak-Main/medina/blob/main/lib/affiliates.ts
// https://github.com/Oak-Main/medina/blob/main/lib/bibliography.ts
// This check reads local build output only. It never requests an affiliate URL.
const expectedItems = {
  11: [],
  12: ['Prepared Harissa Paste'],
  13: ['Prepared Harissa Paste', 'Fine Semolina Flour'],
  15: [],
  16: ['Culinary Argan Oil', 'Fine Semolina Flour'],
  25: ['Deep-Fry Thermometer'],
  49: ['Preserved Lemons', 'Moroccan / Kalamata Olives'],
  56: [],
  63: [],
  75: [],
}

const shopTag = process.env.EXPECT_SHOP_TAG?.trim() || null
const details = JSON.parse(readFileSync(new URL('../lib/data/recipe-details.json', import.meta.url)))
const rows = []

for (const [idText, labels] of Object.entries(expectedItems)) {
  const id = Number(idText)
  const detail = details.find(row => row.id === id)
  assert.ok(detail, `recipe ${id}: source detail missing`)
  const html = readFileSync(new URL(`../.next/server/app/recipes/${id}.html`, import.meta.url), 'utf8')
  const shopRendered = html.includes('Shop this recipe')
  const hasBookCitation = detail.crossRefCodes.some(code => code.startsWith('B'))

  if (shopTag && labels.length > 0) {
    assert.equal(shopRendered, true, `recipe ${id}: configured shop module missing`)
    for (const label of labels) assert.ok(html.includes(label), `recipe ${id}: missing ${label}`)
    assert.ok(html.includes(`tag=${shopTag}`), `recipe ${id}: configured search tag missing`)
    assert.ok(html.includes('https://www.amazon.com/s?'), `recipe ${id}: pantry search URL missing`)
    assert.ok(html.includes('Disclosure:'), `recipe ${id}: shop disclosure missing`)
    assert.ok(html.includes('/affiliate-disclosure'), `recipe ${id}: disclosure route missing`)
    assert.ok(
      html.includes('rel="sponsored noopener nofollow"'),
      `recipe ${id}: sponsored link behavior missing`,
    )
  } else {
    assert.equal(shopRendered, false, `recipe ${id}: unexpected shop module`)
    assert.equal(html.includes('tag=test-only'), false, `recipe ${id}: leaked test-only tag`)
  }

  if (hasBookCitation) {
    assert.ok(html.includes('https://www.amazon.com/s?k='), `recipe ${id}: independent book citation missing`)
    assert.ok(
      html.includes('Book links go to Amazon without an affiliate tag.'),
      `recipe ${id}: book disclosure missing`,
    )
    assert.ok(
      html.includes('rel="noopener noreferrer"'),
      `recipe ${id}: direct book citation behavior missing`,
    )
  }
  assert.equal(html.includes('tag=tasteofmedina-20'), false, `recipe ${id}: closed store tag remains`)
  assert.equal(html.includes('amazon.com/dp/'), false, `recipe ${id}: unexpected exact product link`)

  rows.push({
    recipe: id,
    mode: shopTag ? 'configured' : 'unconfigured',
    kind: labels.length ? (id === 25 ? 'equipment-search' : 'pantry-search') : 'no-shop',
    expected: labels,
    shopRendered,
    bookCitation: hasBookCitation,
    result: 'PASS',
  })
}

const report = {
  schema: 'medina-built-affiliate-check/v1',
  build: shopTag ? 'configured with test-only shop tag' : 'unconfigured',
  control: 'recipe 11 stays no-shop while its B6 book citation remains independent',
  rows,
}
console.log(JSON.stringify(report, null, 2))
console.log(
  `built-shop: ${report.build}; ${rows.length}/${rows.length} rows pass; no exact product links; no merchant requests`,
)
