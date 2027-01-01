// Regenerates src/data/page-dates.json: real lastmod dates for the sitemap
// for every non-blog URL. Each date is the last git commit that touched the
// page's source files (content modification, not build date). Blog posts
// carry updatedAt in frontmatter and are handled in astro.config.mjs;
// the blog index and author pages also fold in their posts' updatedAt.
//
// Run after changing page content:  npm run update:page-dates
// (Needs full git history; a shallow clone would date everything to HEAD.)
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const gitDate = (files) => {
  const out = execFileSync(
    "git",
    ["log", "-1", "--format=%cI", "--", ...files],
    { encoding: "utf8" },
  ).trim();
  if (!out) throw new Error(`No git history for ${files.join(", ")}`);
  return out;
};
const maxDate = (...dates) =>
  dates.filter(Boolean).sort().at(-1);

// Blog frontmatter: slug -> { updatedAt, author, archived }
const blogDir = new URL("../src/content/blog/", import.meta.url);
const posts = fs
  .readdirSync(blogDir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => {
    const fm =
      fs.readFileSync(new URL(f, blogDir), "utf8").split("---")[1] ?? "";
    return {
      slug: f.replace(/\.md$/, ""),
      updatedAt: fm.match(/^updatedAt:\s*(\S+)/m)?.[1],
      author: fm.match(/^author:\s*(\S+)/m)?.[1],
      archived:
        /^status:\s*(archived|draft)/m.test(fm) || /^noindex:\s*true/m.test(fm),
    };
  })
  .filter((p) => !p.archived);
const newestPost = maxDate(...posts.map((p) => p.updatedAt));

const games = JSON.parse(
  fs.readFileSync(new URL("../src/data/games.json", import.meta.url), "utf8"),
);
const authors = fs
  .readdirSync(new URL("../src/content/authors/", import.meta.url))
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.replace(/\.json$/, ""))
  .filter((slug) => posts.some((p) => p.author === slug))
  .filter(
    (slug) =>
      !JSON.parse(
        fs.readFileSync(
          new URL(`../src/content/authors/${slug}.json`, import.meta.url),
          "utf8",
        ),
      ).isOrganization,
  );

const pages = {
  "/": ["src/pages/index.astro", "src/config.ts"],
  "/about/": ["src/pages/about/index.astro"],
  "/blog/": ["src/pages/blog/index.astro"],
  "/es/partners/": [
    "src/pages/es/partners/index.astro",
    "src/components/PartnersPage.astro",
  ],
  "/events/": ["src/pages/events.astro"],
  "/faq/": ["src/pages/faq.astro"],
  "/foundry/": ["src/pages/foundry.astro", "src/data/foundry.ts"],
  "/free-class/": ["src/pages/free-class.astro"],
  "/games/": ["src/pages/games/index.astro", "src/data/games.json"],
  "/learn/": ["src/pages/learn.astro"],
  "/partners/": [
    "src/pages/partners/index.astro",
    "src/components/PartnersPage.astro",
  ],
  "/press/": ["src/pages/press.astro"],
  "/programs/": ["src/pages/programs/index.astro", "src/config.ts"],
  "/programs/level-1/": ["src/pages/programs/level-1.astro", "src/config.ts"],
  "/programs/level-2/": ["src/pages/programs/level-2.astro", "src/config.ts"],
  "/programs/level-3/": ["src/pages/programs/level-3.astro", "src/config.ts"],
};
for (const g of games) {
  pages[`/games/${g.slug}/`] = [
    "src/pages/games/[slug].astro",
    "src/data/games.json",
  ];
}

const dates = {};
for (const [path, files] of Object.entries(pages)) {
  dates[path] = gitDate(files);
}
dates["/blog/"] = maxDate(dates["/blog/"], newestPost);
for (const slug of authors) {
  const own = posts.filter((p) => p.author === slug);
  dates[`/authors/${slug}/`] = maxDate(
    gitDate([
      "src/pages/authors/[slug].astro",
      `src/content/authors/${slug}.json`,
    ]),
    ...own.map((p) => p.updatedAt),
  );
}

const sorted = Object.fromEntries(
  Object.entries(dates).sort(([a], [b]) => a.localeCompare(b)),
);
fs.writeFileSync(
  new URL("../src/data/page-dates.json", import.meta.url),
  JSON.stringify(sorted, null, 2) + "\n",
);
console.log(`page-dates.json: ${Object.keys(sorted).length} URLs`);
