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
  skillNodeId?: string;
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

// ---------- Calendar ----------
export const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const CAL_START_MIN = 7 * 60;
export const CAL_END_MIN = 22 * 60;
export const CAL_SLOT_MIN = 30;

export interface CalEvent {
  id: string;
  day: number; // 0 = Mon
  startMin: number;
  durationMin: number;
  title: string;
  kind: "lecture" | "work" | "gym" | "social";
}

export interface CalQuest {
  id: string;
  day: number;
  startMin: number;
  durationMin: number;
  title: string;
  path: PathId;
  byAi: boolean;
}

const h = (t: string) => {
  const [hh, mm] = t.split(":").map(Number);
  return (hh ?? 0) * 60 + (mm ?? 0);
};

export const weekEvents: CalEvent[] = [
  { id: "e1", day: 0, startMin: h("09:00"), durationMin: 120, title: "Biology lecture", kind: "lecture" },
  { id: "e2", day: 0, startMin: h("14:00"), durationMin: 180, title: "Part-time work", kind: "work" },
  { id: "e3", day: 1, startMin: h("10:00"), durationMin: 90, title: "Psychology lecture", kind: "lecture" },
  { id: "e4", day: 1, startMin: h("18:00"), durationMin: 60, title: "Gym class", kind: "gym" },
  { id: "e5", day: 2, startMin: h("08:00"), durationMin: 240, title: "Part-time work", kind: "work" },
  { id: "e6", day: 2, startMin: h("19:00"), durationMin: 120, title: "Dinner with friends", kind: "social" },
  { id: "e7", day: 3, startMin: h("09:00"), durationMin: 120, title: "Coding lab", kind: "lecture" },
  { id: "e8", day: 3, startMin: h("13:00"), durationMin: 90, title: "Biology seminar", kind: "lecture" },
  { id: "e9", day: 4, startMin: h("10:00"), durationMin: 180, title: "Part-time work", kind: "work" },
  { id: "e10", day: 4, startMin: h("20:00"), durationMin: 120, title: "Movie night", kind: "social" },
  { id: "e11", day: 5, startMin: h("11:00"), durationMin: 90, title: "Gym: legs day", kind: "gym" },
  { id: "e12", day: 5, startMin: h("15:00"), durationMin: 180, title: "Board game café", kind: "social" },
  { id: "e13", day: 6, startMin: h("12:00"), durationMin: 120, title: "Family lunch", kind: "social" },
];

export const initialWeekQuests: CalQuest[] = [
  { id: "wq1", day: 0, startMin: h("07:30"), durationMin: 30, title: "Morning stretch", path: "body", byAi: false },
  { id: "wq2", day: 1, startMin: h("13:00"), durationMin: 60, title: "Python practice", path: "learning", byAi: false },
  { id: "wq3", day: 3, startMin: h("17:00"), durationMin: 30, title: "Meal prep", path: "nutrition", byAi: false },
];

/** What the AI plans per path; durations are multiples of 30 min. */
export const PLAN_TEMPLATES: Record<PathId, { title: string; durationMin: number; plural: string }> = {
  learning: { title: "Study sprint", durationMin: 60, plural: "study sprints" },
  body: { title: "Workout", durationMin: 30, plural: "workouts" },
  mind: { title: "Mindfulness", durationMin: 30, plural: "mindfulness sessions" },
  nutrition: { title: "Healthy meal prep", durationMin: 30, plural: "healthy meal preps" },
};

export const PREFERRED_TIMES = ["07:30", "12:30", "17:00", "19:30", "08:00", "16:00", "21:00"].map(h);

// ---------- Insights (last 14 days) ----------
export interface DayMetrics {
  date: string;
  sleep: number;
  steps: number;
  focus: number;
  Coding: number;
  Biology: number;
  Psychology: number;
}

export const insights14: DayMetrics[] = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(2026, 10, 27 + i);
  const w = d.getDay();
  const weekend = w === 0 || w === 6;
  return {
    date: `${d.getDate()}/${d.getMonth() + 1}`,
    sleep: Math.round((6.4 + ((i * 7) % 5) * 0.4 + (weekend ? 0.8 : 0)) * 10) / 10,
    steps: 5200 + ((i * 1733) % 5200) + (weekend ? 2500 : 0),
    focus: weekend ? 40 + ((i * 13) % 30) : 90 + ((i * 37) % 90),
    Coding: weekend ? 0.5 : 1 + ((i * 3) % 4) * 0.5,
    Biology: weekend ? 0.5 : 0.5 + ((i * 5) % 3) * 0.5,
    Psychology: weekend ? 0 : ((i * 2) % 3) * 0.5 + 0.5,
  };
});

// ---------- Skill trees ----------
export interface SkillNode {
  id: string;
  path: PathId;
  branch: string;
  tier: number; // 0 = root of the branch
  title: string;
  description: string;
  xpRequired: number; // lifetime XP needed to unlock
  reward: string;
  parents: string[];
  quest: { title: string; durationMin: number; xp: number; statGain: number };
}

export const SKILL_BRANCHES: Record<PathId, string[]> = {
  learning: ["Coding", "Biology", "Psychology"],
  body: ["Strength", "Cardio"],
  mind: ["Calm", "Focus"],
  nutrition: ["Hydration", "Cooking"],
};

const n = (
  id: string, path: PathId, branch: string, tier: number, title: string, description: string,
  reward: string, parents: string[], durationMin: number,
): SkillNode => ({
  id, path, branch, tier, title, description, reward, parents,
  xpRequired: [0, 1500, 2000, 2600][tier] ?? 3000,
  quest: { title: `Skill quest: ${title}`, durationMin, xp: 30 + durationMin, statGain: 3 + tier },
});

export const SKILL_NODES: SkillNode[] = [
  n("py-basics", "learning", "Coding", 0, "Python basics", "Variables, loops and functions: your first spells.", "🐍 Python Pin", [], 25),
  n("py-data", "learning", "Coding", 1, "Data structures", "Lists, dicts and sets for organizing your loot.", "📦 Data Satchel", ["py-basics"], 30),
  n("py-web", "learning", "Coding", 2, "Build a web app", "Ship a tiny Flask app to the world.", "🌐 Web Weaver Cape", ["py-data"], 45),
  n("py-ml", "learning", "Coding", 3, "Intro to ML", "Train your first model on real data.", "🤖 Robo Companion", ["py-web"], 60),
  n("bio-cell", "learning", "Biology", 0, "The cell", "Organelles, membranes and the machinery of life.", "🔬 Pocket Microscope", [], 25),
  n("bio-gen", "learning", "Biology", 1, "Genetics", "DNA, genes and how traits are inherited.", "🧬 Helix Charm", ["bio-cell"], 30),
  n("bio-eco", "learning", "Biology", 2, "Ecosystems", "How energy flows through living systems.", "🌿 Grove Crown", ["bio-gen"], 40),
  n("psy-mind", "learning", "Psychology", 0, "How we think", "Attention, memory and cognitive biases.", "🧠 Thinking Cap", [], 25),
  n("psy-habit", "learning", "Psychology", 1, "Habit science", "Cue, routine, reward: hack your own loops.", "🔁 Loop Ring", ["psy-mind"], 30),
  n("psy-social", "learning", "Psychology", 2, "Social psychology", "Why groups behave the way they do.", "🤝 Ally Banner", ["psy-habit"], 40),
  n("str-core", "body", "Strength", 0, "Core foundations", "Planks and bridges for a solid base.", "🛡️ Core Shield", [], 15),
  n("str-push", "body", "Strength", 1, "Push-up path", "Build up to 20 clean push-ups.", "💪 Iron Bracers", ["str-core"], 20),
  n("str-full", "body", "Strength", 2, "Full-body circuit", "A 30 min strength circuit.", "🏋️ Titan Belt", ["str-push"], 30),
  n("car-walk", "body", "Cardio", 0, "Daily walks", "10k steps as a habit.", "👣 Trail Boots", [], 30),
  n("car-run", "body", "Cardio", 1, "Couch to 5K", "Your first continuous 5 km run.", "🏃 Wind Sneakers", ["car-walk"], 30),
  n("car-hiit", "body", "Cardio", 2, "HIIT sprints", "Short, sharp intervals.", "⚡ Lightning Band", ["car-run"], 20),
  n("calm-breath", "mind", "Calm", 0, "Box breathing", "4-4-4-4 breathing for instant calm.", "🫧 Bubble Aura", [], 10),
  n("calm-med", "mind", "Calm", 1, "Daily meditation", "Ten quiet minutes, every day.", "🪷 Lotus Seat", ["calm-breath"], 10),
  n("calm-journal", "mind", "Calm", 2, "Reflective journaling", "Turn days into lessons.", "📔 Sage Journal", ["calm-med"], 15),
  n("foc-pomo", "mind", "Focus", 0, "Pomodoro", "25 min focus, 5 min rest.", "🍅 Tomato Timer", [], 25),
  n("foc-deep", "mind", "Focus", 1, "Deep work block", "90 minutes, no notifications.", "🎧 Focus Headphones", ["foc-pomo"], 90),
  n("foc-digital", "mind", "Focus", 2, "Digital detox", "A screen-free evening.", "📵 Quiet Charm", ["foc-deep"], 60),
  n("hyd-water", "nutrition", "Hydration", 0, "2L a day", "Keep your water flask full.", "💧 Crystal Flask", [], 5),
  n("hyd-tea", "nutrition", "Hydration", 1, "Swap soda for tea", "A week of fizz-free days.", "🍵 Tea Talisman", ["hyd-water"], 5),
  n("cook-veg", "nutrition", "Cooking", 0, "Veggie basics", "Three vegetables you can cook well.", "🥕 Carrot Blade", [], 30),
  n("cook-prep", "nutrition", "Cooking", 1, "Meal prep Sunday", "Cook once, eat well all week.", "🍱 Bento Box", ["cook-veg"], 60),
  n("cook-chef", "nutrition", "Cooking", 2, "Home chef", "A balanced three-course dinner.", "👨‍🍳 Chef's Hat", ["cook-prep"], 90),
];

export const initialCompletedNodes = ["py-basics", "bio-cell", "str-core", "calm-breath"];
