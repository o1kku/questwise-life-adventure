import type { PathId } from "@/data/mock";

export const pathStyles: Record<PathId, { text: string; bg: string; soft: string; border: string }> = {
  learning: { text: "text-learning", bg: "bg-learning", soft: "bg-learning/15", border: "border-learning/40" },
  body: { text: "text-body", bg: "bg-body", soft: "bg-body/15", border: "border-body/40" },
  mind: { text: "text-mind", bg: "bg-mind", soft: "bg-mind/15", border: "border-mind/40" },
  nutrition: { text: "text-nutrition", bg: "bg-nutrition", soft: "bg-nutrition/15", border: "border-nutrition/40" },
};
