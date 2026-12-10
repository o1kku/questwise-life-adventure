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

export type Slot = "head" | "body" | "hand" | "aura" | "background";

export interface Item {
  id: string;
  name: string;
  slot: Slot;
  stat: StatId;
  threshold: number;
  emoji: string;
}

export const SLOTS: Slot[] = ["head", "body", "hand", "aura", "background"];

export const ITEMS: Item[] = [
  { id: "laptop", name: "Coder's Laptop", slot: "hand", stat: "INT", threshold: 30, emoji: "💻" },
  { id: "glasses", name: "Scholar Glasses", slot: "head", stat: "INT", threshold: 65, emoji: "👓" },
  { id: "hoodie", name: "Hacker Hoodie", slot: "body", stat: "INT", threshold: 75, emoji: "🧥" },
  { id: "sneakers", name: "Swift Sneakers", slot: "body", stat: "VIT", threshold: 40, emoji: "👟" },
  { id: "headband", name: "Sweat Headband", slot: "head", stat: "VIT", threshold: 48, emoji: "🎽" },
  { id: "aura", name: "Calm Teal Aura", slot: "aura", stat: "WIS", threshold: 55, emoji: "✨" },
  { id: "leaf", name: "Green Leaf Badge", slot: "background", stat: "NRG", threshold: 40, emoji: "🍃" },
];

/** Room decor appears as the lowest stat climbs. */
export const ROOM_TIERS = [
  { min: 30, id: "plant", label: "Potted plant" },
  { min: 40, id: "poster", label: "Quest poster" },
  { min: 50, id: "lamp", label: "Warm lamp" },
  { min: 60, id: "window", label: "Sunny window" },
  { min: 75, id: "stars", label: "Fairy lights" },
] as const;

/** Quest ideas used to generate each new day's quests. */
export const QUEST_POOL: Record<PathId, { title: string; durationMin: number }[]> = {
  learning: [
    { title: "Python exercise: dictionaries", durationMin: 25 },
    { title: "Watch a 20 min talk on system design", durationMin: 20 },
    { title: "Update your CV with a new skill", durationMin: 30 },
    { title: "Flashcards: 30 new words", durationMin: 15 },
  ],
  body: [
    { title: "20 min bodyweight workout", durationMin: 20 },
    { title: "Evening jog around the block", durationMin: 25 },
    { title: "Mobility & stretching flow", durationMin: 15 },
  ],
  mind: [
    { title: "Guided breathing session", durationMin: 10 },
    { title: "Journal three wins from today", durationMin: 10 },
    { title: "Screen-free tea break", durationMin: 15 },
  ],
  nutrition: [
    { title: "Drink 2L of water", durationMin: 5 },
    { title: "Cook a veggie-rich dinner", durationMin: 35 },
    { title: "Fruit instead of a sugary snack", durationMin: 5 },
  ],
};

export const NEW_DAY_SLOTS = ["08:30", "10:00", "12:30", "15:00", "18:30"];
export const SIM_START_MIN = 8 * 60;
export const SIM_END_MIN = 22 * 60;
