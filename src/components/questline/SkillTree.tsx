import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Dumbbell } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Check, Lock, Play, Sparkles } from "lucide-react";
import { PATHS, SKILL_BRANCHES, SKILL_NODES, type PathId, type SkillNode } from "@/data/mock";
import { nodeStatus, totalXp, useGame, type NodeStatus } from "@/store/game";
import { pathStyles } from "@/components/questline/pathStyles";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

const ROW_H = 130;
const TOP = 70;

export function SkillTree({ path }: { path: PathId }) {
  const { user, completedNodes, quests, startSkillQuest } = useGame();
  const xp = totalXp(user);
  const [selected, setSelected] = useState<SkillNode | null>(null);
  const s = pathStyles[path];
  const branches = SKILL_BRANCHES[path];
  const nodes = SKILL_NODES.filter((x) => x.path === path);
  const maxTier = Math.max(...nodes.map((x) => x.tier));
  const height = TOP * 2 + maxTier * ROW_H;
  const pos = (node: SkillNode) => ({
    x: ((branches.indexOf(node.branch) + 0.5) / branches.length) * 100,
    y: TOP + node.tier * ROW_H,
  });
  const status = (node: SkillNode) => nodeStatus(node, completedNodes, xp);
  const started = (node: SkillNode) => quests.some((q) => q.skillNodeId === node.id && q.status === "todo");

  const start = (node: SkillNode) => {
    if (startSkillQuest(node.id)) {
      toast.success("Quest added to today!", { description: node.quest.title });
    }
  };

  return (
    <div>
      {path === "body" && (
        <Link to="/train/squat" className="hud mb-4 flex items-center gap-3 border-body/50 p-3 transition hover:brightness-125">
          <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-body/20 text-body"><Dumbbell className="size-5" /></span>
          <span className="min-w-0">
            <span className="block font-display text-sm font-bold uppercase tracking-widest text-body">Strength · Squat training</span>
            <span className="block text-sm text-muted-foreground">Camera counts your reps live. 5 XP per rep, +1 VIT per 3 reps.</span>
          </span>
        </Link>
      )}
      <section className={`relative overflow-hidden hud ${s.border}`} style={{ height }}>
        <div className="absolute inset-x-0 top-3 grid" style={{ gridTemplateColumns: `repeat(${branches.length}, minmax(0, 1fr))` }}>
          {branches.map((b) => (
            <p key={b} className={`text-center font-display text-sm font-semibold uppercase tracking-widest ${s.text}`}>{b}</p>
          ))}
        </div>
        <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          {nodes.flatMap((node) => node.parents.map((pid) => {
            const parent = nodes.find((x) => x.id === pid);
            if (!parent) return null;
            const a = pos(parent), b = pos(node);
            const done = completedNodes.includes(pid);
            return (
              <motion.line key={`${pid}-${node.id}`} x1={`${a.x}%`} y1={a.y} x2={`${b.x}%`} y2={b.y}
                strokeWidth={done ? 4 : 3} strokeDasharray={done ? undefined : "6 6"} strokeLinecap="round"
                className={done ? `${s.text} stroke-current` : "stroke-border"}
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
            );
          }))}
        </svg>
        {nodes.map((node, i) => {
          const p = pos(node);
          const st: NodeStatus = status(node);
          return (
            <motion.button key={node.id} onClick={() => setSelected(node)}
              initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.05, type: "spring", stiffness: 260, damping: 18 }}
              whileHover={{ scale: 1.08 }}
              aria-label={`${node.title} (${st})`}
              className="absolute flex w-28 -translate-x-1/2 -translate-y-6 flex-col items-center gap-1 text-center"
              style={{ left: `${p.x}%`, top: p.y }}>
              <span className={`relative grid size-12 place-items-center rounded-md border-2 text-xl transition
                ${st === "completed" ? `${s.bg} ${s.text} border-transparent glow` : st === "unlocked" ? `${s.border} bg-card ${s.text}` : "border-border bg-muted text-muted-foreground"}`}>
                {st === "completed" ? <Check className="size-6 text-background" strokeWidth={3} />
                  : st === "locked" ? <Lock className="size-5" /> : <span>{node.reward.split(" ")[0]}</span>}
                {st === "unlocked" && (
                  <motion.span className={`absolute inset-0 rounded-md border-2 ${s.border}`}
                    animate={{ scale: [1, 1.25], opacity: [0.8, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />
                )}
              </span>
              <span className={`rounded-sm bg-background/80 px-1 text-xs font-bold leading-tight ${st === "locked" ? "text-muted-foreground" : ""}`}>{node.title}</span>
            </motion.button>
          );
        })}
      </section>
      <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
        <span>✔ Completed</span><span>✨ Unlocked, ready to start</span><span>🔒 Locked</span>
      </div>

      <Sheet open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="border-border bg-popover">
          {selected && (() => {
            const st = status(selected);
            const ps = pathStyles[selected.path];
            const parentNames = selected.parents.map((id) => SKILL_NODES.find((x) => x.id === id)?.title).filter(Boolean);
            return (
              <>
                <SheetHeader>
                  <p className={`text-xs font-bold uppercase tracking-widest ${ps.text}`}>{PATHS[selected.path].label} · {selected.branch}</p>
                  <SheetTitle className="font-display text-2xl">{selected.title}</SheetTitle>
                  <SheetDescription>{selected.description}</SheetDescription>
                </SheetHeader>
                <div className="mt-6 space-y-3 px-4">
                  <div className="rounded-2xl bg-muted p-3">
                    <p className="text-xs text-muted-foreground">Status</p>
                    <p className="font-bold capitalize">{st}</p>
                  </div>
                  <div className="rounded-2xl bg-muted p-3">
                    <p className="text-xs text-muted-foreground">XP required</p>
                    <p className="font-bold"><span className={xp >= selected.xpRequired ? "text-xp" : ""}>{selected.xpRequired}</span> lifetime XP <span className="text-muted-foreground">(you have {xp})</span></p>
                    {parentNames.length > 0 && <p className="mt-1 text-xs text-muted-foreground">Requires: {parentNames.join(", ")}</p>}
                  </div>
                  <div className={`rounded-2xl p-3 ${ps.soft}`}>
                    <p className="text-xs text-muted-foreground">Reward</p>
                    <p className="font-bold">{selected.reward}</p>
                  </div>
                  <div className="rounded-2xl bg-muted p-3 text-sm">
                    <p className="text-xs text-muted-foreground">Quest</p>
                    <p className="font-bold">{selected.quest.title}</p>
                    <p className="text-muted-foreground">{selected.quest.durationMin} min · +{selected.quest.xp} XP · +{selected.quest.statGain} {PATHS[selected.path].stat}</p>
                  </div>
                  <button onClick={() => start(selected)} disabled={st !== "unlocked" || started(selected)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 font-display text-lg font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-50">
                    {st === "completed" ? <><Check className="size-5" /> Completed</>
                      : started(selected) ? <><Sparkles className="size-5" /> Added to today</>
                      : st === "locked" ? <><Lock className="size-5" /> Locked</>
                      : <><Play className="size-5 fill-current" /> Start quest</>}
                  </button>
                </div>
              </>
            );
          })()}
        </SheetContent>
      </Sheet>
    </div>
  );
}
