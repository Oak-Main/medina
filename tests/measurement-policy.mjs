import assert from "node:assert/strict"
import test from "node:test"
import config from "../next.config.mjs"

test("GA4 uses the existing tag, with narrowly scoped transport", async () => {
  const rules = await config.headers()
  const policy = rules.find(r => r.source === "/:path*").headers.find(h => h.key === "Content-Security-Policy").value
  const sources = name => policy.split(";").map(d => d.trim().split(" ")).find(xs => xs[0] === name).slice(1)
  assert.deepEqual(sources("script-src"), ["'self'", "'unsafe-inline'", "https://www.googletagmanager.com/gtag/js"])
  assert.deepEqual(sources("connect-src"), ["'self'", "https://www.google-analytics.com", "https://region1.google-analytics.com"])
  assert.deepEqual(sources("frame-ancestors"), ["'none'"])
  assert.deepEqual(sources("object-src"), ["'none'"])
  assert.deepEqual(sources("default-src"), ["'self'"])
  assert.doesNotMatch(policy, /unsafe-eval|doubleclick|https:\/\/\*/)
})
