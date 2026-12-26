// Generated 1200x630 social card for each published blog post.
// See src/lib/og.ts for the design and for when a post uses this card as
// its og:image instead of its own hero image. Archived posts are excluded:
// they keep their original hero everywhere.
import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { getAuthor, type Post } from "../../lib/blog";
import { renderOgCard } from "../../lib/og";

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getCollection("blog", ({ data }) => data.status === "published");
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
};

export const GET: APIRoute = async ({ props }) => {
  const post = props.post as Post;
  const author = await getAuthor(post);
  const png = await renderOgCard(post, author.data.name, author.data.isOrganization);
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
