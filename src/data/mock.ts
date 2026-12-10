export type PathId = "learning" | "body" | "mind" | "nutrition";
export type StatId = "INT" | "VIT" | "WIS" | "NRG";

export interface User {
  name: string;
  title: string;
  level: number;
  xp: number;
  stats: Record<StatId, number>;
}

export interface Quest {
  id: string;
  title: string;
  path: PathId;
  durationMin: number;
  xp: number;
  statGain: number;
  scheduledAt: string; // "HH:MM"
  status: "todo" | "done";
}

export const PATHS: Record<PathId, { label: string; stat: StatId; statName: string }> = {
  learning: { label: "Learning", stat: "INT", statName: "Intellect" },
  body: { label: "Body", stat: "VIT", statName: "Vitality" },
  mind: { label: "Mind", stat: "WIS", statName: "Wisdom" },
  nutrition: { label: "Nutrition", stat: "NRG", statName: "Energy" },
};

export const STAT_PATH: Record<StatId, PathId> = {
  INT: "learning",
  VIT: "body",
  WIS: "mind",
  NRG: "nutrition",
};

export const mockUser: User = {
  name: "Oliver",
  title: "Apprentice Pathfinder",
  level: 4,
  xp: 720,
  stats: { INT: 62, VIT: 45, WIS: 53, NRG: 38 },
};

export const mockQuests: Quest[] = [
  { id: "q1", title: "Morning stretch routine", path: "body", durationMin: 15, xp: 30, statGain: 3, scheduledAt: "07:30", status: "todo" },
  { id: "q2", title: "Read one chapter of Atomic Habits", path: "learning", durationMin: 30, xp: 45, statGain: 4, scheduledAt: "09:00", status: "todo" },
  { id: "q3", title: "Prep a protein-packed lunch", path: "nutrition", durationMin: 20, xp: 35, statGain: 3, scheduledAt: "12:00", status: "todo" },
  { id: "q4", title: "Python exercise: list comprehensions", path: "learning", durationMin: 25, xp: 50, statGain: 5, scheduledAt: "14:00", status: "todo" },
  { id: "q5", title: "10 min mindful walk", path: "mind", durationMin: 10, xp: 25, statGain: 3, scheduledAt: "14:30", status: "todo" },
];

export const companion = {
  name: "Pip",
  message:
    "You have a 40 min gap at 14:00. I added a 25 min Python exercise and a 10 min walk. Small steps, big levels!",
};
