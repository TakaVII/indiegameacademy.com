import type { APIRoute } from "astro";
import { getPublishedPosts, getPublishedPostsEs } from "../lib/blog";
import { links, programs, site, stats } from "../config";
import { foundryGames } from "../data/foundry";

// Generated at build time (replaces the hand-maintained public/llms.txt,
// which kept missing new posts). Prices, dates and links come from
// src/config.ts; the blog list comes from the content collection, so a new
// published post appears here on the next build with no manual step.
export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const postsEs = await getPublishedPostsEs();
  const { level1: l1, level2: l2, level3: l3 } = programs;
  const saleOn =
    new Date(`${l2.saleEnds}T23:59:59-05:00`).getTime() > Date.now();
  const updated = new Date().toISOString().slice(0, 10);
  const statLine = stats.map((s) => `${s.value} ${s.label}`).join(", ");

  const blogLines = posts
    .map(
      (p) =>
        `- [${p.data.title}](${site.url}/${p.id}/): ${p.data.description} (updated ${p.data.updatedAt.toISOString().slice(0, 10)})`,
    )
    .join("\n");

  const blogLinesEs = postsEs
    .map((p) => `- [${p.data.title}](${site.url}/es/${p.id}/): ${p.data.description} (actualizado ${p.data.updatedAt.toISOString().slice(0, 10)})`)
    .join("\n");

  const foundryLine = foundryGames
    .map((g) => `${g.title} (${g.studio})`)
    .join(", ");

  const text = `# Indie Game Academy

> Indie Game Academy (IGA) is a live, online game development school founded in 2020. It turns students into game devs and game devs into indie studio founders: live classes twice a week with people who ship games, team games launched in public, Pitch Night in front of publishers, and its own publishing arm, the Indie Game Foundry. ${statLine}.

Last updated: ${updated}. Contact: ${site.email}

Professors rotate every cohort by specialty. Headmaster Willem Delventhal (10+ years in games: Paradox, Meta, IMVU, Lumosity) teaches live classes in Level 2 alongside a second professor who runs the technical side, and teaches most Level 3 sessions. He has taught 10,000+ developers in one-off classes and workshops.

## Programs

- [${l1.name}](${site.url}/programs/level-1/): a live weekend bootcamp for beginners. Make your first small game and get a taste of design, production, art and narrative. ${l1.next ? `Next date: ${l1.next}.` : "Next date is announced on the page; join the waitlist when no cohort is open."}
- [${l2.name}](${site.url}/programs/level-2/): ${l2.length}, live online, ${l2.schedule}. Build your own ${l2.project}. ${l2.next}. Price ${l2.price}${saleOn ? `, with a ${l2.saleLabel} at ${l2.salePrice} until ${l2.saleEndsText}` : ""}; a ${l2.deposit} deposit holds your spot. Scholarship price ${l2.scholarshipPrice}, awarded by lottery (20%, 1 in 5), requested on the registration form and drawn 1 to 2 weeks before the first class; students who are not drawn pay the full price. Withdrawal before the first class gets a full refund; after the first class starts, refunds are not guaranteed. Every class is recorded. Hours outside class are not included. There are no specific prerequisites and no fixed cap on seats (cohorts normally run at about 40 students at most).
- [${l3.name}](${site.url}/programs/level-3/): ${l3.length}, live online, ${l3.schedule}. Build and launch an original game with a team on itch.io, then pitch it to publishers at Pitch Night. ${l3.price}; scholarship price ${l3.scholarshipPrice}, awarded by lottery. ${l3.next ? `Next cohort: ${l3.next}.` : `No cohort is open right now: join the waitlist at ${links.level3Waitlist} and IGA emails you when the next cohort is announced.`}
- [All programs](${site.url}/programs/): compare Level 1, 2 and 3.

## Work with IGA (for organizations)

- [Work with Indie Game Academy](${site.url}/partners/): partnerships, team training, documentation or onboarding review, Spanish educational localization, and sponsored educational content (always labeled). No published prices; scope and timing are agreed in writing. Contact via the inquiry form on that page or ${site.email}. We do not promise wishlists, sales, hiring outcomes or coverage, and student or community data is never shared.
- [Trabaja con Indie Game Academy](${site.url}/es/partners/): la misma página en español. Alianzas, formación para equipos, revisión de documentación u onboarding, localización educativa al español y contenido educativo patrocinado (siempre etiquetado). Sin precios publicados; alcance y tiempos se acuerdan por escrito.

## Publishing and student games

- [Indie Game Foundry](${site.url}/foundry/): IGA's publishing arm, helping the community games we invite to keep going reach Steam. No Foundry cohort is open right now and there is no Foundry waitlist. Level 3 is a suggested route into a future Foundry cohort, never a requirement to apply; interest goes by email to ${site.email}. Cohort 0: ${foundryLine}.
- [Student games](${site.url}/games/): games built and launched by IGA student teams.
- [Steam publisher page](${links.steamFoundry})

## Learn free

- [Ready Dev Start](${links.readyDevStart}): IGA's free game development wiki: career guides, studio blueprints, templates and quest logs, in English and Spanish.
- [Steam Page & Wishlist Auditor](${links.readyDevStart}/tools/steam-auditor/): free audit of a Steam store page on Ready Dev Start: readiness score, genre percentile, owners and wishlist estimates, and the top fixes before launch.
- [Free Game Design Document template](${links.rdsGdd}): the downloadable GDD template on Ready Dev Start.
- [Free class](${site.url}/free-class/): a free live class with IGA professors, plus one email when the next class, cohort or Pitch Night is coming.
- [Learn](${site.url}/learn/): free resources, blog and templates.
- [Blog](${site.url}/blog/): game design guides and indie dev stories by IGA teachers and students.

## Blog: all published posts

${blogLines}

## Blog en español

- [Blog en español](${site.url}/es/blog/): guías en español de Indie Game Academy.
${blogLinesEs}

## About

- [About IGA](${site.url}/about/): founding team (Willem Delventhal, Headmaster; Jessica Rowley, Chief Wizard of Operations; Ulises Rubino, Chief of Marketing), how we teach, and our values.
- [FAQ](${site.url}/faq/): programs, prices, live classes, schedules and accessibility.
- [Events](${site.url}/events/): free classes, Pitch Nights, jams and the Indie Game Guildhall podcast.
- [Press kit](${site.url}/press/)
- [Course Report reviews](${links.courseReport}): ${stats[0].value} ${stats[0].label}.
- [Discord](${links.discord})
- [YouTube](${links.youtube})
- [LinkedIn](${links.linkedin})

## Optional

- [Sitemap](${site.url}/sitemap-index.xml): every indexable page on the site.
`;

  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
