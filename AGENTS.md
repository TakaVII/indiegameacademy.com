# Rules for agents working in this repo

Read `README.md` first for structure, brand and copy rules. This file adds
the layout rules. They exist because desktop pages kept shipping with a
narrow column of content and a large empty area beside it (blog hero and
article pages, Dec 2026). The values below match `src/styles/global.css`;
if you change one, change the other in the same PR.

## Layout widths (the contract)

- Page container: `.wrap`, `--max` 1160px, 1280px at viewport >=1200px,
  1400px at >=1600px. Horizontal padding 40px at >=900px, 16px below.
  Content width at a 1440px viewport is therefore 1200px.
- Index and listing pages (blog index, games, programs): use the full
  container. Card grids are 3 columns at >=1000px, 4 at >=1100px where
  `.grid--4` applies. No listing page may leave a column of the grid empty.
- Article pages (blog posts): `.article-layout` is a two-column grid at
  >=1100px: text column `minmax(0, 800px)`, aside 320px, gap 48px,
  `justify-content: space-between`. The aside (`.article-aside`, sticky)
  holds the CTA card and the email capture. Below 1100px everything stacks
  in one column, aside after the article body.
- Article text (`.prose`), header, hero image, notices, FAQ and author box
  share the same 800px measure. Never set a different max-width on one of
  them; mismatched measures are how the empty-margin bug starts.
- Landing and program pages: heroes and section heads either span the
  container or use `.split` / `.section-head--split` (title left, copy or
  media right). A hero whose content occupies only the left half of the
  container on desktop is a bug, not a style choice.
- Blog index hero: `.blog-hero__grid`, two columns at >=1000px
  (1.2fr text / 0.8fr email capture, gap 48px, `align-items: start`).
  The capture card hugs its content; never stretch or center it to the
  text column height, that leaves a dead band under the form. The capture
  lives in the hero, once. Do not add a second copy lower on the page.

## Hard rules

1. On screens >=1280px, no text column narrower than 700px may sit alone
   in the container. Either widen it to the 800px article measure or put a
   real element beside it (aside, capture, media, stats). Empty space is
   not an element.
2. No hero may leave more than 40% of the container width empty on
   desktop. If the headline and lead only fill the left half, add the
   second column (capture, media, key facts) or widen the measure.
3. No inline `max-width` styles in page or component markup for layout.
   Widths live in `src/styles/global.css` as named classes, so the next
   person can find and change them in one place.
4. Every image declares `width` and `height` (or an aspect-ratio in CSS)
   so layout does not shift while it loads. Card images are 480x270.
5. One primary CTA per page section. Sidebars and heroes do not get a
   second competing button.
6. Equal-height cards are scoped to `.grid > .card`. Never put
   `height: 100%` on a bare `.card`: the blog author box sits inside the
   stretched article column, so it grew to the full article height and
   painted its background over Keep reading and the footer (30 Dec 2026).
   Cards outside a grid (author box, aside, hero capture) hug their
   content. `scripts/check-layout.mjs` enforces this.

## Verification before merging any layout change

The contract above is executable, not just text: run

```text
npm run check:layout
```

It validates the container widths, the article 800+320+48 columns, the
blog hero balance (align-items: start, card not stretched), no inline
`max-width` in blog markup, and width/height on blog images, against
`src/styles/global.css` and the blog source. Run it before merging any
layout change; a red check blocks the change until the CSS or this
contract is fixed in the same PR. If you change a contract value, update
`scripts/check-layout.mjs` and this file together.

CI note (25 Dec 2026): the agent integration cannot write
`.github/workflows/` (403), so the workflow still needs one manual add
by the repo owner. Create `.github/workflows/layout-check.yml` with:

```yaml
name: Layout check
on:
  pull_request:
  push:
    branches: ["main"]
permissions:
  contents: read
jobs:
  check-layout:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - run: npm run check:layout
```

Until that file exists, `npm run check:layout` before merge is the gate.

Check the built site (`npm run build`, then serve `dist/`) at these
viewport widths: 390, 768, 1280, 1440 and 1920. At each width confirm:

- No horizontal scroll, no overlapping text, tap targets at least 44px.
- At 1280 and above: content uses the container per the widths above,
  with no empty band wider than the aside column (320px) beside text.
- At 390: single column, hero and article read top to bottom, forms fit.
- Images keep their aspect ratio and do not stretch.

If you cannot render the page (no browser in your environment), say so in
the PR and verify the arithmetic instead: container width minus padding,
column widths and gaps, at 1280 and 1440. Do not claim a visual check you
did not do.

## Sitemap lastmod and llms.txt

Every sitemap URL carries a real lastmod: blog posts from `updatedAt`
frontmatter, other pages from `src/data/page-dates.json` (last commit that
touched the page source). After changing page content, run
`npm run update:page-dates` and commit the result. `llms.txt` is generated
at build time by `src/pages/llms.txt.ts` from `src/config.ts` and the blog
collection; do not re-add a hand-maintained `public/llms.txt`.

## Blog social cards (OG images)

Every published post gets a generated 1200x630 card at `/og/{slug}.png`
(Satori + resvg at build time, design and rules in `src/lib/og.ts`).
A post uses it as `og:image`/`twitter:image` unless it has an explicit
`ogImage` in frontmatter or a social-ready hero (at least 1200px wide,
aspect ratio 1.65 to 2.05). Real hero photos are never replaced on the
article page. Archived posts get no generated card. The old code-made
title cards under `/blog/*.png` stay as legacy routes so external
references keep working; do not point new content at them. The section
cards `/brand/og-*.png` are separate and unchanged. A matching Canva
master design (1200x630, editable TITLE/CATEGORY/SUBTITLE) exists for
flagship exceptions: export from Canva, save under `public/`, and set
`ogImage` in the post frontmatter.

## Content and copy

- Prices, dates, links and public numbers come from `src/config.ts`,
  never typed into a page or post.
- Blog posts keep their WordPress URLs (`/{slug}/`). No public URL
  changes without a redirect entry and a note in the PR.
- Copy is sober and plain: no em dashes, no unprovable claims, students
  are never "customers", live classes are never "self-paced". Only
  Willem Delventhal is named as a fixed teacher.
- Blog articles carry 2 to 4 in-article reference images so the text is
  never one giant unbroken block: roughly one per major section or every
  300 to 400 words. Reference images only, taken from the internet and
  relevant to the section they sit in (official product, store or
  documentation screenshots and key art first); no designed graphics, no
  AI images, no stock filler. Each one is a `<figure>` with descriptive
  alt text, real `width`/`height`, `loading="lazy"`, and a `<figcaption>`
  crediting and linking the source page. Verify the image URL loads from
  another origin before publishing; a hotlink-blocked image is a broken
  article. The hero/OG title card does not count as an in-article image.
- The RSS feed (`/rss.xml`) is plain XML with no XSLT presentation
  layer: Chrome dropped XSLT support and showed an error instead
  (removed 25 Dec 2026, PR #18). The blog hero links it with a subtle
  RSS button, not a text link.
