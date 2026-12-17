# indiegameacademy.com

The Indie Game Academy website: a static [Astro](https://astro.build) site, deployed to GitHub Pages by GitHub Actions, served at `indiegameacademy.com` (domain at Namecheap).

Related sites: [Ready Dev Start](https://readydevstart.indiegameacademy.com) (wiki, repo `TakaVII/readydevstart.github.io`).

## Run it
```bash
npm install
npm run dev      # http://localhost:3001
npm run build    # output in dist/
```
Node 22+.

## Where things live
| What | Where |
|---|---|
| Dates, prices, links, public numbers, nav | `src/config.ts` (change these first) |
| Upcoming-program switch (keep `false` until announced) | `upcoming.public` in `src/config.ts` |
| Pages | `src/pages/` (`programs/`, `games/`, `about/`, `blog/`, `[slug].astro` = blog posts) |
| Blog posts, student games, professors | `src/data/*.json` (migrated from WordPress by `scripts/migrate-wp.mjs`) |
| Foundry games, testimonials | `src/data/foundry.ts`, `src/data/testimonials.ts` |
| Styles and brand tokens | `src/styles/global.css` (mirrors the IGA design system tokens) |
| Logos, banner pattern, OG image | `public/brand/` |
| Old WordPress images (same paths as before) | `public/wp-content/uploads/` |
| Redirects from old URLs | `astro.config.mjs` |

## Brand rules (short)
- Fonts: Russo One (headlines, buttons), Poppins (body). Never Oldrichium.
- Colors: Night Navy background, gold headlines and primary buttons with navy text, Academy Purple bands with the house-banner pattern. Never white text on gold, raspberry or light blue.
- Copy: never "get hired", "job guarantee", "self-paced", "customers", or unprovable "leading/elite/premier". Only use numbers listed in `stats` in `src/config.ts`.

## URLs and redirects
- Blog posts keep their WordPress URLs (`/{slug}/`), and images keep `/wp-content/uploads/...`, so search rankings carry over.
- Programs moved to `/programs/level-1/`, `/programs/level-2/`, `/programs/level-3/`. Every old URL in the WordPress sitemap has a redirect page (meta refresh + canonical) defined in `astro.config.mjs`.

## Analytics
Google Tag Manager loads container `GTM-5HWHDT7` from `site.gtm` in `src/config.ts`; a repository variable `PUBLIC_GTM_ID` overrides it. Outbound CTA clicks push `iga_cta_click` (with `cta_type`: apply_or_register, level2_deposit, book_chat, discord_join, email_signup, level1_ticket, internal) to the dataLayer; set up a GA4 event tag on it in GTM.

**Promo bar:** `promo` in `src/config.ts` (text, link, `endsOn`). Anything marked `data-until="YYYY-MM-DD"` hides itself after that day (EST) even without a rebuild; `data-after` shows content only after that day.

**Level 2 (Jan 2027 cohort):** dates, prices (base $599, holiday $449 until Dec 31, $99 deposit, $299 scholarship) and links in `level2` / `links.level2Deposit` / `links.level2Register` in `src/config.ts`. Registration and deposit links are `links.level2Register` / `links.level2Deposit`.

**Old WordPress URLs:** `src/data/legacy-redirects.json` (187 entries from the WP sitemap) is merged into the redirects in `astro.config.mjs`.

## Deploy: GitHub Pages
1. Repo **Settings > Pages > Build and deployment > Source: GitHub Actions**.
2. Push to `main`. The workflow `.github/workflows/deploy.yml` builds and deploys.
3. **Settings > Pages > Custom domain:** `indiegameacademy.com` (the `public/CNAME` file sets it too). Tick **Enforce HTTPS** once the certificate is issued.

## DNS
DNS is managed at the registrar/hosting provider (details in the team's internal notes, not here). When pointing the apex and `www` at GitHub Pages, keep every mail and verification record (MX, SPF, DKIM, DMARC) untouched, and verify the domain for the GitHub account (Settings > Pages > Add a verified domain) to stop domain takeovers.

## After go-live checklist
- Search Console: submit `https://indiegameacademy.com/sitemap-index.xml`; watch Coverage and 404s daily for two weeks.
- Spot-check the top pages (the GDD template post, home, Level 3).
- Check that GA4 / GTM receives traffic.
