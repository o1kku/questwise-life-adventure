import { createFileRoute, Link } from "@tanstack/react-router";
import { PATHS, type PathId } from "@/data/mock";
import { totalXp, useGame } from "@/store/game";
import { pathStyles } from "@/components/questline/pathStyles";
import { SkillTree } from "@/components/questline/SkillTree";

const PATH_IDS = Object.keys(PATHS) as PathId[];

export const Route = createFileRoute("/paths")({
  validateSearch: (search: Record<string, unknown>): { tab?: PathId } => {
    const t = search["tab"];
    return typeof t === "string" && (PATH_IDS as string[]).includes(t) ? { tab: t as PathId } : {};
  },
  head: () => ({
    meta: [
      { title: "Paths — Questline" },
      { name: "description", content: "Skill trees for Learning, Body, Mind and Nutrition." },
      { property: "og:title", content: "Paths — Questline" },
      { property: "og:description", content: "Skill trees for Learning, Body, Mind and Nutrition." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PathsPage,
});

function PathsPage() {
  const { tab } = Route.useSearch();
  const path: PathId = tab ?? "learning";
  const xp = totalXp(useGame((st) => st.user));
  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8">
      <h1 className="text-3xl font-bold">Paths</h1>
      <p className="mb-4 text-sm text-muted-foreground">Lifetime XP: <span className="font-bold text-xp">{xp}</span>. Complete skill quests to grow each tree.</p>
      <div role="tablist" className="mb-4 flex flex-wrap gap-2">
        {PATH_IDS.map((p) => (
          <Link key={p} to="/paths" search={{ tab: p }} role="tab" aria-selected={p === path}
            className={`rounded-sm border px-4 py-2 font-display text-sm font-semibold uppercase tracking-widest transition ${p === path ? `${pathStyles[p].bg} border-transparent text-background` : `${pathStyles[p].border} ${pathStyles[p].text}`}`}>
            {PATHS[p].label}
          </Link>
        ))}
      </div>
      <SkillTree path={path} />
    </div>
  );
}
