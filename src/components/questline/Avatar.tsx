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

export function Avatar({ level, equipped, balance }: Props) {
  const has = (id: string) => Object.values(equipped).includes(id);
  const decor = (id: string) => ROOM_TIERS.some((t) => t.id === id && balance >= t.min);
  const dim = Math.max(0, 0.75 - balance / 100);

  return (
    <div className="relative mx-auto w-full max-w-sm">
      <svg viewBox="0 0 320 240" className="w-full overflow-visible rounded-3xl" role="img" aria-label="Your hero in their room">
        {/* room */}
        <rect x="0" y="0" width="320" height="175" className="fill-secondary" />
        <rect x="0" y="175" width="320" height="65" className="fill-accent" />
        <line x1="0" y1="175" x2="320" y2="175" strokeWidth="3" className="stroke-background/40" />

        <AnimatePresence>
          {decor("window") && (
            <motion.g key="window" {...pop}>
              <rect x="215" y="25" width="70" height="60" rx="8" className="fill-xp/70" />
              <circle cx="262" cy="45" r="11" className="fill-primary" />
              <line x1="250" y1="25" x2="250" y2="85" strokeWidth="4" className="stroke-secondary" />
              <line x1="215" y1="55" x2="285" y2="55" strokeWidth="4" className="stroke-secondary" />
            </motion.g>
          )}
          {decor("poster") && (
            <motion.g key="poster" {...pop}>
              <rect x="30" y="30" width="44" height="56" rx="4" className="fill-learning/70" />
              <path d="M40 75 L52 48 L64 75 Z" className="fill-xp" />
            </motion.g>
          )}
          {decor("lamp") && (
            <motion.g key="lamp" {...pop}>
              <circle cx="275" cy="150" r="40" className="fill-xp/15" />
              <rect x="272" y="140" width="6" height="40" className="fill-muted-foreground" />
              <path d="M258 142 L292 142 L284 118 L266 118 Z" className="fill-xp" />
            </motion.g>
          )}
          {decor("plant") && (
            <motion.g key="plant" {...pop}>
              <rect x="30" y="165" width="28" height="24" rx="4" className="fill-body/80" />
              <ellipse cx="38" cy="155" rx="8" ry="16" className="fill-nutrition" />
              <ellipse cx="52" cy="152" rx="8" ry="18" className="fill-nutrition/80" />
            </motion.g>
          )}
          {decor("stars") && (
            <motion.g key="stars" {...pop}>
              {[20, 60, 100, 140, 180, 220, 260, 300].map((x, i) => (
                <motion.circle key={x} cx={x} cy={12 + (i % 2) * 6} r="3.5" className="fill-xp"
                  animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.15 }} />
              ))}
            </motion.g>
          )}
          {has("leaf") && (
            <motion.g key="leaf" {...pop}>
              <path d="M95 22 L135 22 L135 70 L115 60 L95 70 Z" className="fill-nutrition/30 stroke-nutrition" strokeWidth="2" />
              <path d="M115 30 Q128 42 115 54 Q102 42 115 30 Z" className="fill-nutrition" />
            </motion.g>
          )}
        </AnimatePresence>

        {/* dimness: brighter as stats get balanced */}
        <motion.rect x="0" y="0" width="320" height="240" className="pointer-events-none fill-background"
          animate={{ opacity: dim }} transition={{ duration: 1 }} />

        <AnimatePresence>
          {has("aura") && (
            <motion.ellipse key="aura" cx="160" cy="135" rx="70" ry="95" className="fill-mind/25 stroke-mind" strokeWidth="3"
              initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: [0.5, 1, 0.5], scale: 1 }} exit={{ opacity: 0 }}
              transition={{ opacity: { duration: 2.2, repeat: Infinity }, scale: { duration: 0.6 } }}
              style={{ transformBox: "fill-box", transformOrigin: "center", filter: "blur(1px)" }} />
          )}
        </AnimatePresence>

        {/* hero */}
        <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <g transform="translate(60 20)">
            <ellipse cx="100" cy="205" rx="50" ry="6" className="fill-background/50" />
            <path d="M60 110 Q100 95 140 110 L150 190 Q100 200 50 190 Z" className="fill-learning" />
            <rect x="68" y="110" width="64" height="75" rx="22" className="fill-mind" />
            <rect x="68" y="145" width="64" height="9" className="fill-xp" />
            <rect x="50" y="118" width="18" height="50" rx="9" className="fill-mind" />
            <rect x="132" y="118" width="18" height="50" rx="9" className="fill-mind" />
            <AnimatePresence>
              {has("hoodie") && (
                <motion.g key="hoodie" {...pop}>
                  <path d="M66 104 Q100 88 134 104 L134 110 L66 110 Z" className="fill-learning" />
                  <rect x="66" y="108" width="68" height="78" rx="22" className="fill-learning" />
                  <rect x="48" y="116" width="20" height="54" rx="10" className="fill-learning" />
                  <rect x="132" y="116" width="20" height="54" rx="10" className="fill-learning" />
                  <rect x="82" y="150" width="36" height="18" rx="6" className="fill-background/25" />
                  <line x1="92" y1="112" x2="92" y2="132" strokeWidth="3" className="stroke-primary-foreground/60" />
                  <line x1="108" y1="112" x2="108" y2="132" strokeWidth="3" className="stroke-primary-foreground/60" />
                </motion.g>
              )}
            </AnimatePresence>
            <rect x="76" y="178" width="18" height="22" rx="8" className="fill-muted" />
            <rect x="106" y="178" width="18" height="22" rx="8" className="fill-muted" />
            <AnimatePresence>
              {has("sneakers") && (
                <motion.g key="sneakers" {...pop}>
                  <path d="M70 196 Q70 188 82 190 L96 192 L96 204 L70 204 Z" className="fill-body" />
                  <path d="M104 192 L118 190 Q130 188 130 196 L130 204 L104 204 Z" className="fill-body" />
                  <rect x="70" y="201" width="26" height="4" rx="2" className="fill-foreground" />
                  <rect x="104" y="201" width="26" height="4" rx="2" className="fill-foreground" />
                </motion.g>
              )}
            </AnimatePresence>
            {/* hand slot */}
            <AnimatePresence mode="wait">
              {has("laptop") ? (
                <motion.g key="laptop" {...pop}>
                  <path d="M112 138 L158 128 L162 160 L116 170 Z" className="fill-muted-foreground" />
                  <path d="M116 142 L154 134 L157 156 L119 164 Z" className="fill-learning/70" />
                  <rect x="110" y="166" width="54" height="6" rx="3" transform="rotate(-12 137 169)" className="fill-foreground/80" />
                  <text x="128" y="155" className="fill-xp" fontSize="9" fontFamily="monospace">{"</>"}</text>
                </motion.g>
              ) : (
                <motion.g key="staff" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <rect x="150" y="70" width="6" height="120" rx="3" className="fill-body" />
                  <circle cx="153" cy="65" r="10" className="fill-xp" />
                </motion.g>
              )}
            </AnimatePresence>
            {/* head */}
            <circle cx="100" cy="78" r="34" className="fill-skin" />
            <circle cx="88" cy="80" r="4" className="fill-background" />
            <circle cx="112" cy="80" r="4" className="fill-background" />
            <path d="M90 93 Q100 101 110 93" strokeWidth="3" strokeLinecap="round" fill="none" className="stroke-background" />
            <circle cx="80" cy="90" r="5" className="fill-body/50" />
            <circle cx="120" cy="90" r="5" className="fill-body/50" />
            <path d="M62 62 Q100 -10 138 62 Z" className="fill-learning" />
            <rect x="58" y="56" width="84" height="10" rx="5" className="fill-xp" />
            <AnimatePresence mode="wait">
              {has("glasses") && (
                <motion.g key="glasses" {...pop}>
                  <circle cx="88" cy="80" r="9" fill="none" strokeWidth="3" className="stroke-foreground" />
                  <circle cx="112" cy="80" r="9" fill="none" strokeWidth="3" className="stroke-foreground" />
                  <line x1="97" y1="80" x2="103" y2="80" strokeWidth="3" className="stroke-foreground" />
                </motion.g>
              )}
              {has("headband") && (
                <motion.g key="headband" {...pop}>
                  <rect x="66" y="64" width="68" height="8" rx="4" className="fill-body" />
                  <path d="M66 68 L56 62 L58 76 Z" className="fill-body" />
                </motion.g>
              )}
            </AnimatePresence>
          </g>
        </motion.g>
      </svg>
      <div className="absolute right-3 top-3 grid size-14 place-items-center rounded-2xl border-2 border-xp bg-card font-display text-xp shadow-lg">
        <span className="text-[10px] font-semibold uppercase leading-none">Lvl</span>
        <span className="text-xl font-bold leading-none">{level}</span>
      </div>
    </div>
  );
}
