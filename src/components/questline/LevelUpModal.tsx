import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGame } from "@/store/game";

export function LevelUpModal() {
  const levelUpTo = useGame((s) => s.levelUpTo);
  const dismiss = useGame((s) => s.dismissLevelUp);

  useEffect(() => {
    if (levelUpTo === null) return;
    void import("canvas-confetti").then(({ default: confetti }) => {
      const colors = ["#a77bff", "#ff9a4d", "#3fd3c6", "#57d97a", "#ffd25e"];
      confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 }, colors });
      setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0 }, colors }), 250);
      setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1 }, colors }), 400);
    });
  }, [levelUpTo]);

  return (
    <AnimatePresence>
      {levelUpTo !== null && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-background/70 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div role="dialog" aria-label="Level up"
            className="mx-4 w-full max-w-sm rounded-3xl border border-xp/50 bg-card p-8 text-center shadow-2xl"
            initial={{ scale: 0.6, rotate: -4 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-xp">Level up!</p>
            <motion.div className="mx-auto my-5 grid size-28 place-items-center rounded-full border-4 border-xp font-display text-6xl font-bold text-xp glow"
              animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.4, repeat: Infinity }}>
              {levelUpTo}
            </motion.div>
            <p className="text-muted-foreground">Your hero grows stronger. New challenges await on your questline.</p>
            <button onClick={dismiss}
              className="mt-6 w-full rounded-2xl bg-primary px-4 py-3 font-display text-lg font-semibold text-primary-foreground transition hover:brightness-110">
              Onward!
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
