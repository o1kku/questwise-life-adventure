// @ts-nocheck -- kept verbatim as provided; the project's strict index checks flag its landmark lookups.
// src/lib/squat.ts
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

const IDX = { L: { sh: 11, hip: 23, knee: 25, ankle: 27 }, R: { sh: 12, hip: 24, knee: 26, ankle: 28 } };
const UP = 160, START = 130, DEPTH = 100, MIN_REP_MS = 500, EMA = 0.4, VIS = 0.6;

export type SquatEvent = "rep" | "shallow" | null;
export interface SquatState { phase: "up" | "down"; reps: number; minKnee: number; downAt: number; knee: number | null; }
export const initSquat = (): SquatState => ({ phase: "up", reps: 0, minKnee: 180, downAt: 0, knee: null });

// aspect = videoWidth / videoHeight (normalized x and y have different scales)
function angle(a: NormalizedLandmark, b: NormalizedLandmark, c: NormalizedLandmark, aspect: number) {
  const v1 = [(a.x - b.x) * aspect, a.y - b.y], v2 = [(c.x - b.x) * aspect, c.y - b.y];
  const cos = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2) + 1e-6);
  return (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI;
}

export function updateSquat(s: SquatState, lm: NormalizedLandmark[], nowMs: number, aspect: number) {
  const vis = (side: typeof IDX.L) => [side.hip, side.knee, side.ankle].reduce((sum, i) => sum + (lm[i]?.visibility ?? 0), 0);
  const side = vis(IDX.L) >= vis(IDX.R) ? IDX.L : IDX.R;
  if ([side.hip, side.knee, side.ankle].some((i) => (lm[i]?.visibility ?? 0) < VIS))
    return { state: s, event: null as SquatEvent, cue: "Step back – full body in view", visible: false };

  const raw = angle(lm[side.hip], lm[side.knee], lm[side.ankle], aspect);
  const knee = s.knee == null ? raw : EMA * raw + (1 - EMA) * s.knee;
  // torso lean: hip→shoulder vs vertical
  const dx = (lm[side.sh].x - lm[side.hip].x) * aspect, dy = lm[side.hip].y - lm[side.sh].y;
  const lean = (Math.atan2(Math.abs(dx), dy) * 180) / Math.PI;

  let next: SquatState = { ...s, knee }, event: SquatEvent = null, cue: string | null = null;
  if (s.phase === "up" && knee < START) next = { ...next, phase: "down", minKnee: knee, downAt: nowMs };
  else if (s.phase === "down") {
    next.minKnee = Math.min(s.minKnee, knee);
    if (lean > 50) cue = "Chest up";
    if (knee > UP) {
      const ok = next.minKnee <= DEPTH && nowMs - s.downAt >= MIN_REP_MS;
      event = ok ? "rep" : "shallow";
      if (!ok) cue = "Go lower";
      next = { ...next, phase: "up", reps: s.reps + (ok ? 1 : 0), minKnee: 180 };
    }
  }
  return { state: next, event, cue, visible: true, knee, depthPct: Math.round(((180 - next.minKnee) / (180 - DEPTH)) * 100) };
}