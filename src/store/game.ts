import { create } from "zustand";
import {
  ITEMS, mockQuests, mockUser, PATHS, SLOTS,
  type Item, type Quest, type Slot, type User,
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

interface GameState {
  user: User;
  quests: Quest[];
  levelUpTo: number | null;
  unlocked: string[];
  equipped: Record<Slot, string | null>;
  newUnlocks: Item[];
  completeQuest: (id: string) => void;
  dismissLevelUp: () => void;
  equip: (itemId: string) => void;
  clearNewUnlocks: () => void;
}

export const useGame = create<GameState>((set, get) => ({
  user: mockUser,
  quests: mockQuests,
  levelUpTo: null,
  unlocked: startUnlocked,
  equipped: initialEquip(startUnlocked),
  newUnlocks: [],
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
