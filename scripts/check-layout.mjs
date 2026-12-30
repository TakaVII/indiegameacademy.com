#!/usr/bin/env node
// Enforces the layout contract in AGENTS.md against the source CSS and
// blog markup. Run with `npm run check:layout`. CI runs it on every PR
// (.github/workflows/layout-check.yml). Exit 1 with one line per violation.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const css = readFileSync(join(root, "src/styles/global.css"), "utf8");
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); };

// --- Container contract: --max 1160 / 1280 (>=1200) / 1400 (>=1600) ---
check(/--max:\s*1160px/.test(css), "--max base must be 1160px");
check(/@media \(min-width: 1200px\)[^}]*--max:\s*1280px/s.test(css),
  "--max must be 1280px at viewport >=1200px");
check(/@media \(min-width: 1600px\)[^}]*--max:\s*1400px/s.test(css),
  "--max must be 1400px at viewport >=1600px");

// --- Article layout: 800px text + 320px aside + 48px gap at >=1100px ---
const article = css.match(/\.article-layout\s*\{([^}]*grid-template-columns[^}]*)\}/);
check(Boolean(article), ".article-layout two-column rule at >=1100px is missing");
if (article) {
  check(/minmax\(0,\s*800px\)\s+320px/.test(article[1]),
    "article columns must be minmax(0, 800px) + 320px aside");
  check(/gap:\s*48px/.test(article[1]), "article gap must be 48px");
}
check(/\.article-main \.prose\s*\{[^}]*max-width:\s*800px/.test(css),
  "article prose measure must be 800px (never below 700px alone on desktop)");
// Arithmetic at 1440px viewport: container 1280 - 80 padding = 1200 usable.
check(800 + 48 + 320 <= 1200, "article columns overflow the 1440px container");

// --- Blog hero: two columns, card hugs content (no stretch/center) ---
const hero = css.match(/\.blog-hero__grid\s*\{([^}]*grid-template-columns[^}]*)\}/);
check(Boolean(hero), ".blog-hero__grid two-column rule at >=1000px is missing");
if (hero) {
  check(/grid-template-columns:\s*1\.2fr\s+0\.8fr/.test(hero[1]),
    "blog hero columns must be 1.2fr / 0.8fr");
  check(/align-items:\s*start/.test(hero[1]),
    "blog hero must use align-items: start so the capture card hugs its " +
    "content; stretch/center leaves a dead band under the form");
  check(!/align-items:\s*(stretch|center)/.test(hero[1]),
    "blog hero align-items stretch/center is the empty-card bug");
}
check(!/\.blog-hero \.card\s*\{[^}]*height:\s*100%/.test(css),
  "blog hero card must not be height: 100%");

// --- Cards: equal height only as grid items ---
// A bare .card { height: 100% } stretched the blog author box to the full
// article column height, painting its background over Keep reading and the
// footer (30 Dec 2026). Height belongs on .grid > .card only.
check(!/^\s*\.card\s*\{[^}]*height:\s*100%/m.test(css),
  "bare .card must not be height: 100%; scope equal height to .grid > .card");
check(/\.grid > \.card\s*\{[^}]*height:\s*100%/.test(css),
  "equal-height cards must be scoped as .grid > .card { height: 100% }");

// --- No inline max-width layout styles in blog markup ---
function* astroFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* astroFiles(p);
    else if (name.endsWith(".astro")) yield p;
  }
}
const blogMarkup = [
  ...astroFiles(join(root, "src/pages/blog")),
  ...astroFiles(join(root, "src/components/blog")),
  join(root, "src/pages/[slug].astro"),
];
for (const file of blogMarkup) {
  const src = readFileSync(file, "utf8");
  check(!/style="[^"]*max-width/.test(src),
    `inline max-width style in ${file.slice(root.length)}; widths live in global.css`);
  // Every <img> declares width and height so layout does not shift.
  for (const img of src.matchAll(/<img\b[^>]*>/g)) {
    check(/\bwidth=/.test(img[0]) && /\bheight=/.test(img[0]),
      `<img> without width/height in ${file.slice(root.length)}: ${img[0].slice(0, 80)}`);
  }
}

if (failures.length) {
  console.error(`check:layout FAILED (${failures.length} violation(s)):`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("See the layout contract in AGENTS.md.");
  process.exit(1);
}
console.log("check:layout OK - container, article 800+320+48, blog hero balanced, no inline max-width, images dimensioned.");
