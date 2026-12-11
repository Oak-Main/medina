# Taste of Medina affiliate reconciliation — December 6, 2026 (PT)

## Result and scope

**Placement behavior is already verified live; the added source and built-output checks are verified
on this branch.** All ten requested recipe IDs reconcile to current source. No shop mapping,
tracking ID, disclosure, consent behavior, recipe content, or production configuration changed.
There are no editorial copy markers and no reader-facing wording changes.

The branch adds two package commands and `tests/built-shop.mjs` so the next operator can repeat both
configuration paths without making a merchant request. Local configured builds use the literal
`test-only` tag, never an approved production tracking ID. No affiliate integration was enabled and
no merchant clicks or commissions were observed.

## Sources and entry evidence

All repository and PR sources below were retrieved **2026-12-06**:

- Curated mappings and search builders: https://github.com/Oak-Main/medina/blob/main/lib/affiliates.ts
- Canonical recipe details: https://github.com/Oak-Main/medina/blob/main/lib/data/recipe-details.json
- Book citation mapping: https://github.com/Oak-Main/medina/blob/main/lib/bibliography.ts
- Shop disclosure and sponsored links:
  https://github.com/Oak-Main/medina/blob/main/components/recipe-detail/shop-module.tsx
- Independent book disclosure and consent-preserving link behavior:
  https://github.com/Oak-Main/medina/blob/main/components/recipe-detail/sources-panel.tsx
- Existing source regression: https://github.com/Oak-Main/medina/blob/main/tests/answer-led-shop.mjs
- Approved book tracking ID PR #32: https://github.com/Oak-Main/medina/pull/32
- Latest main PR #43: https://github.com/Oak-Main/medina/pull/43

At **2026-12-06 05:09 PT**, local `main` was
`188bc19529dae713453e840eff10b321eceefebe` (PR #43, merged 2026-12-05T01:34:04Z), the worktree was
clean, and authenticated GitHub listed no open Medina PR. No active owner or newer completion
receipt claimed this work. No queue or closeout job was changed.

Signed-out `https://www.tasteofmedina.com/` returned HTTP 200 from Vercel at 05:10 PT. The response
identified the prerendered `/` path and ETag `d36bf377643d0ec83da67ec2b7fa10ec`; it did not expose a
Git SHA. Therefore the serving revision's available public identifiers are recorded, but equivalence
between the deployed revision and `188bc19` is **not proven** from public headers alone.

## Reconciliation — one row per requested placement decision

“Pantry search” and “equipment search” mean `amazonSearchUrl(...)` search URLs, not exact product
links. Book citations use `amazonBookUrl(...)` independently of the optional shop configuration.
Every listed book citation uses the already-approved `tasteofmedina-20` ID and existing disclosure.

| Recipe | Decision in configured test | Kind | Independent citation | Unconfigured test | Live result |
| --- | --- | --- | --- | --- | --- |
| 11 — Chapati Zanzibari | No shop links | No-shop control | B6 book + W14 site | No shop; B6 remains | PASS: no shop; B6 disclosure present |
| 12 — Karantita | Prepared Harissa Paste | Pantry search | W15 + W16 sites; no book | No shop | PASS: unconfigured live, no shop |
| 13 — Mahjouba Semolina Crêpe | Prepared Harissa Paste; Fine Semolina Flour | Pantry searches | W9 + W15 sites; no book | No shop | PASS: unconfigured live, no shop |
| 15 — Snail Babbouche Broth | No shop links | No-shop decision | B1 book + W16 site | No shop; B1 remains | PASS: no shop; B1 disclosure present |
| 16 — Msemen with Amlou | Culinary Argan Oil; Fine Semolina Flour | Pantry searches | B1 book + W2 site | No shop; B1 remains | PASS: unconfigured live; B1 remains |
| 25 — Mombar Rice Sausage | Deep-Fry Thermometer | Equipment search | B7 book + W6 site | No shop; B7 remains | PASS: unconfigured live; B7 remains |
| 49 — Bakoula Mallow Stew | Preserved Lemons; Moroccan / Kalamata Olives | Pantry searches | B8 book + W1 site | No shop; B8 remains | PASS: unconfigured live; B8 remains |
| 56 — Dfina Sabbath Stew | No shop links | No-shop decision | B4 book + W10 site | No shop; B4 remains | PASS: no shop; B4 disclosure present |
| 63 — Pkaila Spinach & Beans | No shop links; fresh mint is not a tea-blend match | No-shop decision | B4 book + W11 site | No shop; B4 remains | PASS: no shop; B4 disclosure present |
| 75 — Tbikha Vegetable Stew | No shop links; fresh/shelled favas do not establish dried product | No-shop decision | B3 book + W4 site | No shop; B3 remains | PASS: no shop; B3 disclosure present |

No row is an exact-product placement. The configured test emits search links only; the built check
also rejects `amazon.com/dp/` in all ten pages.

## Actual checks and observed output

Install used the lockfile without package lifecycle scripts:

```powershell
corepack pnpm install --frozen-lockfile --ignore-scripts
```

Source-level configured and unconfigured paths:

```powershell
corepack pnpm test:affiliates
```

Observed: **12 tests, 12 passed, 0 failed**. This covers all ten IDs in both modes, the independent
book citation tag in both modes, and separation of the citation ID from the optional shop tag.

Unconfigured built module:

```powershell
Remove-Item Env:NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG -ErrorAction SilentlyContinue
Remove-Item Env:EXPECT_SHOP_TAG -ErrorAction SilentlyContinue
corepack pnpm build
corepack pnpm test:affiliates:built
```

Configured built module (local test tag only):

```powershell
$env:NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG = 'test-only'
corepack pnpm build
$env:EXPECT_SHOP_TAG = 'test-only'
corepack pnpm test:affiliates:built
Remove-Item Env:EXPECT_SHOP_TAG
Remove-Item Env:NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG
```

Both builds compiled, passed TypeScript, and generated 135/135 static pages. The built check emits
one JSON row per recipe and finishes:

```text
built-shop: unconfigured; 10/10 rows pass; no exact product links; no merchant requests
built-shop: configured with test-only shop tag; 10/10 rows pass; no exact product links; no merchant requests
```

The unchanged control in both modes is recipe 11: `shopRendered: false`, `bookCitation: true`,
`result: PASS`. `corepack pnpm lint` also exited 0 with the two pre-existing warnings in
`app/layout.tsx` and `scripts/export-packets.mjs`; neither file changed.

## Signed-out public check for Astro

The following reads recipe HTML only. It does not request Amazon or any affiliate destination:

```powershell
$control = Invoke-WebRequest -UseBasicParsing https://www.tasteofmedina.com/recipes/11
$control.StatusCode  # observed 200
$control.Content.Contains('Shop this recipe')  # observed False
$control.Content.Contains('tasteofmedina-20')  # observed True
$control.Content.Contains('Book links go to Amazon. As an Amazon Associate I earn from qualifying purchases.')  # True
```

Between **2026-12-07T01:02:24.0156417Z and 01:02:26.2520099Z** (December 6 PT), all ten public
recipe URLs returned HTTP 200. All had no shop module. Recipes 11, 15, 16, 25, 49, 56, 63, and 75
showed the independent tagged book citation and disclosure; recipes 12 and 13 correctly had no book
citation. These observations match source and the unconfigured build.

## Owner release and rollback reference

No merge or deploy is needed to correct a placement discrepancy: none was reproduced. If the owner
chooses to merge this test-only branch, GPT/Codex should use the repository's normal `main` → Vercel
production path (`package.json` runs `next build`; `vercel.json` contains routing/header settings,
unchanged here), then repeat the public check above. Rollback is the owner's normal reversion of the
merge and Vercel rollback to the previous successful production deployment. No Vercel project,
environment variable, DNS, secret, billing, external sending, or production data change is included.
The public response does not prove a Git deployment SHA, so post-deploy verification must compare
behavior rather than invent a revision claim.
