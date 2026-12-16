# Agent instructions

## Code Review Rules

### Secrets and deploy safety
- Flag any committed secret, token, API key or .env content as P0.
- Flag changes to deploy or routing config (wrangler files, .github/workflows, redirects, DNS or route settings) that the PR description does not explain.

### Search traffic
- Flag removed or altered canonical tags, meta robots, sitemap, robots.txt, redirects or JSON-LD structured data, unless the PR says that is its purpose.
- Flag internal links or call-to-action links that no longer resolve.

### Scope
- In PRs described as visual, UI or polish work, flag any change to calculation logic, data pipelines or formulas.
- Leave formatting and lint issues to CI.

## Master AEO Contract Addendum
- Follow the Oak & Main Master AEO Contract in `.agent/rules/aeo-contract.md` for every Answer Engine Optimization (AEO), Agent Experience (AX), WebMCP, and structured-data change on `https://www.tasteofmedina.com`.
- Preserve all existing security headers, narrow GA4 CSP (`tests/measurement-policy.mjs`), FTC affiliate disclosures (`lib/affiliates.ts`, `tests/answer-led-shop.mjs`, `tests/built-shop.mjs`), answer-led recipe assertions (`tests/answer_led.py`), mobile acceptance checks (`tests/w14-mobile.mjs`), and the Dec 31, 2026 visual layout freeze.
- Never fabricate `aggregateRating` stars, unverified `NutritionInformation` totals, or composite/corrupted USDA FoodData Central bindings (`scripts/fdc-audit.test.mjs`).
- Keep `public/llms.txt` (< 4,096 bytes, zero UTM parameters), static `public/**/*.md` mirrors, and `dist/_aeo_kv/kv_upload.json` byte-synchronized via `scripts/render-aeo-html.mjs`, `scripts/compile_md_mirrors.py`, `scripts/sync-aeo-public.mjs`, and `scripts/aeo_build_linter.py --mode master`.

