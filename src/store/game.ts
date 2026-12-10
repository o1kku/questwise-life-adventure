import { create } from "zustand";
import { mockQuests, mockUser, PATHS, type Quest, type User } from "@/data/mock";

export const xpToNext = (level: number) => Math.round(100 * Math.pow(level, 1.5));

interface GameState {
  user: User;
  quests: Quest[];
  levelUpTo: number | null;
  completeQuest: (id: string) => void;
  dismissLevelUp: () => void;
}

export const useGame = create<GameState>((set, get) => ({
  user: mockUser,
  quests: mockQuests,
  levelUpTo: null,
  completeQuest: (id) => {
    const quest = get().quests.find((q) => q.id === id);
    if (!quest || quest.status === "done") return;
    const { user } = get();
    const stat = PATHS[quest.path].stat;
    let level = user.level;
    let xp = user.xp + quest.xp;
    let leveled = false;
    while (xp >= xpToNext(level)) {
      xp -= xpToNext(level);
      level += 1;
      leveled = true;
    }
    set({
      quests: get().quests.map((q) => (q.id === id ? { ...q, status: "done" } : q)),
      user: {
        ...user,
        level,
        xp,
        stats: { ...user.stats, [stat]: Math.min(100, user.stats[stat] + quest.statGain) },
      },
      ...(leveled ? { levelUpTo: level } : {}),
    });
  },
  dismissLevelUp: () => set({ levelUpTo: null }),
}));
