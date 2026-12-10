import { describe, it, expect, beforeEach } from "vitest";
import { useGame, xpToNext, unlockedFor, minStat } from "@/store/game";
import { mockUser, mockQuests } from "@/data/mock";

describe("game rules", () => {
  beforeEach(() => useGame.setState({ user: mockUser, quests: mockQuests, levelUpTo: null, unlocked: unlockedFor(mockUser.stats), newUnlocks: [] }));
  it("xp to next level is round(100 * level^1.5)", () => {
    expect(xpToNext(1)).toBe(100);
    expect(xpToNext(4)).toBe(800);
    expect(xpToNext(5)).toBe(1118);
  });
  it("completing a quest adds xp and raises the matching stat", () => {
    useGame.getState().completeQuest("q1");
    const { user } = useGame.getState();
    expect(user.xp).toBe(750);
    expect(user.stats.VIT).toBe(48);
  });
  it("crossing the threshold levels up and carries over xp", () => {
    useGame.getState().completeQuest("q4"); // 770
    useGame.getState().completeQuest("q2"); // 815 -> lvl 5, 15
    const s = useGame.getState();
    expect(s.user.level).toBe(5);
    expect(s.user.xp).toBe(15);
    expect(s.levelUpTo).toBe(5);
  });
  it("items unlock at stat thresholds and auto-equip", () => {
    expect(unlockedFor(mockUser.stats)).toContain("laptop"); // INT 62 >= 30
    expect(unlockedFor(mockUser.stats)).not.toContain("headband");
    useGame.getState().completeQuest("q1"); // VIT 45 -> 48
    const s = useGame.getState();
    expect(s.unlocked).toContain("headband");
    expect(s.equipped.head).toBe("headband");
    expect(s.newUnlocks.map((i) => i.id)).toEqual(["headband"]);
  });
  it("room is based on the lowest stat", () => {
    expect(minStat({ INT: 80, VIT: 20, WIS: 50, NRG: 60 })).toBe(20);
  });
});
