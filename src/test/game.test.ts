import { describe, it, expect, beforeEach } from "vitest";
import { useGame, xpToNext, unlockedFor, minStat, generateQuests, planWeek, nodeStatus } from "@/store/game";
import { SKILL_NODES } from "@/data/mock";
import { weekEvents, initialWeekQuests } from "@/data/mock";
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
  it("day summary counts xp across level-ups, stat changes and unlocks; new day has 5 quests", () => {
    const before = { user: useGame.getState().user, unlocked: useGame.getState().unlocked };
    ["q1", "q2", "q3", "q4", "q5"].forEach((id) => useGame.getState().completeQuest(id));
    useGame.getState().endDay(before);
    const s = useGame.getState();
    expect(s.daySummary?.xpGained).toBe(185);
    expect(s.daySummary?.levelsGained).toBe(1);
    expect(s.daySummary?.statChanges).toEqual({ INT: 9, VIT: 3, WIS: 3, NRG: 3 });
    expect(s.day).toBe(2);
    expect(s.quests).toHaveLength(5);
    expect(new Set(generateQuests(2).map((q) => q.path)).size).toBe(4);
    expect(new Set(generateQuests(2).map((q) => q.title)).size).toBe(5);
  });
  it("reset restores the initial state", () => {
    useGame.getState().completeQuest("q1");
    useGame.getState().reset();
    expect(useGame.getState().user).toEqual(mockUser);
    expect(useGame.getState().day).toBe(1);
  });
  it("AI plan adds 9 quests, most from the lowest-stat path, without overlaps", () => {
    const stats = { INT: 70, VIT: 60, WIS: 20, NRG: 50 };
    const { quests, message } = planWeek(stats, weekEvents, initialWeekQuests);
    expect(quests).toHaveLength(9);
    expect(quests.filter((q) => q.path === "mind")).toHaveLength(3);
    expect(message).toContain("WIS is lowest");
    const all = [...weekEvents, ...initialWeekQuests, ...quests];
    for (const a of quests) for (const b of all) {
      if (a === b || a.day !== b.day) continue;
      expect(a.startMin < b.startMin + b.durationMin && b.startMin < a.startMin + a.durationMin).toBe(false);
    }
  });
  it("skill nodes: locked until parents done and XP met; starting adds a quest; completing it completes the node", () => {
    useGame.getState().reset();
    const data = SKILL_NODES.find((x) => x.id === "py-data")!;
    const web = SKILL_NODES.find((x) => x.id === "py-web")!;
    expect(nodeStatus(data, ["py-basics"], 1600)).toBe("unlocked");
    expect(nodeStatus(data, ["py-basics"], 1400)).toBe("locked");
    expect(nodeStatus(web, ["py-basics"], 9999)).toBe("locked");
    expect(useGame.getState().startSkillQuest("py-web")).toBe(false);
    expect(useGame.getState().startSkillQuest("py-data")).toBe(true);
    expect(useGame.getState().startSkillQuest("py-data")).toBe(false);
    const q = useGame.getState().quests.find((x) => x.skillNodeId === "py-data")!;
    useGame.getState().completeQuest(q.id);
    expect(useGame.getState().completedNodes).toContain("py-data");
  });
});

import { squatReward } from "@/store/game";
describe("squat session reward", () => {
  it("gives 5 XP per rep and 1 VIT per 3 reps rounded up", () => {
    expect(squatReward(10)).toEqual({ xp: 50, statGain: 4 });
    expect(squatReward(0)).toEqual({ xp: 0, statGain: 0 });
  });
});
