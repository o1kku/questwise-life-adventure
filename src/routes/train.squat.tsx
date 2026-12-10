import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Camera, ChevronLeft, Flag, RotateCcw } from "lucide-react";
import { usePoseLandmarker } from "@/hooks/usePoseLandmarker";
import { squatReward, useGame } from "@/store/game";

export const Route = createFileRoute("/train/squat")({
  head: () => ({
    meta: [
      { title: "Squat training — Questline" },
      { name: "description", content: "Camera-tracked squat session that counts your reps and earns VIT." },
      { property: "og:title", content: "Squat training — Questline" },
      { property: "og:description", content: "Camera-tracked squat session that counts your reps and earns VIT." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SquatSession,
});

function SquatSession() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { status, error, view, start, stop, resetReps } = usePoseLandmarker(videoRef);
  const logSquatSession = useGame((s) => s.logSquatSession);
  const navigate = useNavigate();
  const reward = squatReward(view.reps);

  const finish = () => {
    stop();
    const xp = logSquatSession(view.reps);
    if (xp > 0) toast.success(`Squat session logged: +${xp} XP`, { description: `+${reward.statGain} VIT` });
    void navigate({ to: "/" });
  };

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-6">
      <Link to="/paths" search={{ tab: "body" }} className="mb-3 inline-flex items-center gap-1 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Body questline
      </Link>
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-body">Strength · Training session</p>
      <h1 className="text-3xl font-bold text-glow text-body">Squats</h1>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="hud relative aspect-[4/3] overflow-hidden border-body/40 bg-background/60">
          <video ref={videoRef} playsInline muted className="size-full -scale-x-100 object-cover" />
          {status !== "running" && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center">
              <div>
                <p className="text-muted-foreground">Stand side-on, 2–3 m from the camera, with your whole body in view.</p>
                {error && <p className="mt-2 text-destructive">{error}</p>}
                <button onClick={() => void start()} disabled={status === "loading"}
                  className="mx-auto mt-4 flex items-center gap-2 rounded-sm bg-body px-5 py-3 font-display text-sm font-bold uppercase tracking-widest text-background disabled:opacity-60">
                  <Camera className="size-4" /> {status === "loading" ? "Starting…" : "Start camera"}
                </button>
              </div>
            </div>
          )}
          {status === "running" && view.cue && (
            <motion.p key={view.cue} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="hud absolute inset-x-6 bottom-4 py-2 text-center font-display text-lg font-bold text-body">
              {view.cue}
            </motion.p>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <section className="hud p-4 text-center" aria-label="Rep counter">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Reps</p>
            <motion.p key={view.reps} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="font-display text-6xl font-bold text-glow text-body">{view.reps}</motion.p>
            <p className="font-mono text-xs text-muted-foreground">+{reward.xp} XP · +{reward.statGain} VIT</p>
          </section>
          <section className="hud p-4">
            <div className="mb-1 flex justify-between font-mono text-[11px]">
              <span className="text-muted-foreground">Depth</span>
              <span>{view.knee !== null ? `${Math.round(view.knee)}° knee` : "—"}</span>
            </div>
            <div className="h-2 overflow-hidden bg-muted">
              <motion.div className="h-full bg-body text-body glow" animate={{ width: `${Math.min(100, Math.max(0, view.depthPct))}%` }} />
            </div>
            <p className="mt-2 font-mono text-[10px] text-muted-foreground">{view.visible ? "Tracking" : "Not tracking"}</p>
          </section>
          <button onClick={resetReps} className="hud flex items-center justify-center gap-2 py-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
            <RotateCcw className="size-3.5" /> Reset count
          </button>
          <button onClick={finish}
            className="flex items-center justify-center gap-2 rounded-sm bg-primary py-3 font-display text-sm font-bold uppercase tracking-widest text-primary-foreground glow">
            <Flag className="size-4" /> Finish session
          </button>
        </aside>
      </div>
    </div>
  );
}
