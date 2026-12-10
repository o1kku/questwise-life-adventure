import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles, Wand2 } from "lucide-react";
import { CAL_END_MIN, CAL_SLOT_MIN, CAL_START_MIN, PATHS, WEEK_DAYS, weekEvents } from "@/data/mock";
import { planWeek, useGame } from "@/store/game";
import { useServerFn } from "@tanstack/react-start";
import { getPlanMessage } from "@/lib/companion.functions";
import { withFallback } from "@/lib/with-timeout";
import { pathStyles } from "@/components/questline/pathStyles";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar — Questline" },
      { name: "description", content: "Your week of lectures, work and quests, planned by your AI companion." },
      { property: "og:title", content: "Calendar — Questline" },
      { property: "og:description", content: "Your week of lectures, work and quests, planned by your AI companion." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CalendarPage,
});

const ROWS = (CAL_END_MIN - CAL_START_MIN) / CAL_SLOT_MIN;
const row = (min: number) => Math.floor((min - CAL_START_MIN) / CAL_SLOT_MIN) + 2;
const span = (dur: number) => Math.max(1, Math.round(dur / CAL_SLOT_MIN));
const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

function CalendarPage() {
  const { weekQuests, planMessage, setWeekPlan, user } = useGame();
  const [thinking, setThinking] = useState(false);
  const askPlan = useServerFn(getPlanMessage);

  const plan = async () => {
    if (thinking) return;
    setThinking(true);
    const kept = weekQuests.filter((q) => !q.byAi);
    const result = planWeek(user.stats, weekEvents, kept);
    const block = (x: { title: string; day: number; startMin: number; durationMin: number }) =>
      ({ title: x.title, day: WEEK_DAYS[x.day] ?? "", time: fmt(x.startMin), durationMin: x.durationMin });
    const ai = askPlan({
      data: {
        stats: user.stats,
        lowestStat: result.lowest,
        addedQuests: result.quests.map((q) => ({ ...block(q), path: q.path })),
        events: weekEvents.map(block),
      },
    }).then((r) => r.message ?? result.message);
    const [message] = await Promise.all([withFallback(ai, result.message, 5000), new Promise((r) => setTimeout(r, 1200))]);
    setWeekPlan(result.quests, message as string);
    setThinking(false);
  };

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-8">
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold">This week</h1>
          <p className="text-sm text-muted-foreground">Grey blocks are your fixed plans. Colored blocks are quests.</p>
        </div>
        <motion.button onClick={() => void plan()} disabled={thinking} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          className="flex items-center gap-2 rounded-full bg-learning px-5 py-3 font-display font-semibold text-foreground shadow-lg glow">
          <Wand2 className="size-4" /> {thinking ? "Planning…" : "Let AI plan my week"}
        </motion.button>
      </div>

      <AnimatePresence mode="wait">
        {(thinking || planMessage) && (
          <motion.div key={thinking ? "t" : planMessage} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mb-4 flex gap-3 rounded-3xl border border-learning/40 bg-learning/10 p-4" aria-live="polite">
            <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-learning text-xl">🦉</div>
            <div className="min-w-0">
              <p className="flex items-center gap-1 font-display font-semibold text-learning"><Sparkles className="size-4" /> Pip</p>
              {thinking ? (
                <div className="mt-1 flex items-center gap-2 text-muted-foreground">
                  Looking at your stats and free time
                  {[0, 1, 2].map((i) => (
                    <motion.span key={i} className="size-2 rounded-full bg-learning"
                      animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }} />
                  ))}
                </div>
              ) : <p className="mt-1">{planMessage}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="overflow-x-auto rounded-3xl border border-border bg-card p-3">
        <div className="grid min-w-[760px] gap-x-1"
          style={{ gridTemplateColumns: "52px repeat(7, minmax(0, 1fr))", gridTemplateRows: `auto repeat(${ROWS}, 26px)` }}>
          {WEEK_DAYS.map((d, i) => (
            <div key={d} className="pb-2 text-center font-display font-semibold" style={{ gridColumn: i + 2, gridRow: 1 }}>{d}</div>
          ))}
          {Array.from({ length: ROWS }, (_, r) => (
            <div key={r} className="pr-2 text-right text-[10px] text-muted-foreground" style={{ gridColumn: 1, gridRow: r + 2 }}>
              {r % 2 === 0 ? fmt(CAL_START_MIN + r * CAL_SLOT_MIN) : ""}
            </div>
          ))}
          {WEEK_DAYS.map((_, c) => Array.from({ length: ROWS }, (_, r) => (
            <div key={`${c}-${r}`} className={`border-t ${r % 2 === 0 ? "border-border" : "border-border/40"}`}
              style={{ gridColumn: c + 2, gridRow: r + 2 }} />
          )))}

          {weekEvents.map((e) => (
            <div key={e.id} className="z-10 m-0.5 overflow-hidden rounded-xl border border-border bg-muted px-2 py-1 text-xs text-muted-foreground"
              style={{ gridColumn: e.day + 2, gridRow: `${row(e.startMin)} / span ${span(e.durationMin)}` }}>
              <p className="truncate font-bold text-foreground/70">{e.title}</p>
              <p className="truncate">{fmt(e.startMin)}</p>
            </div>
          ))}

          <AnimatePresence>
            {weekQuests.map((q, i) => {
              const s = pathStyles[q.path];
              return (
                <motion.div key={q.id + q.day + q.startMin} data-testid="calendar-quest"
                  initial={q.byAi ? { opacity: 0, scale: 0.3, y: -30 } : false}
                  animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18, delay: q.byAi ? (i % 10) * 0.12 : 0 }}
                  className={`z-20 m-0.5 overflow-hidden rounded-xl border px-2 py-1 text-xs ${s.border} ${s.soft}`}
                  style={{ gridColumn: q.day + 2, gridRow: `${row(q.startMin)} / span ${span(q.durationMin)}` }}
                  title={`${q.title} · ${PATHS[q.path].label}`}>
                  <p className={`truncate font-bold ${s.text}`}>{q.byAi && "✨ "}{q.title}</p>
                  {q.durationMin > 30 && <p className="truncate text-muted-foreground">{fmt(q.startMin)} · {q.durationMin}m</p>}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-xs">
        {(Object.keys(PATHS) as (keyof typeof PATHS)[]).map((p) => (
          <span key={p} className="flex items-center gap-1"><span className={`size-3 rounded ${pathStyles[p].bg}`} />{PATHS[p].label}</span>
        ))}
        <span className="flex items-center gap-1"><span className="size-3 rounded bg-muted" />Fixed plans</span>
      </div>
    </div>
  );
}
