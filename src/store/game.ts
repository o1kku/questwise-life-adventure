import { create } from "zustand";
import {
  CAL_END_MIN, CAL_SLOT_MIN, initialWeekQuests, PLAN_TEMPLATES, PREFERRED_TIMES, weekEvents,
  type CalEvent, type CalQuest,
  initialCompletedNodes, SKILL_NODES, type SkillNode,
  companion,
  ITEMS, mockQuests, mockUser, NEW_DAY_SLOTS, PATHS, QUEST_POOL, SLOTS,
  type Item, type PathId, type Quest, type Slot, type StatId, type User,
} from "@/data/mock";

export const xpToNext = (level: number) => Math.round(100 * Math.pow(level, 1.5));

export const unlockedFor = (stats: User["stats"]) =>
  ITEMS.filter((i) => stats[i.stat] >= i.threshold).map((i) => i.id);

export const minStat = (stats: User["stats"]) => Math.min(...Object.values(stats));

/** Equip each slot with the highest-threshold unlocked item for it. */
const initialEquip = (unlocked: string[]) => {
  const eq = Object.fromEntries(SLOTS.map((s) => [s, null])) as Record<Slot, string | null>;
  ITEMS.filter((i) => unlocked.includes(i.id))
    .sort((a, b) => a.threshold - b.threshold)
    .forEach((i) => (eq[i.slot] = i.id));
  return eq;
};

const startUnlocked = unlockedFor(mockUser.stats);

export interface DaySummary {
  day: number;
  xpGained: number;
  levelsGained: number;
  statChanges: Record<StatId, number>;
  itemsUnlocked: Item[];
}

/** Build the next day's 5 quests, rotating through every path. */
export const generateQuests = (day: number): Quest[] => {
  const order: PathId[] = ["learning", "body", "mind", "nutrition", "learning"];
  const seen: Partial<Record<PathId, number>> = {};
  return order.map((path, i) => {
    const pool = QUEST_POOL[path];
    const n = seen[path] ?? 0;
    seen[path] = n + 1;
    const pick = pool[(day + n) % pool.length] ?? pool[0]!;
    return {
      id: `d${day}-q${i}`,
      title: pick.title,
      path,
      durationMin: pick.durationMin,
      xp: 20 + pick.durationMin,
      statGain: Math.max(2, Math.round(pick.durationMin / 7)),
      scheduledAt: NEW_DAY_SLOTS[i] ?? "12:00",
      status: "todo",
    };
  });
};

export const totalXp = (u: User) => {
  let t = u.xp;
  for (let l = 1; l < u.level; l++) t += xpToNext(l);
  return t;
};

export const summarize = (day: number, before: { user: User; unlocked: string[] }, after: { user: User; unlocked: string[] }): DaySummary => ({
  day,
  xpGained: totalXp(after.user) - totalXp(before.user),
  levelsGained: after.user.level - before.user.level,
  statChanges: {
    INT: after.user.stats.INT - before.user.stats.INT,
    VIT: after.user.stats.VIT - before.user.stats.VIT,
    WIS: after.user.stats.WIS - before.user.stats.WIS,
    NRG: after.user.stats.NRG - before.user.stats.NRG,
  },
  itemsUnlocked: ITEMS.filter((i) => after.unlocked.includes(i.id) && !before.unlocked.includes(i.id)),
});

const overlaps = (a: { day: number; startMin: number; durationMin: number }, day: number, start: number, dur: number) =>
  a.day === day && start < a.startMin + a.durationMin && a.startMin < start + dur;

/**
 * AI week planner: 9 quests, 3 from the lowest-stat path and 2 from each other,
 * placed into free slots spread across the week.
 */
export const planWeek = (stats: User["stats"], events: CalEvent[], existing: CalQuest[]) => {
  const lowest = (Object.keys(stats) as StatId[]).reduce((a, b) => (stats[b] < stats[a] ? b : a));
  const lowPath = (Object.keys(PATHS) as PathId[]).find((p) => PATHS[p].stat === lowest)!;
  const others = (Object.keys(PATHS) as PathId[]).filter((p) => p !== lowPath);
  const order: PathId[] = [lowPath, ...others, lowPath, ...others, lowPath];
  const busy: { day: number; startMin: number; durationMin: number }[] = [...events, ...existing];
  const placed: CalQuest[] = [];
  const free = (day: number, start: number, dur: number) =>
    start + dur <= CAL_END_MIN && !busy.some((b) => overlaps(b, day, start, dur));
  order.forEach((path, i) => {
    const t = PLAN_TEMPLATES[path];
    for (let k = 0; k < 7; k++) {
      const day = (i * 3 + k) % 7; // spread across days
      const start = PREFERRED_TIMES.find((m) => free(day, m, t.durationMin))
        ?? Array.from({ length: 30 }, (_, j) => 7 * 60 + j * CAL_SLOT_MIN).find((m) => free(day, m, t.durationMin));
      if (start !== undefined) {
        const q: CalQuest = { id: `ai${i}`, day, startMin: start, durationMin: t.durationMin, title: t.title, path, byAi: true };
        placed.push(q);
        busy.push(q);
        return;
      }
    }
  });
  const count = placed.filter((q) => q.path === lowPath).length;
  const message = `Your ${lowest} is lowest (${stats[lowest]}), so I added ${count} ${PLAN_TEMPLATES[lowPath].plural}. I also slotted ${placed.length - count} more quests across your other paths into free gaps around lectures and work.`;
  return { quests: placed, message, lowPath, lowest };
};

export type NodeStatus = "locked" | "unlocked" | "completed";

/** Completed if done; unlocked when every parent is completed and lifetime XP meets the requirement. */
export const nodeStatus = (node: SkillNode, completed: string[], lifetimeXp: number): NodeStatus => {
  if (completed.includes(node.id)) return "completed";
  const parentsDone = node.parents.every((p) => completed.includes(p));
  return parentsDone && lifetimeXp >= node.xpRequired ? "unlocked" : "locked";
};

const initialState = () => ({
  companionMessage: companion.message,
  completedNodes: initialCompletedNodes,
  weekQuests: initialWeekQuests,
  planMessage: null as string | null,
  user: mockUser,
  quests: mockQuests,
  levelUpTo: null,
  unlocked: startUnlocked,
  equipped: initialEquip(startUnlocked),
  newUnlocks: [] as Item[],
  day: 1,
  daySummary: null as DaySummary | null,
});

interface GameState {
  companionMessage: string;
  setCompanionMessage: (m: string) => void;
  setWeekPlan: (quests: CalQuest[], message: string) => void;
  completedNodes: string[];
  /** Adds the node's quest to today; returns false if locked or already added. */
  startSkillQuest: (nodeId: string) => boolean;
  weekQuests: CalQuest[];
  planMessage: string | null;
  applyWeekPlan: () => void;
  day: number;
  daySummary: DaySummary | null;
  /** Finish the day: summarize vs. the snapshot and load tomorrow's quests. */
  endDay: (before: { user: User; unlocked: string[] }) => void;
  dismissSummary: () => void;
  reset: () => void;
  user: User;
  quests: Quest[];
  levelUpTo: number | null;
  unlocked: string[];
  equipped: Record<Slot, string | null>;
  newUnlocks: Item[];
  completeQuest: (id: string) => void;
  /** Log a finished squat session as a completed Body quest; returns the XP awarded. */
  logSquatSession: (reps: number) => number;
  dismissLevelUp: () => void;
  equip: (itemId: string) => void;
  clearNewUnlocks: () => void;
}

export const useGame = create<GameState>((set, get) => ({
  ...initialState(),
  endDay: (before) => {
    const { day, user, unlocked } = get();
    set({ daySummary: summarize(day, before, { user, unlocked }), day: day + 1, quests: generateQuests(day + 1) });
  },
  dismissSummary: () => set({ daySummary: null }),
  startSkillQuest: (nodeId) => {
    const node = SKILL_NODES.find((x) => x.id === nodeId);
    const st = get();
    if (!node || nodeStatus(node, st.completedNodes, totalXp(st.user)) !== "unlocked") return false;
    if (st.quests.some((q) => q.skillNodeId === nodeId && q.status === "todo")) return false;
    const quest: Quest = {
      id: `skill-${nodeId}-${st.day}`,
      title: node.quest.title,
      path: node.path,
      durationMin: node.quest.durationMin,
      xp: node.quest.xp,
      statGain: node.quest.statGain,
      scheduledAt: "21:00",
      status: "todo",
      skillNodeId: nodeId,
    };
    set({ quests: [...st.quests, quest] });
    return true;
  },
  setCompanionMessage: (m) => set({ companionMessage: m }),
  setWeekPlan: (quests, message) =>
    set({ weekQuests: [...get().weekQuests.filter((q) => !q.byAi), ...quests], planMessage: message }),
  applyWeekPlan: () => {
    const kept = get().weekQuests.filter((q) => !q.byAi);
    const plan = planWeek(get().user.stats, weekEvents, kept);
    set({ weekQuests: [...kept, ...plan.quests], planMessage: plan.message });
  },
  reset: () => set(initialState()),
  logSquatSession: (reps) => {
    const r = squatReward(reps);
    if (reps <= 0) return 0;
    const st = get();
    const quest: Quest = {
      id: `squat-${st.day}-${st.quests.length}`, title: `Squat session · ${reps} reps`, path: "body",
      durationMin: Math.max(1, Math.round(reps / 10)), xp: r.xp, statGain: r.statGain, scheduledAt: "21:30", status: "todo",
    };
    set({ quests: [...st.quests, quest] });
    get().completeQuest(quest.id);
    return r.xp;
  },
  completeQuest: (id) => {
    const quest = get().quests.find((q) => q.id === id);
    if (!quest || quest.status === "done") return;
    const { user, unlocked, equipped } = get();
    const stat = PATHS[quest.path].stat;
    let level = user.level;
    let xp = user.xp + quest.xp;
    let leveled = false;
    while (xp >= xpToNext(level)) {
      xp -= xpToNext(level);
      level += 1;
      leveled = true;
    }
    const stats = { ...user.stats, [stat]: Math.min(100, user.stats[stat] + quest.statGain) };
    const fresh = ITEMS.filter((i) => !unlocked.includes(i.id) && stats[i.stat] >= i.threshold);
    const nextEquipped = { ...equipped };
    fresh.forEach((i) => (nextEquipped[i.slot] = i.id));
    set({
      quests: get().quests.map((q) => (q.id === id ? { ...q, status: "done" } : q)),
      user: { ...user, level, xp, stats },
      unlocked: [...unlocked, ...fresh.map((i) => i.id)],
      equipped: nextEquipped,
      ...(quest.skillNodeId && !get().completedNodes.includes(quest.skillNodeId)
        ? { completedNodes: [...get().completedNodes, quest.skillNodeId] } : {}),
      newUnlocks: [...get().newUnlocks, ...fresh],
      ...(leveled ? { levelUpTo: level } : {}),
    });
  },
  dismissLevelUp: () => set({ levelUpTo: null }),
  equip: (itemId) => {
    const item = ITEMS.find((i) => i.id === itemId);
    if (!item || !get().unlocked.includes(itemId)) return;
    const cur = get().equipped[item.slot];
    set({ equipped: { ...get().equipped, [item.slot]: cur === itemId ? null : itemId } });
  },
  clearNewUnlocks: () => set({ newUnlocks: [] }),
}));

/** Squat session reward: 5 XP per counted rep, +1 VIT per 3 reps (rounded up). */
export const squatReward = (reps: number) => ({ xp: Math.max(0, reps) * 5, statGain: Math.ceil(Math.max(0, reps) / 3) });
