import { getCollection, getEntry, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;
export type PostEs = CollectionEntry<"blogEs">;
export type AnyPost = Post | PostEs;
export type Author = CollectionEntry<"authors">;

export const CATEGORIES: Record<Post["data"]["category"], string> = {
  "game-design": "Game design",
  production: "Production",
  career: "Career",
  marketing: "Marketing",
  community: "Community",
  industry: "Industry",
};

export const LEVEL_LABELS: Record<string, string> = {
  beginner: "Beginner friendly",
  intermediate: "",
  advanced: "For working devs",
  all: "",
};

export const postUrl = (post: Post) => `/${post.id}/`;
export const postUrlEs = (post: PostEs) => `/es/${post.id}/`;

export const CATEGORIES_ES: Record<Post["data"]["category"], string> = {
  "game-design": "Diseño de videojuegos",
  production: "Producción",
  career: "Carrera",
  marketing: "Marketing",
  community: "Comunidad",
  industry: "Industria",
};
export const LEVEL_LABELS_ES: Record<string, string> = {
  beginner: "Para principiantes",
  intermediate: "",
  advanced: "Para desarrolladores en activo",
  all: "",
};
export async function getPublishedPostsEs(): Promise<PostEs[]> {
  const posts = await getCollection("blogEs", ({ data }) => data.status === "published" && !data.noindex);
  return posts.sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
}
export const fmtDateEs = (d: Date) =>
  d.toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
export const fmtDateShortEs = (d: Date) =>
  d.toLocaleDateString("es-ES", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection("blog", ({ data }) => data.status === "published" && !data.noindex);
  return posts.sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
}

export async function getAuthor(post: AnyPost): Promise<Author> {
  const author = await getEntry(post.data.author);
  if (!author) throw new Error(`Unknown author for ${post.id}`);
  return author;
}

export function readingMinutes(post: AnyPost): number {
  const words = (post.body ?? "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function wordCount(post: AnyPost): number {
  return (post.body ?? "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
export const fmtDateShort = (d: Date) =>
  d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

/** Related posts: explicit frontmatter first, then shared tags, then category. */
export function relatedPosts(post: Post, all: Post[], count = 3): Post[] {
  const pool = all.filter((p) => p.id !== post.id && p.data.status === "published" && !p.data.noindex);
  const picked: Post[] = [];
  for (const slug of post.data.related) {
    const found = pool.find((p) => p.id === slug);
    if (found && !picked.includes(found)) picked.push(found);
  }
  const scored = pool
    .filter((p) => !picked.includes(p))
    .map((p) => ({
      p,
      score:
        p.data.tags.filter((t) => post.data.tags.includes(t)).length * 2 +
        (p.data.category === post.data.category ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || b.p.data.publishedAt.valueOf() - a.p.data.publishedAt.valueOf());
  for (const { p } of scored) {
    if (picked.length >= count) break;
    picked.push(p);
  }
  return picked.slice(0, count);
}
