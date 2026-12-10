import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { getHubMessage } from "@/lib/companion.functions";
import { withFallback } from "@/lib/with-timeout";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronLeft, Clock, Play, RotateCcw, Sparkles, X } from "lucide-react";
import { companion, PATHS, SKILL_NODES, type PathId, WEEK_DAYS, weekEvents, STAT_PATH, type StatId } from "@/data/mock";
import { minStat, useGame, xpToNext } from "@/store/game";
import { Inventory } from "@/components/questline/Inventory";
import { ROOM_TIERS, SIM_END_MIN, SIM_START_MIN, type User } from "@/data/mock";
import { Avatar } from "@/components/questline/Avatar";
import { LevelUpModal } from "@/components/questline/LevelUpModal";
import { pathStyles } from "@/components/questline/pathStyles";
import { SkillTree } from "@/components/questline/SkillTree";

const Avatar3D = lazy(() => import("@/components/questline/Avatar3D"));
const PATH_IDS = Object.keys(PATHS) as PathId[];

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

  const [openPath, setOpenPath] = useState<PathId | null>(null);
  const [lastPath, setLastPath] = useState<PathId>("learning");
  useEffect(() => { if (openPath) setLastPath(openPath); }, [openPath]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenPath(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const shownPath = openPath ?? lastPath;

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
    <div className="relative h-[calc(100svh-3rem)] overflow-hidden" style={{ containerType: "inline-size" }}>
      <motion.div className="flex h-full" animate={{ x: openPath ? "-72cqw" : "0cqw" }}
        transition={{ type: "spring", stiffness: 70, damping: 18 }}>
        {/* Command deck */}
        <div className="h-full w-[100cqw] shrink-0 overflow-y-auto" onMouseEnter={() => openPath && setOpenPath(null)}>
          <div className="grid min-h-full gap-6 p-4 md:p-6 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)_170px]">
            {/* Left: comms + quests */}
            <div className="flex flex-col gap-4">
              <motion.section initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="hud border-primary/30 p-4">
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
                  <motion.span className="size-1.5 rounded-full bg-primary" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
                  <Sparkles className="size-3.5" /> {companion.name} · AI link
                </p>
                {pipThinking ? (
                  <div className="mt-3 flex items-center gap-1.5" aria-label="Pip is thinking">
                    {[0, 1, 2].map((i) => (
                      <motion.span key={i} className="h-1 w-4 bg-primary"
                        animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
                    ))}
                  </div>
                ) : (
                  <motion.p key={companionMessage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 text-base leading-snug text-foreground/90">{companionMessage}</motion.p>
                )}
              </motion.section>

              <AnimatePresence>
                {daySummary && (
                  <motion.section key={daySummary.day} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                    aria-label="Day summary" className="hud relative border-xp/50 p-4">
                    <button onClick={dismissSummary} aria-label="Close day summary" className="absolute right-3 top-3 p-1 text-muted-foreground hover:text-foreground">
                      <X className="size-4" />
                    </button>
                    <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-xp">Day {daySummary.day} summary</p>
                    <p className="mt-1 font-display text-2xl font-bold text-glow text-xp">+{daySummary.xpGained} XP
                      {daySummary.levelsGained > 0 && <span className="ml-2 text-sm">· +{daySummary.levelsGained} level{daySummary.levelsGained > 1 ? "s" : ""}</span>}
                    </p>
                    <div className="mt-3 grid grid-cols-4 gap-1.5">
                      {(Object.keys(daySummary.statChanges) as StatId[]).map((st) => (
                        <div key={st} className={`rounded-sm p-1.5 text-center ${pathStyles[STAT_PATH[st]].soft}`}>
                          <p className={`font-mono text-[10px] ${pathStyles[STAT_PATH[st]].text}`}>{st}</p>
                          <p className="font-display text-sm font-bold">+{daySummary.statChanges[st]}</p>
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

              <section className="hud p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-bold uppercase">Today's quests <span className="font-mono text-xs font-normal text-muted-foreground">· Day {day}</span></h2>
                  <span className="font-mono text-xs text-primary">{done}/{quests.length}</span>
                </div>
                <ul className="space-y-2">
                  {quests.map((q, i) => {
                    const s = pathStyles[q.path];
                    const isDone = q.status === "done";
                    const pending = floaters.some((f) => f.id === q.id);
                    return (
                      <motion.li key={q.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                        className={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-l-2 bg-background/30 py-2 pl-2 pr-2 ${s.border} ${isDone ? "opacity-45" : ""}`}>
                        <button
                          data-quest-id={q.id}
                          aria-label={isDone ? `${q.title} completed` : `Complete ${q.title}`}
                          disabled={isDone || pending}
                          onClick={(e) => onCheck(q.id, q.xp, e.currentTarget)}
                          className={`grid size-7 place-items-center rounded-sm border transition hover:scale-110 ${s.border} ${isDone || pending ? `${s.bg} text-background` : ""}`}>
                          {(isDone || pending) && <Check className="size-4" strokeWidth={3} />}
                        </button>
                        <div className="min-w-0">
                          <p className={`truncate font-semibold leading-tight ${isDone ? "line-through" : ""}`}>{q.title}</p>
                          <p className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                            <span className={s.text}>{PATHS[q.path].stat}</span>
                            <Clock className="size-3" /> {q.scheduledAt} · {q.durationMin}m
                            <span className="ml-auto text-xp">+{q.xp} XP</span>
                          </p>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              </section>
            </div>

            {/* Center: floating hero */}
            <section className="flex flex-col items-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-muted-foreground">{user.title}</p>
              <h1 className="text-3xl font-bold text-glow text-primary">{user.name.toUpperCase()}</h1>
              <div className="relative mt-2 w-full" style={{ backgroundImage: "var(--gradient-hero)" }}>
                <div className="relative mx-auto max-w-md">
                  <ClientOnly fallback={<Avatar level={user.level} equipped={equipped} balance={balance} />}>
                    <Suspense fallback={<Avatar level={user.level} equipped={equipped} balance={balance} />}>
                      <Avatar3D equipped={equipped} balance={balance} />
                    </Suspense>
                  </ClientOnly>
                  <div className="hud pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 px-4 py-1 text-center font-display text-primary">
                    <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Level </span>
                    <span className="text-lg font-bold text-glow">{user.level}</span>
                  </div>
                </div>
              </div>
              <p className="mt-1 text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Core sync {balance}%{nextDecor ? ` · next satellite at ${nextDecor.min}` : " · all satellites online"} · hover to scatter · drag to rotate
              </p>
              <div className="mt-4 w-full max-w-md">
                <div className="mb-1 flex justify-between font-mono text-xs">
                  <span className="text-xp">XP</span>
                  <span className="text-muted-foreground">{user.xp} / {need}</span>
                </div>
                <div ref={xpBarRef} className="h-2 overflow-hidden bg-muted">
                  <motion.div className="h-full text-xp glow" style={{ background: "var(--gradient-xp)" }}
                    animate={{ width: `${Math.min(100, (user.xp / need) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 80, damping: 16 }} />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
                  {(Object.keys(user.stats) as StatId[]).map((stat) => {
                    const p = STAT_PATH[stat];
                    const s = pathStyles[p];
                    const value = user.stats[stat];
                    return (
                      <div key={stat}>
                        <div className="mb-1 flex justify-between font-mono text-[11px]">
                          <span><span className={s.text}>{stat}</span> <span className="text-muted-foreground">{PATHS[p].label}</span></span>
                          <span className="tabular-nums">{value}</span>
                        </div>
                        <div className="h-1.5 overflow-hidden bg-muted">
                          <motion.div className={`h-full glow ${s.bg} ${s.text}`}
                            animate={{ width: `${value}%` }} transition={{ type: "spring", stiffness: 90, damping: 15 }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <Inventory />
              </div>
            </section>

            {/* Right edge: beginnings of each questline */}
            <nav aria-label="Questlines" className="relative -mr-4 flex flex-col justify-center gap-6 md:-mr-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Questlines ▸</p>
              {PATH_IDS.map((p, i) => {
                const s = pathStyles[p];
                const roots = SKILL_NODES.filter((n) => n.path === p && n.tier === 0);
                return (
                  <motion.button key={p} aria-label={`Open ${PATHS[p].label} questline`}
                    onMouseEnter={() => !openPath && setOpenPath(p)} onFocus={() => setOpenPath(p)} onClick={() => setOpenPath(p)}
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }}
                    className={`group relative block py-2 text-left ${s.text}`}>
                    <span className="font-display text-xs font-bold uppercase tracking-widest text-glow">{PATHS[p].label}</span>
                    <span className="ml-2 font-mono text-[10px] text-muted-foreground">{PATHS[p].stat} {user.stats[PATHS[p].stat]}</span>
                    <span className="relative mt-2 flex items-center">
                      <span className="size-2.5 shrink-0 rotate-45 border border-current bg-current" />
                      <span className="h-px flex-1 bg-current opacity-60 transition-opacity group-hover:opacity-100" />
                      {roots.slice(0, 2).map((n) => (
                        <span key={n.id} className="flex flex-1 items-center">
                          <span className="size-2 shrink-0 rotate-45 border border-current" />
                          <span className="h-px flex-1 bg-linear-to-r from-current to-transparent opacity-60" />
                        </span>
                      ))}
                    </span>
                  </motion.button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Questline panel, revealed by sliding the deck */}
        <div className="h-full w-[72cqw] shrink-0 overflow-y-auto border-l border-border p-4 md:p-6" aria-hidden={!openPath}>
          {shownPath && (
            <>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Questline</p>
                  <h2 className={`text-2xl font-bold text-glow ${pathStyles[shownPath].text}`}>{PATHS[shownPath].label}</h2>
                </div>
                <button onClick={() => setOpenPath(null)} tabIndex={openPath ? 0 : -1}
                  className="flex items-center gap-1 rounded-sm border border-border px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
                  <ChevronLeft className="size-4" /> Back to hub
                </button>
              </div>
              <SkillTree path={shownPath} />
            </>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {floaters.map((f) => (
          <motion.div key={f.id}
            className="pointer-events-none fixed left-0 top-0 z-40 font-display text-xl font-bold text-xp text-glow"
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
          className="hud flex items-center gap-1 px-3 py-2 font-mono text-xs uppercase tracking-widest text-muted-foreground transition hover:text-foreground">
          <RotateCcw className="size-3.5" /> Reset demo
        </button>
        <motion.button onClick={simulate} disabled={clock !== null}
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 rounded-sm bg-primary px-5 py-3 font-display text-sm font-bold uppercase tracking-widest text-primary-foreground glow disabled:opacity-90">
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
