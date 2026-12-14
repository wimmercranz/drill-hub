import { db } from "@/lib/db";
import { appUrl } from "@/lib/email";
import { levelLabel } from "@/lib/drills";

export const dynamic = "force-dynamic";

/**
 * llms.txt (https://llmstxt.org): a plain-text overview for AI assistants and LLM crawlers,
 * listing every public drill with a one-line summary and a link.
 */
export async function GET() {
  const base = appUrl();
  const drills = await db.drill.findMany({
    where: { visibility: "PUBLIC" },
    orderBy: { title: "asc" },
    include: { categories: { orderBy: { order: "asc" } } },
  });
  const byCategory = new Map<string, typeof drills>();
  for (const d of drills) {
    const cat = d.categories[0]?.name ?? "Other";
    byCategory.set(cat, [...(byCategory.get(cat) ?? []), d]);
  }

  const lines = [
    "# Drillpin",
    "",
    "> Drillpin is a free library of basketball drills for coaches and players, with step-by-step instructions, coaching points and embedded videos credited to their creators. Coaches collect drills, share them with their team and plan timed practices.",
    "",
    `Each drill page has: a summary, setup, numbered steps, coaching points, variations, level, minimum players, duration and equipment. Browse all drills at ${base}/drills.`,
    "",
    ...[...byCategory.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .flatMap(([cat, list]) => [
        `## ${cat} drills`,
        "",
        ...list.map((d) => `- [${d.title}](${base}/drills/${d.slug}): ${d.summary} (${levelLabel(d.level)}, ${d.durationMin} min, ${d.minPlayers}+ players)`),
        "",
      ]),
    "## About",
    "",
    `- [Terms of use](${base}/terms)`,
    `- [Privacy policy](${base}/privacy)`,
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
