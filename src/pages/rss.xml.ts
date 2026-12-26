import type { APIRoute } from "astro";
import { getAuthor, getPublishedPosts } from "../lib/blog";
import { CATEGORIES } from "../lib/blog";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const GET: APIRoute = async () => {
  const posts = (await getPublishedPosts()).slice(0, 50);
  const items = await Promise.all(
    posts.map(async (post) => {
      const author = await getAuthor(post);
      const url = `https://indiegameacademy.com/${post.id}/`;
      return `    <item>
      <title>${esc(post.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${esc(post.data.description)}</description>
      <pubDate>${post.data.publishedAt.toUTCString()}</pubDate>
      <category>${esc(CATEGORIES[post.data.category])}</category>
      <dc:creator>${esc(author.data.name)}</dc:creator>
    </item>`;
    }),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/rss.xsl"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Indie Game Academy blog</title>
    <link>https://indiegameacademy.com/blog/</link>
    <description>Game design guides and indie dev stories from Indie Game Academy teachers and students.</description>
    <language>en</language>
${items.join("\n")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
