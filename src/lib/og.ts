// Generated social cards for blog posts (Fase 3, Dec 2026).
//
// Every published post gets a 1200x630 card at /og/{slug}.png, rendered at
// build time with Satori (layout and text wrapping) and rasterized with
// resvg. No runtime cost and no post can ship without a social image.
//
// Which image a post uses as og:image / twitter:image, in order:
//   1. An explicit `ogImage` in frontmatter (editorial override, e.g. a
//      flagship card exported from the Canva master template).
//   2. The post's own hero image, when it is already social-ready:
//      at least 1200px wide and an aspect ratio between 1.65 and 2.05,
//      so feeds show it without a hard crop. Real photos and artwork
//      that meet this stay untouched.
//   3. The generated card. This covers small, square, portrait or
//      screenshot heroes, which feeds crop badly, and the old code-made
//      title cards under /blog/*.png.
// Archived posts get no generated card and keep their hero as before.
//
// The visible hero on the article page is separate: real images are never
// replaced. Only the three published posts whose hero was an old
// code-made title card now point at their generated card.
//
// Palette and fonts are the site's own (src/styles/global.css): night
// navy background, white headline, gold accent, one accent colour per
// category from the same token set. Russo One and Poppins are the site
// fonts (loaded from Google Fonts in Base.astro); here they come from the
// Fontsource npm packages so the build never hotlinks a font file. Both
// families are OFL-licensed.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { CATEGORIES, CATEGORIES_ES, type AnyPost } from "./blog";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const NAVY = "#1a1840"; // --night-navy
const GOLD = "#f3d73e"; // --golden-yellow
const LAVENDER = "#e2dcf8"; // --lavender-mist
const LIGHT_BLUE = "#6ab4e8"; // --light-blue
const WHITE = "#ffffff"; // --white

// One accent per category, all from the global.css token set. The accent
// paints the top bar and the corner circle; the category label stays gold
// and the headline stays white, per the Fase 2 colour discipline.
const CATEGORY_ACCENTS: Record<AnyPost["data"]["category"], string> = {
  "game-design": GOLD, // --golden-yellow
  production: "#6657ea", // --academy-purple
  career: LIGHT_BLUE, // --light-blue
  marketing: "#f6517c", // --vibrant-raspberry
  community: LAVENDER, // --lavender-mist
  industry: "#ecece9", // --pale-gray
};

export const ogCardUrl = (post: AnyPost) => `/og/${post.id}.png`;

export interface OgImageChoice {
  src: string;
  width?: number;
  height?: number;
  generated: boolean;
}

/** A hero that feeds can show as-is: wide enough, near 1.91:1. */
function heroIsSocialReady(post: AnyPost): boolean {
  const { heroImage, heroWidth, heroHeight } = post.data;
  if (!heroImage || !heroWidth || !heroHeight) return false;
  // The old code-made title cards are replaced by the generated system.
  if (heroImage.startsWith("/blog/")) return false;
  const ratio = heroWidth / heroHeight;
  return heroWidth >= 1200 && ratio >= 1.65 && ratio <= 2.05;
}

export function ogImageForPost(post: AnyPost, lang: "en" | "es" = "en"): OgImageChoice {
  if (post.data.ogImage) {
    return { src: post.data.ogImage, width: post.data.heroWidth, height: post.data.heroHeight, generated: false };
  }
  if (post.data.status === "published" && !heroIsSocialReady(post)) {
    return { src: lang === "es" ? `/og/es/${post.id}.png` : ogCardUrl(post), width: OG_WIDTH, height: OG_HEIGHT, generated: true };
  }
  return {
    src: post.data.heroImage ?? "/brand/og-default.png",
    width: post.data.heroWidth,
    height: post.data.heroHeight,
    generated: false,
  };
}

// --- Card rendering -------------------------------------------------------

type Node = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, ...(children !== undefined ? { children } : {}) },
});

let fontCache: { name: string; data: Buffer; weight: 400 | 600; style: "normal" }[] | undefined;
let crestCache: string | undefined;

function loadAssets() {
  if (!fontCache) {
    const font = (pkg: string, file: string) =>
      readFileSync(join(process.cwd(), "node_modules", "@fontsource", pkg, "files", file));
    fontCache = [
      { name: "Russo One", data: font("russo-one", "russo-one-latin-400-normal.woff2"), weight: 400, style: "normal" },
      { name: "Poppins", data: font("poppins", "poppins-latin-400-normal.woff2"), weight: 400, style: "normal" },
      { name: "Poppins", data: font("poppins", "poppins-latin-600-normal.woff2"), weight: 600, style: "normal" },
    ];
  }
  if (!crestCache) {
    const crest = readFileSync(join(process.cwd(), "public", "brand", "iga-crest-256.png"));
    crestCache = `data:image/png;base64,${crest.toString("base64")}`;
  }
  return { fonts: fontCache, crest: crestCache };
}

/** Russo One is wide; step the size down as titles get longer. */
function titleFontSize(title: string): number {
  if (title.length <= 38) return 78;
  if (title.length <= 55) return 68;
  if (title.length <= 72) return 60;
  if (title.length <= 88) return 54;
  return 48;
}

export async function renderOgCard(post: AnyPost, authorName: string, authorIsOrganization: boolean, lang: "en" | "es" = "en"): Promise<Buffer> {
  const { fonts, crest } = loadAssets();
  const accent = CATEGORY_ACCENTS[post.data.category];
  const category = (lang === "es" ? CATEGORIES_ES : CATEGORIES)[post.data.category].toUpperCase();
  const byline = authorIsOrganization ? "Indie Game Academy" : `${lang === "es" ? "Por" : "By"} ${authorName}`;

  const tree = el(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      width: "100%",
      height: "100%",
      backgroundColor: NAVY,
      color: WHITE,
      fontFamily: "Poppins",
      position: "relative",
      overflow: "hidden",
    },
    [
      // Accent bar on the top edge.
      el("div", { display: "flex", width: "100%", height: 14, backgroundColor: accent }),
      // Category accent circle, cropped by the top right corner.
      el("div", {
        display: "flex",
        position: "absolute",
        top: -190,
        right: -150,
        width: 460,
        height: 460,
        borderRadius: 460,
        backgroundColor: accent,
      }),
      el(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          padding: "56px 80px 52px 80px",
          justifyContent: "space-between",
        },
        [
          // Crest plus category label.
          el("div", { display: "flex", alignItems: "center", gap: 28 }, [
            { type: "img", props: { src: crest, width: 104, height: 104 } },
            el(
              "div",
              {
                display: "flex",
                fontFamily: "Poppins",
                fontWeight: 600,
                fontSize: 30,
                letterSpacing: 5,
                color: GOLD,
              },
              category,
            ),
          ]),
          // Headline.
          el(
            "div",
            {
              display: "flex",
              fontFamily: "Russo One",
              fontSize: titleFontSize(post.data.title),
              lineHeight: 1.14,
              color: WHITE,
              maxWidth: 1010,
            },
            post.data.title,
          ),
          // Author and domain.
          el(
            "div",
            { display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" },
            [
              el("div", { display: "flex", fontSize: 28, color: LAVENDER }, byline),
              el("div", { display: "flex", fontSize: 26, color: LIGHT_BLUE }, "indiegameacademy.com"),
            ],
          ),
        ],
      ),
    ],
  );

  const svg = await satori(tree as never, { width: OG_WIDTH, height: OG_HEIGHT, fonts });
  return Buffer.from(new Resvg(svg).render().asPng());
}
