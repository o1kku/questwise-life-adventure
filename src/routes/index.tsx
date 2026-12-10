import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { getHubMessage } from "@/lib/companion.functions";
import { withFallback } from "@/lib/with-timeout";
import { AnimatePresence, motion } from "motion/react";
import { Check, Clock, Play, RotateCcw, Sparkles, X } from "lucide-react";
import { companion, PATHS, WEEK_DAYS, weekEvents, STAT_PATH, type StatId } from "@/data/mock";
import { minStat, useGame, xpToNext } from "@/store/game";
import { Inventory } from "@/components/questline/Inventory";
import { ROOM_TIERS, SIM_END_MIN, SIM_START_MIN, type User } from "@/data/mock";
import { Avatar } from "@/components/questline/Avatar";
import { LevelUpModal } from "@/components/questline/LevelUpModal";
import { pathStyles } from "@/components/questline/pathStyles";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hub — Questline" },
      { name: "description", content: "Your hero, stats and today's quests in Questline." },
      { property: "og:title", content: "Hub — Questline" },
      { property: "og:description", content: "Your hero, stats and today's quests in Questline." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Hub,
});

interface Floater { id: string; xp: number; x: number; y: number; tx: number; ty: number }

function Hub() {
  const { user, quests, completeQuest, equipped, newUnlocks, clearNewUnlocks, day, daySummary, dismissSummary, endDay, reset } = useGame();
  const companionMessage = useGame((s) => s.companionMessage);
  const setCompanionMessage = useGame((s) => s.setCompanionMessage);
  const askHub = useServerFn(getHubMessage);
  const [pipThinking, setPipThinking] = useState(true);

  useEffect(() => {
    let alive = true;
    setPipThinking(true);
    const st = useGame.getState();
    const weekday = (st.day - 1) % 7;
    const fmtT = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    const call = askHub({
      data: {
        stats: st.user.stats,
        quests: st.quests.filter((q) => q.status === "todo").map((q) => ({ title: q.title, path: q.path, time: q.scheduledAt, durationMin: q.durationMin })),
        events: weekEvents.filter((e) => e.day === weekday).map((e) => ({ title: e.title, time: fmtT(e.startMin), durationMin: e.durationMin, day: WEEK_DAYS[weekday] ?? "" })),
      },
    }).then((r) => r.message ?? companion.message);
    void withFallback(call, companion.message, 5000).then((m) => {
      if (!alive) return;
      setCompanionMessage(m);
      setPipThinking(false);
    });
    return () => { alive = false; };
  }, [day, askHub, setCompanionMessage]);

  const [clock, setClock] = useState<number | null>(null);
  const [ending, setEnding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const snapshotRef = useRef<{ user: User; unlocked: string[] } | null>(null);
  const floatersRef = useRef<Floater[]>([]);
  const balance = minStat(user.stats);
  const nextDecor = ROOM_TIERS.find((t) => balance < t.min);

  useEffect(() => {
    if (newUnlocks.length === 0) return;
    newUnlocks.forEach((item) =>
      toast(`New item unlocked! ${item.emoji}`, { description: `${item.name} equipped (${item.slot})` }),
    );
    clearNewUnlocks();
  }, [newUnlocks, clearNewUnlocks]);
  const xpBarRef = useRef<HTMLDivElement>(null);
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const need = xpToNext(user.level);
  const done = quests.filter((q) => q.status === "done").length;

  floatersRef.current = floaters;

  const onCheck = (id: string, xp: number, el: HTMLElement) => {
    if (floatersRef.current.some((f) => f.id === id)) return;
    const u = useGame.getState().user;
    const from = el.getBoundingClientRect();
    const to = xpBarRef.current?.getBoundingClientRect();
    const f: Floater = {
      id, xp, x: from.left, y: from.top,
      tx: to ? to.left + to.width * Math.min(1, u.xp / xpToNext(u.level)) : from.left,
      ty: to ? to.top - 10 : from.top - 80,
    };
    floatersRef.current = [...floatersRef.current, f];
    setFloaters(floatersRef.current);
  };

  const toMin = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return (h ?? 0) * 60 + (m ?? 0);
  };
  const fmt = (min: number) =>
    `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(Math.floor(min % 60)).padStart(2, "0")}`;

  const simulate = () => {
    if (clock !== null) return;
    const st = useGame.getState();
    snapshotRef.current = { user: st.user, unlocked: st.unlocked };
    dismissSummary();
    const startedAt = performance.now();
    const DURATION = 8000;
    const tick = (now: number) => {
      const t = Math.min(1, (now - startedAt) / DURATION);
      const cur = SIM_START_MIN + (SIM_END_MIN - SIM_START_MIN) * t;
      setClock(cur);
      for (const q of useGame.getState().quests) {
        if (q.status === "todo" && toMin(q.scheduledAt) <= cur) {
          const el = document.querySelector<HTMLElement>(`[data-quest-id="${q.id}"]`);
          if (el) onCheck(q.id, q.xp, el);
        }
      }
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else setEnding(true);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (!ending || floaters.length > 0 || !snapshotRef.current) return;
    endDay(snapshotRef.current);
    snapshotRef.current = null;
    setEnding(false);
    setClock(null);
  }, [ending, floaters.length, endDay]);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  const resetDemo = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    floatersRef.current = [];
    setFloaters([]);
    setClock(null);
    setEnding(false);
    snapshotRef.current = null;
    reset();
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-6 p-4 md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      {/* Hero */}
      <section className="rounded-3xl border border-border bg-card p-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold">{user.name}</h1>
          <p className="text-sm text-muted-foreground">{user.title}</p>
        </div>
        <div className="mt-4">
          <Avatar level={user.level} equipped={equipped} balance={balance} />
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Room brightness follows your lowest stat ({balance}).
            {nextDecor ? ` Raise it to ${nextDecor.min} for a ${nextDecor.label.toLowerCase()}.` : " Fully decorated!"}
          </p>
        </div>
        <div className="mt-2">
          <div className="mb-1 flex justify-between text-sm font-bold">
            <span className="text-xp">XP</span>
            <span className="text-muted-foreground">{user.xp} / {need}</span>
          </div>
          <div ref={xpBarRef} className="h-4 overflow-hidden rounded-full bg-muted">
            <motion.div className="h-full rounded-full text-xp glow" style={{ background: "var(--gradient-xp)" }}
              animate={{ width: `${Math.min(100, (user.xp / need) * 100)}%` }}
              transition={{ type: "spring", stiffness: 80, damping: 16 }} />
          </div>
        </div>
        <div className="mt-6 space-y-3">
          {(Object.keys(user.stats) as StatId[]).map((stat) => {
            const p = STAT_PATH[stat];
            const s = pathStyles[p];
            const value = user.stats[stat];
            return (
              <div key={stat}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-bold"><span className={s.text}>{stat}</span> <span className="text-muted-foreground">· {PATHS[p].label}</span></span>
                  <span className="font-bold tabular-nums">{value}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                  <motion.div className={`h-full rounded-full glow ${s.bg} ${s.text}`}
                    animate={{ width: `${value}%` }} transition={{ type: "spring", stiffness: 90, damping: 15 }} />
                </div>
              </div>
            );
          })}
        </div>
        <Inventory />
      </section>

      <div className="flex flex-col gap-6">
        {/* Companion */}
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="flex gap-4 rounded-3xl border border-learning/40 bg-learning/10 p-5">
          <motion.div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-learning text-2xl"
            animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 2 }}>
            🦉
          </motion.div>
          <div className="min-w-0">
            <p className="flex items-center gap-1 font-display font-semibold text-learning">
              <Sparkles className="size-4" /> {companion.name}, your companion
            </p>
            {pipThinking ? (
              <div className="mt-2 flex items-center gap-1.5" aria-label="Pip is thinking">
                {[0, 1, 2].map((i) => (
                  <motion.span key={i} className="size-2 rounded-full bg-learning"
                    animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }} />
                ))}
              </div>
            ) : (
              <motion.p key={companionMessage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1 text-foreground/90">{companionMessage}</motion.p>
            )}
          </div>
        </motion.section>

        <AnimatePresence>
          {daySummary && (
            <motion.section key={daySummary.day} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              aria-label="Day summary" className="relative rounded-3xl border border-xp/50 bg-xp/10 p-5">
              <button onClick={dismissSummary} aria-label="Close day summary" className="absolute right-3 top-3 rounded-full p-1 text-muted-foreground hover:bg-muted">
                <X className="size-4" />
              </button>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-xp">Day {daySummary.day} summary</p>
              <p className="mt-1 font-display text-3xl font-bold">+{daySummary.xpGained} XP
                {daySummary.levelsGained > 0 && <span className="ml-2 text-lg text-xp">· +{daySummary.levelsGained} level{daySummary.levelsGained > 1 ? "s" : ""}</span>}
              </p>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {(Object.keys(daySummary.statChanges) as StatId[]).map((st) => (
                  <div key={st} className={`rounded-xl p-2 text-center ${pathStyles[STAT_PATH[st]].soft}`}>
                    <p className={`text-xs font-bold ${pathStyles[STAT_PATH[st]].text}`}>{st}</p>
                    <p className="font-display text-lg font-bold">+{daySummary.statChanges[st]}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {daySummary.itemsUnlocked.length > 0
                  ? <>Items unlocked: {daySummary.itemsUnlocked.map((i) => `${i.emoji} ${i.name}`).join(", ")}</>
                  : "No new items today. Keep going!"}
              </p>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Quests */}
        <section className="rounded-3xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold">Today's quests <span className="text-base font-semibold text-muted-foreground">· Day {day}</span></h2>
            <span className="rounded-full bg-muted px-3 py-1 text-sm font-bold">{done}/{quests.length}</span>
          </div>
          <ul className="space-y-3">
            {quests.map((q, i) => {
              const s = pathStyles[q.path];
              const isDone = q.status === "done";
              const pending = floaters.some((f) => f.id === q.id);
              return (
                <motion.li key={q.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                  className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-3 transition ${s.border} ${isDone ? "opacity-55" : s.soft}`}>
                  <button
                    data-quest-id={q.id}
                    aria-label={isDone ? `${q.title} completed` : `Complete ${q.title}`}
                    disabled={isDone || pending}
                    onClick={(e) => onCheck(q.id, q.xp, e.currentTarget)}
                    className={`grid size-9 place-items-center rounded-xl border-2 transition hover:scale-110 ${s.border} ${isDone || pending ? `${s.bg} text-background` : "bg-background/40"}`}>
                    {(isDone || pending) && <Check className="size-5" strokeWidth={3} />}
                  </button>
                  <div className="min-w-0">
                    <p className={`truncate font-bold ${isDone ? "line-through" : ""}`}>{q.title}</p>
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className={`font-bold ${s.text}`}>{PATHS[q.path].label}</span>
                      <Clock className="size-3" /> {q.scheduledAt} · {q.durationMin} min
                      <span>· +{q.statGain} {PATHS[q.path].stat}</span>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-xp/15 px-2.5 py-1 font-display text-sm font-semibold text-xp">+{q.xp} XP</span>
                </motion.li>
              );
            })}
          </ul>
        </section>
      </div>

      <AnimatePresence>
        {floaters.map((f) => (
          <motion.div key={f.id}
            className="pointer-events-none fixed left-0 top-0 z-40 font-display text-2xl font-bold text-xp drop-shadow-lg"
            initial={{ x: f.x, y: f.y, scale: 0.6, opacity: 0 }}
            animate={{ x: [f.x, f.x, f.tx], y: [f.y, f.y - 40, f.ty], scale: [0.6, 1.3, 0.8], opacity: [0, 1, 1] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeInOut", times: [0, 0.3, 1] }}
            onAnimationComplete={() => {
              completeQuest(f.id);
              setFloaters((all) => all.filter((x) => x.id !== f.id));
            }}>
            +{f.xp} XP
          </motion.div>
        ))}
      </AnimatePresence>
      <div className="fixed bottom-5 right-5 z-30 flex items-center gap-2">
        <button onClick={resetDemo}
          className="flex items-center gap-1 rounded-full border border-border bg-card px-3 py-2 text-xs font-bold text-muted-foreground shadow-lg transition hover:text-foreground">
          <RotateCcw className="size-3.5" /> Reset demo
        </button>
        <motion.button onClick={simulate} disabled={clock !== null}
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-display text-lg font-semibold text-primary-foreground shadow-xl glow disabled:opacity-90">
          {clock !== null ? (
            <><Clock className="size-5" /><span className="tabular-nums" aria-label="Simulated time">{fmt(clock)}</span></>
          ) : (
            <>Simulate day <Play className="size-4 fill-current" /></>
          )}
        </motion.button>
      </div>
      <LevelUpModal />
    </div>
  );
}
