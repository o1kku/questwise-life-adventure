import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { Group, Mesh } from "three";
import { ROOM_TIERS, type Slot } from "@/data/mock";

// three.js materials can't read CSS oklch tokens, so the 3D palette mirrors them here.
const C = {
  cyan: "#3fe0ff", suit: "#13233a", learning: "#a066ff", body: "#ff8a3d",
  mind: "#3fe0c8", nutrition: "#4ade80", xp: "#7ee8ff", dim: "#3a4a60",
};

interface Props { equipped: Record<Slot, string | null>; balance: number }

function Glow({ color, intensity = 1.6 }: { color: string; intensity?: number }) {
  return <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />;
}
function Suit({ color = C.suit }: { color?: string }) {
  return <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} emissive={C.cyan} emissiveIntensity={0.08} />;
}

function Hero({ has }: { has: (id: string) => boolean }) {
  const ref = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const aura = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) ref.current.position.y = Math.sin(t * 1.4) * 0.08;
    if (core.current) core.current.scale.setScalar(1 + Math.sin(t * 4) * 0.15);
    if (aura.current) aura.current.scale.set(1, 1.5, 1).multiplyScalar(1 + Math.sin(t * 2) * 0.04);
  });
  const hoodie = has("hoodie");
  const torso = hoodie ? C.learning : C.suit;
  return (
    <group ref={ref}>
      {has("aura") && (
        <mesh ref={aura} position={[0, 0.2, 0]}>
          <sphereGeometry args={[1.05, 32, 32]} />
          <meshBasicMaterial color={C.mind} transparent opacity={0.16} depthWrite={false} />
        </mesh>
      )}
      {/* legs */}
      {[-0.17, 0.17].map((x) => (
        <group key={x}>
          <mesh position={[x, -0.75, 0]}><capsuleGeometry args={[0.11, 0.55, 6, 12]} /><Suit /></mesh>
          {has("sneakers") && (
            <mesh position={[x, -1.12, 0.06]}><boxGeometry args={[0.22, 0.12, 0.36]} /><meshStandardMaterial color={C.body} emissive={C.body} emissiveIntensity={0.4} /></mesh>
          )}
        </group>
      ))}
      {/* torso */}
      <mesh position={[0, 0.05, 0]}><capsuleGeometry args={[hoodie ? 0.36 : 0.32, 0.5, 8, 16]} /><Suit color={torso} /></mesh>
      <mesh ref={core} position={[0, 0.12, hoodie ? 0.36 : 0.32]}><sphereGeometry args={[0.07, 16, 16]} /><Glow color={C.cyan} intensity={3} /></mesh>
      {has("leaf") && (
        <mesh position={[0.2, 0.32, hoodie ? 0.33 : 0.29]} rotation={[0, 0, 0.6]} scale={[0.6, 1, 0.3]}>
          <sphereGeometry args={[0.07, 12, 12]} /><Glow color={C.nutrition} />
        </mesh>
      )}
      {/* arms */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.48, 0.05, 0]} rotation={[0, 0, s * 0.18]}>
          <capsuleGeometry args={[0.09, 0.55, 6, 12]} /><Suit color={torso} />
        </mesh>
      ))}
      {/* hand slot */}
      {has("laptop") ? (
        <group position={[0.62, -0.25, 0.3]} rotation={[-0.5, -0.4, 0]}>
          <mesh><boxGeometry args={[0.5, 0.32, 0.02]} /><Glow color={C.learning} intensity={1.2} /></mesh>
          <mesh position={[0, -0.17, 0.12]} rotation={[Math.PI / 2, 0, 0]}><boxGeometry args={[0.5, 0.25, 0.02]} /><Suit /></mesh>
        </group>
      ) : (
        <group position={[0.62, 0.1, 0.1]}>
          <mesh><cylinderGeometry args={[0.02, 0.02, 1.3, 8]} /><Glow color={C.cyan} intensity={0.8} /></mesh>
          <mesh position={[0, 0.72, 0]}><sphereGeometry args={[0.08, 16, 16]} /><Glow color={C.cyan} intensity={3} /></mesh>
        </group>
      )}
      {/* head */}
      <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.07, 0.07, 0.15, 12]} /><Suit /></mesh>
      <mesh position={[0, 0.88, 0]}><sphereGeometry args={[0.27, 32, 32]} /><Suit /></mesh>
      <mesh position={[0, 0.9, 0.2]}><boxGeometry args={[0.38, 0.1, 0.14]} /><Glow color={has("glasses") ? C.learning : C.cyan} intensity={2.4} /></mesh>
      {has("glasses") && (
        <mesh position={[-0.3, 1.08, 0]} rotation={[0, 0, 0.5]}><cylinderGeometry args={[0.012, 0.012, 0.3, 6]} /><Glow color={C.learning} /></mesh>
      )}
      {has("headband") && (
        <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.27, 0.035, 8, 32]} /><meshStandardMaterial color={C.body} emissive={C.body} emissiveIntensity={0.5} /></mesh>
      )}
    </group>
  );
}

function Satellites({ lit }: { lit: number }) {
  const ref = useRef<Group>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.4; });
  return (
    <group ref={ref} position={[0, 0.1, 0]}>
      {ROOM_TIERS.map((t, i) => {
        const a = (i / ROOM_TIERS.length) * Math.PI * 2;
        const on = i < lit;
        return (
          <mesh key={t.id} position={[Math.cos(a) * 1.5, Math.sin(a * 2) * 0.15, Math.sin(a) * 1.5]}>
            <sphereGeometry args={[on ? 0.06 : 0.035, 12, 12]} />
            {on ? <Glow color={C.xp} intensity={3} /> : <meshStandardMaterial color={C.dim} />}
          </mesh>
        );
      })}
    </group>
  );
}

export default function Avatar3D({ equipped, balance }: Props) {
  const ids = Object.values(equipped);
  const has = (id: string) => ids.includes(id);
  const lit = ROOM_TIERS.filter((t) => balance >= t.min).length;
  return (
    <div className="aspect-square w-full max-w-md cursor-grab active:cursor-grabbing" role="img"
      aria-label="Your hero as a 3D hologram. Drag to rotate.">
      <Canvas camera={{ position: [0, 0.3, 5.2], fov: 40 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[2, 3, 3]} intensity={30} color={C.cyan} />
        <pointLight position={[-3, 1, -2]} intensity={20} color={C.learning} />
        <Hero has={has} />
        <Satellites lit={lit} />
        {/* projector platform */}
        <mesh position={[0, -1.35, 0]}><cylinderGeometry args={[0.7, 0.8, 0.08, 48]} /><Suit /></mesh>
        <mesh position={[0, -1.3, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.75, 0.015, 8, 64]} /><Glow color={C.cyan} intensity={2.5} /></mesh>
        <mesh position={[0, -0.4, 0]}>
          <cylinderGeometry args={[0.75, 0.7, 1.8, 32, 1, true]} />
          <meshBasicMaterial color={C.cyan} transparent opacity={0.03 + balance / 2000} depthWrite={false} side={2} />
        </mesh>
        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.8}
          minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 1.7} target={[0, -0.1, 0]} />
      </Canvas>
    </div>
  );
}
