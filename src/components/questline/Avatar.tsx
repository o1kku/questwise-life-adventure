import { motion } from "motion/react";

export function Avatar({ level }: { level: number }) {
  return (
    <div className="relative mx-auto w-56">
      <div className="absolute inset-0 -z-10 rounded-full" style={{ background: "var(--gradient-hero)" }} />
      <motion.svg
        viewBox="0 0 200 220"
        className="w-full"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        role="img"
        aria-label="Your hero"
      >
        <ellipse cx="100" cy="210" rx="55" ry="7" className="fill-background/60" />
        {/* cape */}
        <path d="M60 110 Q100 95 140 110 L150 195 Q100 205 50 195 Z" className="fill-learning" />
        {/* body */}
        <rect x="68" y="110" width="64" height="75" rx="22" className="fill-mind" />
        <rect x="68" y="145" width="64" height="9" className="fill-xp" />
        <circle cx="100" cy="150" r="6" className="fill-primary-foreground" />
        {/* arms */}
        <rect x="50" y="118" width="18" height="50" rx="9" className="fill-mind" />
        <rect x="132" y="118" width="18" height="50" rx="9" className="fill-mind" />
        {/* staff */}
        <rect x="150" y="70" width="6" height="120" rx="3" className="fill-body" />
        <motion.circle cx="153" cy="65" r="10" className="fill-xp"
          animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 1.8, repeat: Infinity }} />
        {/* legs */}
        <rect x="76" y="178" width="18" height="24" rx="8" className="fill-secondary" />
        <rect x="106" y="178" width="18" height="24" rx="8" className="fill-secondary" />
        {/* head */}
        <circle cx="100" cy="78" r="34" className="fill-skin" />
        <circle cx="88" cy="80" r="4" className="fill-background" />
        <circle cx="112" cy="80" r="4" className="fill-background" />
        <path d="M90 93 Q100 101 110 93" strokeWidth="3" strokeLinecap="round" fill="none" className="stroke-background" />
        <circle cx="80" cy="90" r="5" className="fill-body/50" />
        <circle cx="120" cy="90" r="5" className="fill-body/50" />
        {/* hat */}
        <path d="M62 62 Q100 -10 138 62 Z" className="fill-learning" />
        <rect x="58" y="56" width="84" height="10" rx="5" className="fill-xp" />
      </motion.svg>
      <div className="absolute right-2 top-4 grid size-14 place-items-center rounded-2xl border-2 border-xp bg-card font-display text-xp shadow-lg">
        <span className="text-[10px] font-semibold uppercase leading-none">Lvl</span>
        <span className="text-xl font-bold leading-none">{level}</span>
      </div>
    </div>
  );
}
