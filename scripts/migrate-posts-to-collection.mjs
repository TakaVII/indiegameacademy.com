// One-time migration (Dec 2026): src/data/posts.json -> src/content/blog/*.md
// Kept in the repo so the transformation is reviewable. posts.json was removed
// in the same change, so this script no longer runs against current main.
// Editorial seed data (category, author, CTA, tags, description, hero alt)
// lives in scripts/blog-seed.json and was reviewed post by post.
import fs from "node:fs";
import TurndownService from "turndown";

const posts = JSON.parse(fs.readFileSync("src/data/posts.json", "utf8"));
const seed = JSON.parse(fs.readFileSync("scripts/blog-seed.json", "utf8"));
const dims = JSON.parse(fs.readFileSync("/tmp/dims.json", "utf8"));

const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
// Figures, images and iframes keep their HTML: captions and lazy-load
// attributes survive, and Astro renders inline HTML in Markdown as-is.
td.keep(["figure", "iframe"]);
td.addRule("img", {
  filter: "img",
  replacement: (_content, node) => {
    const src = node.getAttribute("src") || "";
    const alt = (node.getAttribute("alt") || "").replace(/"/g, "&quot;");
    return `\n\n<img src="${src}" alt="${alt}" loading="lazy" />\n\n`;
  },
});

const yaml = (v) => JSON.stringify(v);
const stripTags = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

for (const post of posts) {
  const s = seed[post.slug];
  if (!s) throw new Error(`Missing seed for ${post.slug}`);
  let html = post.html;
  // Drop the byline paragraph: the author now lives in frontmatter.
  html = html.replace(/^\s*<p>\s*(By:?|by)\s*(Ulises Rubino|Willem Delventhal|Jay Rooney|Mary-Ellen Fimbel)\.?\s*<\/p>/i, "");
  html = html.replace(/^\s*(By:?|by)\s*(Ulises Rubino|Willem Delventhal|Jay Rooney|Mary-Ellen Fimbel)\.?\s*/i, "");
  // The H1 is the title; a repeated opening heading in the body goes away.
  if (post.slug === "free-game-design-document-template-how-to-guide")
    html = html.replace(/^\s*<h2>How to GDD: Guide to Game Design Documents<\/h2>/i, "");
  if (post.slug === "how-to-make-a-smooth-movement-system-for-a-2d-platformer-in-godot")
    html = html.replace(/^\s*<h2>Mastering 2D Movement in Godot[^<]*<\/h2>/i, "");
  html = html.replace(/href="\/index\.html"/g, 'href="/"');
  // No H1 in the body, no heading jumps deeper than the template expects.
  html = html.replace(/<(\/?)h1(\s|>)/gi, "<$1h2$2").replace(/<(\/?)h6(\s|>)/gi, "<$1h4$2");

  const body = td.turndown(html).trim();
  const fm = [
    "---",
    `title: ${yaml(stripTags(post.title))}`,
    `description: ${yaml(s.description)}`,
    `author: ${s.author}`,
    `category: ${s.category}`,
    `tags: [${s.tags.map(yaml).join(", ")}]`,
    `level: ${s.level}`,
    `publishedAt: ${post.date.slice(0, 10)}`,
    `updatedAt: ${(post.modified || post.date).slice(0, 10)}`,
  ];
  if (post.image) {
    fm.push(`heroImage: ${yaml(post.image)}`, `heroAlt: ${yaml(s.heroAlt)}`);
    if (dims[post.slug]) fm.push(`heroWidth: ${dims[post.slug][0]}`, `heroHeight: ${dims[post.slug][1]}`);
  }
  if (s.featured) fm.push("featured: true");
  if (s.status) fm.push(`status: ${s.status}`);
  if (s.noindex) fm.push("noindex: true");
  fm.push(`cta: ${s.cta}`);
  if (s.rdsResource) fm.push("rdsResource:", `  label: ${yaml(s.rdsResource.label)}`, `  url: ${yaml(s.rdsResource.url)}`);
  fm.push("---", "");
  fs.writeFileSync(`src/content/blog/${post.slug}.md`, fm.join("\n") + body + "\n");
}
console.log(`Wrote ${posts.length} posts`);
