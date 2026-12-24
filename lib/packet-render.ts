/**
 * packet-render.ts — Recipe Finalz presentation-packet renderer (tasteofmedina
 * rollout). The packet's pre-built skeleton IS the markup-contract HTML; this
 * module applies deployment transforms and fails loud on drift. Hardened by
 * the fryup/hongkitchen review cycles: shot-slot-only figure cleanup (steps
 * are figure-wrapped content WITHOUT imgs and are never touched), title alts,
 * step-survival guard, spec-caption guard.
 *
 * Deterministic packet rebuild (Recipe Finalz workspace):
 *   node scripts/compose-presentation.mjs --all-final --write
 */
import { recipeStepName } from './recipe-step-name';

export interface Packet {
  meta: { slug: string };
  skeleton: string;
  jsonld: Record<string, unknown>;
  /** Optional per-packet Q&A — rendered visibly and as a FAQPage node. Copy
   * must be grounded in the packet's own text (never invented). */
  faqs?: { q: string; a: string }[];
  /** Optional cross-category internal links — fills the composer's empty
   * related-placeholder div. */
  related?: { title: string; url: string }[];
}

export const ORIGIN = 'https://www.tasteofmedina.com';
const PACKET_LAST_UPDATED = '2026-12-14';
const USDA_FSIS_TEMP_URL =
  'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart';

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const FRACTIONS: Record<string, number> = { '¼': 0.25, '½': 0.5, '¾': 0.75, '&frac14;': 0.25, '&frac12;': 0.5, '&frac34;': 0.75 };

/** Minutes in the one amount a visible Prep/Cook/Total segment opens with, or
 * undefined when it states anything else: nothing ("No cook"), a range
 * ("6–12 h", "6 h 5 min – 12 h"), or a total that leaves time out ("25 min
 * plus the 3–4 week cure"). */
function statedMinutes(segment: string | undefined, total = false): number | undefined {
  if (!segment) return undefined;
  const value = segment.replace(/&nbsp;/g, ' ').trim();
  const hour = /^(?:about\s+)?(\d+)\s?(¼|½|¾|&frac14;|&frac12;|&frac34;)?\s*(?:hours?|hrs?|h)\b(?:\s*(?:and\s+)?(\d+)\s*(?:minutes?|mins?|m)\b)?/i.exec(value);
  const minute = hour ? null : /^(?:about\s+)?(\d+)\s*(?:minutes?|mins?|m)\b/i.exec(value);
  const lead = hour ?? minute;
  if (!lead) return undefined;
  const rest = value.slice(lead[0].length);
  if (/^\s*(?:-|–|—)\s*\d/.test(rest) || /^\s+to\s+\d/.test(rest)) return undefined;
  if (total && /^\s*(?:,\s*)?\(?\s*plus\b/i.test(rest)) return undefined;
  return hour ? (Number(hour[1]) + (hour[2] ? FRACTIONS[hour[2]] : 0)) * 60 + Number(hour[3] ?? 0) : Number(minute?.[1] ?? 0);
}

function isoMinutes(value: unknown): number | undefined {
  if (typeof value !== 'string') return undefined;
  const match = value.match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/);
  return match ? Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0) : undefined;
}

export function packetJsonld(packet: Packet, heroSrc: string): Record<string, unknown> {
  const ld = { ...packet.jsonld };
  ld.image = [ORIGIN + heroSrc];
  ld.author = {
    '@type': 'Organization',
    '@id': `${ORIGIN}/#organization`,
    name: 'The Maghreb Culinary Codex',
  };
  ld.publisher = {
    '@type': 'Organization',
    '@id': `${ORIGIN}/#organization`,
    name: 'The Maghreb Culinary Codex',
  };
  ld.dateModified = PACKET_LAST_UPDATED;
  // Nothing visible to match — never ship crowd ratings or unverified recipe nutrition.
  delete ld.aggregateRating;
  delete ld.nutrition;
  // Google: "Don't use a tag that's actually a recipeCategory or
  // recipeCuisine." The composer builds keywords from exactly those two
  // fields. A term that repeats one of them is dropped, and when nothing else
  // is held the property is left out.
  const fields = [ld.recipeCategory, ld.recipeCuisine].map((field) => String(field ?? '').trim().toLowerCase());
  if (typeof ld.keywords === 'string') {
    const terms = ld.keywords
      .split(',')
      .map((term) => term.trim())
      .filter((term) => term && !fields.includes(term.toLowerCase()));
    if (terms.length > 0) ld.keywords = terms.join(', ');
    else delete ld.keywords;
  }
  // Preserve descriptive headings; derive numbered/missing ones from the
  // original instruction, without changing any other step field.
  if (Array.isArray(ld.recipeInstructions)) {
    ld.recipeInstructions = ld.recipeInstructions.map((step, index) => {
      if (!step || typeof step !== 'object') return step;
      const instruction = { ...(step as Record<string, unknown>) };
      instruction.name = recipeStepName({
        phaseTitle: instruction.name,
        instruction: instruction.text as string,
        stepNumber: index + 1,
      });
      return instruction;
    });
  }
  // A time must say what the recipe card says. An amount the visible card does
  // not state as one figure (a range, a total that leaves time out) is not held
  // as data, so it is left out rather than shipped disagreeing with the page.
  const card = packet.skeleton.match(/<p class="rpc-times">([\s\S]*?)<\/p>/)?.[1] ?? '';
  const shown: Record<string, string | undefined> = {};
  for (const part of card.split('·')) {
    const segment = part.match(/^\s*(Prep|Cook|Total)\s*:\s*(.*?)\s*$/i);
    if (segment) shown[segment[1].toLowerCase()] = segment[2].replace(/<[^>]+>/g, ' ');
  }
  for (const [property, label] of [['prepTime', 'prep'], ['cookTime', 'cook'], ['totalTime', 'total']] as const) {
    if (isoMinutes(ld[property]) !== statedMinutes(shown[label], label === 'total')) delete ld[property];
  }
  // Google: cookTime is always used together with prepTime.
  if (!('prepTime' in ld)) delete ld.cookTime;
  return ld;
}

/** Split the card's own "Prep: … · Cook: … · Total: … · Makes …" line into the
 * quick-facts row. Values are the card's, already escaped in the skeleton. */
function quickFacts(card: string): { label: string; value: string }[] {
  return card.split(' · ').flatMap((part) => {
    const timed = /^(Prep|Cook|Total):\s*(.+)$/.exec(part.trim());
    if (timed) return [{ label: timed[1], value: timed[2] }];
    // The last part is the yield, except where a packet uses it for a remark.
    return /^(?:Makes|Serves|\d)/.test(part.trim()) ? [{ label: 'Yield', value: part.trim() }] : [];
  });
}

/** Lead with the answer: summary and facts above the photo, related links last.
 * Moves the packet's own blocks and fails loud when one is missing. */
function leadWithAnswer(body: string, slug: string): string {
  const take = (name: string, pattern: RegExp): string => {
    const block = body.match(pattern)?.[0];
    if (!block) throw new Error(`packet drift: ${slug} has no ${name} block to place`);
    body = body.replace(block, () => '');
    return block;
  };
  const header = body.match(/<header data-block="header">(<h1>[\s\S]*?<\/h1>)<p class="rpc-meta">([\s\S]*?) · (Last updated: [\s\S]*?)<\/p><\/header>/);
  const card = body.match(/<p class="rpc-times">([\s\S]*?)<\/p>/)?.[1];
  if (!header || !card) throw new Error(`packet drift: ${slug} header or card times changed shape`);
  const [whole, h1, context, updated] = header;
  const intro = take('intro', /<div data-block="intro">[\s\S]*?<\/div>/);
  const jump = take('jump-bar', /<nav data-block="jump-bar"[\s\S]*?<\/nav>/);
  const hero = take('hero', /<figure data-block="hero">[\s\S]*?<\/figure>/);
  const related = take('related', /<div data-block="related"[\s\S]*?<\/div>/);
  const facts = quickFacts(card);
  // The yield moves from the line above the title into the facts row.
  const yields = facts.find((fact) => fact.label === 'Yield')?.value;
  const kicker = yields && context.endsWith(` · ${yields}`) ? context.slice(0, -` · ${yields}`.length) : context;
  const row = facts
    .map(({ label, value }) => `<li><span class="rpc-fact-label">${label}</span> <span class="rpc-fact-value">${value}</span></li>`)
    .join('');
  const lead =
    `<header data-block="header"><p class="rpc-kicker">${kicker}</p>${h1}${intro}<p class="rpc-meta">${updated}</p></header>` +
    `<ul class="rpc-facts" data-block="quick-facts">${row}</ul>${jump}${hero}`;
  return body.replace(whole, () => lead).replace('</article>', () => `${related}</article>`);
}

export function renderPacketArticle(packet: Packet, heroSrc: string): string {
  const title = String(packet.jsonld.name ?? packet.meta.slug);
  let body = packet.skeleton;
  if (packet.meta.slug === 'bocadillo-de-calamares') {
    body = body.replace(
      '<h1>Bocadillo de Calamares</h1>',
      '<h1>Bocadillo de Calamares (Fried Squid Sandwich)</h1>',
    );
    body = body.replace(
      '<div data-block="intro">',
      '<div data-block="intro"><p>A bocadillo de calamares is a Madrid-style fried squid sandwich. This recipe makes four: coat the squid rings lightly in flour, fry them, and tuck them into crusty baguette with mayonnaise and lemon.</p>',
    );
    // The packet's own intro text follows as a second paragraph.
    body = body.replace(/(<div data-block="intro"><p>[^<]*<\/p>)([^<]+)(<\/div>)/, '$1<p>$2</p>$3');
    body = body
      .replace('<section><h3>Ingredients</h3></section>', '')
      .replace(
        '<h3>Ingredients</h3><div data-lock="ingredient-group"><h4>Ingredients</h4>',
        '<h3>Ingredients</h3><div data-lock="ingredient-group">',
      )
      .replace(
        /(<div data-block="before-you-cook">)([^<]+)(<\/div>)/,
        (excerpt, start: string, copy: string, end: string) => {
          const notes = copy.trim().split(/\r?\n/);
          const note = /^- \*\*([^*<>]+)\*\* (.+)$/;
          if (!notes.every(line => note.test(line))) return excerpt;
          const items = notes.map(line => line.replace(note, '<li><strong>$1</strong> $2</li>'));
          return `${start}<ul>${items.join('')}</ul>${end}`;
        },
      )
      .replace(/(<li>)\*\*([^*<>]+)\*\*/g, '$1<strong>$2</strong>');
  }
  // Packet step labels arrive as Markdown inside an otherwise complete HTML caption.
  body = body.replace(
    /(<figcaption><strong>Step \d+\.<\/strong>\s*)\*\*([^*<>]+)\*\*/g,
    '$1<strong>$2</strong>',
  );
  const heroCap =
    body.match(/<figure data-block="hero">[\s\S]*?<figcaption>([\s\S]*?)<\/figcaption>/)?.[1] ?? '';
  const heroImg = `<img src="${heroSrc}" style="aspect-ratio:4/3;object-fit:cover" alt="${escapeHtml(title)}" fetchpriority="high" decoding="async">`;
  body = body.replace(
    /<figure data-block="hero">[\s\S]*?<\/figure>/,
    `<figure data-block="hero">${heroImg}${heroCap ? `<figcaption>${heroCap}</figcaption>` : ''}</figure>`,
  );
  body = body.replace(
    /<figure data-shot="CARD"><img[^>]*><\/figure>/,
    `<figure data-shot="CARD"><img src="${heroSrc}" style="aspect-ratio:1/1" alt="${escapeHtml(title)}" fetchpriority="high" decoding="async"></figure>`,
  );
  body = body.replace(/<img src="\/assets\/recipes\/"[^>]*>/g, '');
  // Shot-slot figures left without an image are removed whole (their captions
  // are composer spec). Content figures (steps) never carry imgs by design.
  body = body.replace(/<figure data-shot="[^"]*"[^>]*>(?:(?!<img[\s\S])[\s\S])*?<\/figure>/g, '');
  body = body.replace(/<figure data-block="pre-card-glamour"[^>]*>(?:(?!<img[\s\S])[\s\S])*?<\/figure>/g, '');
  if (body.includes('src="/assets/recipes/"'))
    throw new Error(`packet drift: ${packet.meta.slug} placeholder survived full-tag strip`);
  if (/<figcaption>[^<]*must match the card/i.test(body))
    throw new Error(`packet drift: ${packet.meta.slug} composer spec caption leaked`);
  if (!/<figure data-block="step"/.test(body))
    throw new Error(`packet drift: ${packet.meta.slug} step figures missing after cleanup`);
  const heroHits = body.split(heroSrc).length - 1;
  if (heroHits !== 2)
    throw new Error(`packet drift: ${packet.meta.slug} expected hero+card twice, got ${heroHits}`);

  // CITABLE DOM upgrades for packet skeletons: permanent article id, header
  // freshness stamp, paragraph-wrapped intro, semantic recipe-card region,
  // table caption, and food-safety provenance section.
  body = body.replace(
    '<article class="rpc-container" data-rpc="content">',
    `<article class="rpc-container" data-rpc="content" id="recipe-${escapeHtml(packet.meta.slug)}">`,
  );
  body = body.replace(
    /(<header data-block="header">[\s\S]*?<p class="rpc-meta">[\s\S]*?)(<\/p>[\s\S]*?<\/header>)/,
    `$1 · Last updated: <time datetime="${PACKET_LAST_UPDATED}">${PACKET_LAST_UPDATED}</time>$2`,
  );
  body = body.replace(
    /<div data-block="intro">(?!\s*<p\b)([\s\S]*?)<\/div>/,
    '<div data-block="intro"><p>$1</p></div>',
  );
  body = body.replace(
    /<section>([\s\S]*?)<\/section>/g,
    '<div class="rpc-ingredient-note-group">$1</div>',
  );
  body = body.replace(
    /<section class="rpc-card"([^>]*)>([\s\S]*?)<\/section>/,
    '<div class="rpc-card" role="region" aria-label="Recipe card"$1>$2</div>',
  );
  body = body.replace(
    /(<div data-block="troubleshooting"[^>]*>[\s\S]*?<table>)(?!\s*<caption>)/,
    `$1<caption>Troubleshooting guide for ${escapeHtml(title)}</caption>`,
  );

  // FAQ section (per-packet, grounded copy) — visible Q&A mirroring the
  // FAQPage node emitted below.
  if (packet.faqs?.length) {
    const items = packet.faqs
      .map((f) => `<div class="rpc-faq-item"><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`)
      .join('');
    body = body.replace(
      '</article>',
      `<div data-block="faq" id="rpc-faq"><h2>Frequently asked questions</h2>${items}</div></article>`,
    );
  }
  // Related strip — fills the composer's empty placeholder with
  // cross-category links to the archive's striking-distance pages.
  if (packet.related?.length) {
    const links = packet.related
      .map((r) => `<li><a href="${escapeHtml(r.url)}">${escapeHtml(r.title)}</a></li>`)
      .join('');
    body = body.replace(
      /<div data-block="related" data-rpc="related-placeholder">[\s\S]*?<\/div>/,
      `<div data-block="related"><h2>From the archive</h2><ul class="rpc-related-list">${links}</ul></div>`,
    );
  }
  body = body.replace(
    '</article>',
    `<section id="food-safety-and-provenance"><h2>Food safety &amp; editorial provenance</h2><p>This recipe record is published by The Maghreb Culinary Codex (www.tasteofmedina.com), operated by Oak and Main Developers LLC, with zero fabricated star ratings. Verify packaged spice-blend, nut, sesame, and dairy allergen labels and confirm <a href="${USDA_FSIS_TEMP_URL}">USDA FSIS safe minimum internal temperatures</a> (165°F / 74°C poultry and reheating, 160°F / 71°C ground meat, 145°F / 63°C whole cuts and finfish, &lt;=40°F / 4°C cold holding) with an instant-read thermometer.</p></section></article>`,
  );
  body = leadWithAnswer(body, packet.meta.slug);
  const ld = `<script type="application/ld+json">${JSON.stringify(
    packetJsonld(packet, heroSrc),
  ).replace(/</g, '\\u003c')}</script>`;
  const faqLd = packet.faqs?.length
    ? `<script type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: packet.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      }).replace(/</g, '\\u003c')}</script>`
    : '';
  return body + ld + faqLd;
}
