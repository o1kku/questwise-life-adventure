import { motion } from "motion/react";
import { Lock } from "lucide-react";
import { ITEMS, PATHS, STAT_PATH } from "@/data/mock";
import { useGame } from "@/store/game";
import { pathStyles } from "./pathStyles";

export function Inventory() {
  const { unlocked, equipped, user, equip } = useGame();
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-bold">Inventory</h2>
        <span className="text-sm text-muted-foreground">{unlocked.length}/{ITEMS.length} found</span>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {ITEMS.map((item) => {
          const isUnlocked = unlocked.includes(item.id);
          const isOn = equipped[item.slot] === item.id;
          const s = pathStyles[STAT_PATH[item.stat]];
          return (
            <li key={item.id}>
              <motion.button
                layout
                disabled={!isUnlocked}
                onClick={() => equip(item.id)}
                aria-label={isUnlocked ? `${isOn ? "Unequip" : "Equip"} ${item.name}` : `${item.name} locked`}
                whileHover={isUnlocked ? { scale: 1.04 } : {}}
                className={`relative w-full rounded-2xl border p-3 text-left transition ${isUnlocked ? `${s.border} ${s.soft}` : "border-border bg-muted/40 opacity-60"} ${isOn ? "ring-2 ring-xp" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-2xl ${isUnlocked ? "" : "grayscale"}`}>{item.emoji}</span>
                  {!isUnlocked && <Lock className="size-4 text-muted-foreground" />}
                  {isOn && <span className="rounded-full bg-xp px-2 text-[10px] font-bold uppercase text-primary-foreground">On</span>}
                </div>
                <p className="mt-1 truncate text-sm font-bold">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  <span className="capitalize">{item.slot}</span> ·{" "}
                  {isUnlocked ? <span className={s.text}>{PATHS[STAT_PATH[item.stat]].label}</span>
                    : <span>{item.stat} {user.stats[item.stat]}/{item.threshold}</span>}
                </p>
              </motion.button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
