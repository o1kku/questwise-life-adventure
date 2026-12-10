import { AnimatePresence, motion } from "motion/react";
import { ROOM_TIERS, type Slot } from "@/data/mock";

interface Props {
  level: number;
  equipped: Record<Slot, string | null>;
  balance: number; // lowest stat 0–100
}

const pop = {
  initial: { scale: 0, opacity: 0 },
  animate: { scale: [0, 1.25, 1], opacity: 1 },
  exit: { scale: 0, opacity: 0 },
  transition: { duration: 0.6 },
  style: { transformBox: "fill-box" as const, transformOrigin: "center" },
};

/** Holographic hero floating above a projector. Orbiting satellites = balance tiers reached. */
export function Avatar({ level, equipped, balance }: Props) {
  const has = (id: string) => Object.values(equipped).includes(id);
  const tiers = ROOM_TIERS.filter((t) => balance >= t.min).length;
  const power = 0.35 + (balance / 100) * 0.65;

  return (
    <div className="relative mx-auto w-full max-w-md">
      <svg viewBox="0 0 320 320" className="w-full overflow-visible" role="img" aria-label="Your hero, floating as a hologram">
        <defs>
          <radialGradient id="beam" cx="50%" cy="100%" r="80%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* projector beam + platform */}
        <motion.path d="M110 290 L60 40 L260 40 L210 290 Z" fill="url(#beam)" animate={{ opacity: [power * 0.5, power, power * 0.5] }} transition={{ duration: 3, repeat: Infinity }} />
        <ellipse cx="160" cy="292" rx="70" ry="12" fill="none" strokeWidth="2" className="stroke-primary/70" />
        <motion.ellipse cx="160" cy="292" rx="95" ry="17" fill="none" strokeWidth="1.5" strokeDasharray="4 10" className="stroke-primary/50"
          animate={{ strokeDashoffset: [0, -56] }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} />
        <ellipse cx="160" cy="292" rx="40" ry="6" className="fill-primary/40" />

        {/* orbit ring + satellites per balance tier */}
        <ellipse cx="160" cy="165" rx="135" ry="38" fill="none" strokeWidth="1" strokeDasharray="2 6" className="stroke-primary/30" />
        {ROOM_TIERS.map((t, i) => {
          const lit = i < tiers;
          const offset = i / ROOM_TIERS.length;
          return (
            <motion.circle key={t.id} r={lit ? 4.5 : 2.5} className={lit ? "fill-xp" : "fill-muted-foreground/40"}
              style={{ filter: lit ? "drop-shadow(0 0 6px var(--xp))" : undefined }}
              animate={{
                cx: Array.from({ length: 9 }, (_, k) => 160 + 135 * Math.cos(2 * Math.PI * (offset + k / 8))),
                cy: Array.from({ length: 9 }, (_, k) => 165 + 38 * Math.sin(2 * Math.PI * (offset + k / 8))),
              }}
              transition={{ duration: 14, repeat: Infinity, ease: "linear" }} />
          );
        })}

        <AnimatePresence>
          {has("aura") && (
            <motion.ellipse key="aura" cx="160" cy="160" rx="72" ry="118" className="fill-mind/15 stroke-mind" strokeWidth="2"
              initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: [0.4, 1, 0.4], scale: 1 }} exit={{ opacity: 0 }}
              transition={{ opacity: { duration: 2.2, repeat: Infinity }, scale: { duration: 0.6 } }}
              style={{ transformBox: "fill-box", transformOrigin: "center", filter: "drop-shadow(0 0 12px var(--mind))" }} />
          )}
        </AnimatePresence>

        {/* hero */}
        <motion.g animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          style={{ filter: "drop-shadow(0 0 8px color-mix(in oklab, var(--primary) 60%, transparent))" }}>
          {/* legs */}
          <path d="M140 200 L136 262 L150 262 L156 205 Z" className="fill-secondary stroke-primary/70" strokeWidth="1.5" />
          <path d="M180 200 L184 262 L170 262 L164 205 Z" className="fill-secondary stroke-primary/70" strokeWidth="1.5" />
          <AnimatePresence>
            {has("sneakers") && (
              <motion.g key="sneakers" {...pop}>
                <path d="M132 254 L152 254 L154 268 L128 268 Z" className="fill-body" />
                <path d="M168 254 L188 254 L192 268 L166 268 Z" className="fill-body" />
                <rect x="128" y="265" width="26" height="3" className="fill-foreground" />
                <rect x="166" y="265" width="26" height="3" className="fill-foreground" />
              </motion.g>
            )}
          </AnimatePresence>
          {/* torso + arms */}
          <path d="M128 112 L192 112 L200 150 L186 206 L134 206 L120 150 Z" className="fill-secondary stroke-primary" strokeWidth="1.5" />
          <path d="M146 130 L174 130 L170 170 L150 170 Z" className="fill-primary/20 stroke-primary/60" strokeWidth="1" />
          <motion.circle cx="160" cy="146" r="6" className="fill-primary" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.6, repeat: Infinity }} />
          <path d="M124 116 L108 168 L118 172 L134 126 Z" className="fill-secondary stroke-primary/70" strokeWidth="1.5" />
          <path d="M196 116 L212 168 L202 172 L186 126 Z" className="fill-secondary stroke-primary/70" strokeWidth="1.5" />
          <AnimatePresence>
            {has("hoodie") && (
              <motion.g key="hoodie" {...pop}>
                <path d="M126 110 L194 110 L202 150 L188 208 L132 208 L118 150 Z" className="fill-learning/85 stroke-learning" strokeWidth="1.5" />
                <path d="M122 114 L106 168 L118 173 L134 124 Z M198 114 L214 168 L202 173 L186 124 Z" className="fill-learning/85" />
                <path d="M160 112 L160 206" strokeWidth="1.5" className="stroke-foreground/40" />
                <motion.circle cx="160" cy="146" r="6" className="fill-primary" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.6, repeat: Infinity }} />
              </motion.g>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {has("leaf") && (
              <motion.g key="leaf" {...pop}>
                <path d="M178 122 L192 122 L192 138 L185 134 L178 138 Z" className="fill-nutrition/30 stroke-nutrition" strokeWidth="1.5" />
                <path d="M185 124 Q190 129 185 134 Q180 129 185 124 Z" className="fill-nutrition" />
              </motion.g>
            )}
          </AnimatePresence>
          {/* hand slot */}
          <AnimatePresence mode="wait">
            {has("laptop") ? (
              <motion.g key="laptop" {...pop}>
                <path d="M200 150 L248 138 L252 170 L204 182 Z" className="fill-learning/25 stroke-learning" strokeWidth="1.5" />
                <text x="214" y="166" className="fill-learning" fontSize="11" fontFamily="var(--font-mono)">{"</>"}</text>
              </motion.g>
            ) : (
              <motion.g key="rod" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <rect x="208" y="90" width="3" height="110" className="fill-primary/70" />
                <motion.circle cx="209.5" cy="86" r="6" className="fill-primary" animate={{ r: [5, 7, 5] }} transition={{ duration: 1.4, repeat: Infinity }} />
              </motion.g>
            )}
          </AnimatePresence>
          {/* head: helmet + visor */}
          <rect x="152" y="98" width="16" height="14" className="fill-secondary stroke-primary/60" strokeWidth="1" />
          <path d="M136 64 Q160 44 184 64 L186 92 Q160 106 134 92 Z" className="fill-secondary stroke-primary" strokeWidth="1.5" />
          <path d="M140 72 L180 72 L178 84 L142 84 Z" className={has("glasses") ? "fill-learning" : "fill-primary"} />
          <motion.rect x="142" y="76" width="10" height="3" className="fill-foreground" animate={{ x: [142, 168, 142] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} />
          <AnimatePresence mode="wait">
            {has("glasses") && (
              <motion.g key="glasses" {...pop}>
                <line x1="140" y1="72" x2="128" y2="66" strokeWidth="2" className="stroke-learning" />
                <circle cx="127" cy="65" r="3" className="fill-learning" />
              </motion.g>
            )}
            {has("headband") && (
              <motion.g key="headband" {...pop}>
                <rect x="135" y="60" width="50" height="6" className="fill-body" />
                <path d="M135 63 L122 56 L124 70 Z" className="fill-body" />
              </motion.g>
            )}
          </AnimatePresence>
        </motion.g>

        {/* scanline sweep */}
        <motion.rect x="90" width="140" height="2" className="fill-primary/40" animate={{ y: [40, 280, 40] }} transition={{ duration: 5, repeat: Infinity, ease: "linear" }} />
      </svg>
      <div className="hud absolute left-1/2 top-0 -translate-x-1/2 px-4 py-1 text-center font-display text-primary">
        <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Level </span>
        <span className="text-lg font-bold text-glow">{level}</span>
      </div>
    </div>
  );
}
