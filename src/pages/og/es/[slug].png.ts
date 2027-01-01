// Generated 1200x630 social card for each published Spanish blog post,
// Spanish title and category. See src/lib/og.ts.
import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { getAuthor, type PostEs } from "../../../lib/blog";
import { renderOgCard } from "../../../lib/og";

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getCollection("blogEs", ({ data }) => data.status === "published");
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
};

export const GET: APIRoute = async ({ props }) => {
  const post = props.post as PostEs;
  const author = await getAuthor(post);
  const png = await renderOgCard(post, author.data.name, author.data.isOrganization, "es");
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
