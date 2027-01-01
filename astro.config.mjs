import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import fs from "node:fs";

// GitHub Pages has no server redirects. Astro writes a small page at each old URL with a
// 0-second meta refresh and a canonical tag, which search engines treat as a redirect.
// Old URLs come from the WordPress sitemap (read 2026-11-13). Blog post URLs did not change.
const games = JSON.parse(fs.readFileSync(new URL("./src/data/games.json", import.meta.url), "utf8"));
// Real lastmod for non-blog pages, from the last commit that touched each
// page's source. Regenerate with: npm run update:page-dates
const pageDates = JSON.parse(fs.readFileSync(new URL("./src/data/page-dates.json", import.meta.url), "utf8"));
const professors = JSON.parse(fs.readFileSync(new URL("./src/data/professors.json", import.meta.url), "utf8"));
// Blog lastmod comes from each post's frontmatter (updatedAt), read directly
// so the content collection stays the single source of truth.
const blogDir = new URL("./src/content/blog/", import.meta.url);
const posts = fs.readdirSync(blogDir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => {
    const fm = fs.readFileSync(new URL(f, blogDir), "utf8").split("---")[1] ?? "";
    const updated = fm.match(/^updatedAt:\s*(\S+)/m)?.[1];
    const archived = /^status:\s*archived/m.test(fm) || /^noindex:\s*true/m.test(fm);
    return { slug: f.replace(/\.md$/, ""), modified: updated, archived };
  });
const archivedSlugs = new Set(posts.filter((p) => p.archived).map((p) => p.slug));
// Spanish blog posts: /es/{slug}/, lastmod from updatedAt like English posts.
const blogEsDir = new URL("./src/content/blog-es/", import.meta.url);
const postsEs = fs.existsSync(blogEsDir)
  ? fs.readdirSync(blogEsDir).filter((f) => f.endsWith(".md")).map((f) => {
      const fm = fs.readFileSync(new URL(f, blogEsDir), "utf8").split("---")[1] ?? "";
      return { slug: f.replace(/\.md$/, ""), modified: fm.match(/^updatedAt:\s*(\S+)/m)?.[1] };
    })
  : [];

const redirects = {
  // Programs
  "/class-schedule-level-3": "/programs/level-3/",
  "/iga-level-3-publish": "/programs/level-3/",
  "/level-1-class-schedule": "/programs/level-1/",
  "/iga-level-1-embark": "/programs/level-1/",
  "/level-2-class-schedule": "/programs/level-2/",
  "/iga-level-2-explore": "/programs/level-2/",
  "/class-schedule": "/programs/",
  "/pricing": "/programs/",
  "/education-pathway": "/programs/",
  "/live-masterclass-series": "/programs/",
  "/programs/masterclasses": "/programs/",
  "/about/professors": "/about/",
  // Foundry
  "/foundry-cohort-0": "/foundry/",
  "/foundryquest": "/foundry/",
  // About
  "/our-professors": "/about/",
  "/values": "/about/#values",
  "/press-kit": "/press/",
  "/press-release-guide": "/press/",
  // Games and students
  "/play-our-graduates-games": "/games/",
  "/all-students": "/games/",
  "/all-groups": "/games/",
  // Events and learning
  "/coming-events": "/events/",
  "/podcast": "/learn/",
  // Old store and account pages (no checkout or login on the static site)
  "/shop": "/programs/",
  "/shop-page": "/programs/",
  "/cart": "/programs/",
  "/checkout": "/programs/",
  "/subscription-plan": "/programs/",
  "/full-access": "/programs/",
  "/wishlist-member": "/",
  "/login": "/",
  "/login-2": "/",
  "/logout": "/",
  "/register": "/",
  "/registration-page-for-free-users": "/free-class/",
  "/account": "/",
  "/password-reset": "/",
  "/users": "/",
  "/student-account-page": "/",
  "/team-management": "/",
  "/team-management-2": "/",
};
// Old WordPress archive, tag, student, event and shop URLs (read from the live WP sitemaps 2026-12-11).
// Template and test pages (/elementor-hf/, /cohart-category/, /delete-me-testing-shortcodes/) are left to 404 on purpose.
const legacy = JSON.parse(fs.readFileSync(new URL("./src/data/legacy-redirects.json", import.meta.url), "utf8"));
Object.assign(redirects, legacy);
for (const g of games) redirects[`/game/${g.oldSlug}`] = `/games/${g.slug}/`;
for (const p of professors) redirects[`/professors/${p.slug}`] = "/about/";

export default defineConfig({
  site: "https://indiegameacademy.com",
  base: "/",
  output: "static",
  trailingSlash: "ignore",
  redirects,
  integrations: [
    sitemap({
      filter: (page) =>
        !/\/404\/?$/.test(page) &&
        !/\/(thanks|gracias)\/?$/.test(page) &&
        !Object.keys(redirects).some((r) => page.replace(/\/$/, "").endsWith(r)) &&
        ![...archivedSlugs].some((slug) => page === `https://indiegameacademy.com/${slug}/`),
      // Real lastmod everywhere: blog posts from updatedAt in frontmatter,
      // every other page from src/data/page-dates.json (git history).
      serialize: (item) => {
        const post = posts.find((p) => item.url === `https://indiegameacademy.com/${p.slug}/`)
          ?? postsEs.find((p) => item.url === `https://indiegameacademy.com/es/${p.slug}/`);
        const path = new URL(item.url).pathname;
        const modified = post?.modified ?? pageDates[path];
        if (modified) item.lastmod = new Date(modified).toISOString();
        return item;
      },
    }),
  ],
  server: { host: "0.0.0.0", port: 3001 },
});
