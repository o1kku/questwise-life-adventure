import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { ROOM_TIERS, type Slot } from "@/data/mock";

// three.js can't read CSS oklch tokens, so the 3D palette mirrors them here.
const C = {
  cyan: "#3fe0ff", plate: "#8fdcff", dark: "#2a6fa0", learning: "#a066ff", body: "#ff8a3d",
  mind: "#3fe0c8", nutrition: "#4ade80", xp: "#d6f6ff", dim: "#3a4a60",
};

interface Props { equipped: Record<Slot, string | null>; balance: number }
interface Part { g: THREE.BufferGeometry; color: string; pos: [number, number, number]; rot?: [number, number, number]; eq?: boolean }

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt: number, rb: number, h: number, seg = 6) => new THREE.CylinderGeometry(rt, rb, h, seg);

/** Angular armored hero built from boxes and low-poly prisms; particles are sampled from these surfaces. */
function buildParts(has: (id: string) => boolean): Part[] {
  const hoodie = has("hoodie");
  const suit = hoodie ? C.learning : C.dark;
  const p: Part[] = [
    // helmet
    { g: box(0.42, 0.4, 0.42), color: C.plate, pos: [0, 0.92, 0] },
    { g: box(0.34, 0.12, 0.36), color: C.plate, pos: [0, 0.7, 0.02] }, // jaw
    { g: box(0.36, 0.09, 0.06), color: has("glasses") ? C.learning : C.cyan, pos: [0, 0.93, 0.22], eq: has("glasses") }, // visor
    { g: box(0.06, 0.18, 0.2), color: C.cyan, pos: [0.24, 0.9, 0] },
    { g: box(0.06, 0.18, 0.2), color: C.cyan, pos: [-0.24, 0.9, 0] },
    { g: cyl(0.08, 0.1, 0.12), color: C.dark, pos: [0, 0.6, 0] }, // neck
    // torso
    { g: cyl(0.36, 0.26, 0.5, 6), color: suit, pos: [0, 0.3, 0] },
    { g: box(0.44, 0.26, 0.1), color: C.plate, pos: [0, 0.38, 0.2], rot: [-0.15, 0, 0] }, // chest plate
    { g: box(0.12, 0.12, 0.05), color: C.cyan, pos: [0, 0.3, 0.27] }, // core
    { g: box(0.3, 0.07, 0.24), color: C.dark, pos: [0, 0.0, 0.0] },
    { g: box(0.3, 0.07, 0.24), color: C.dark, pos: [0, -0.09, 0.0] },
    { g: box(0.42, 0.08, 0.3), color: C.cyan, pos: [0, -0.2, 0] }, // belt
    { g: box(0.36, 0.34, 0.14), color: C.dark, pos: [0, 0.32, -0.24] }, // backpack
    // pelvis + legs
    { g: box(0.36, 0.14, 0.26), color: suit, pos: [0, -0.3, 0] },
  ];
  for (const s of [-1, 1]) {
    p.push(
      { g: box(0.24, 0.12, 0.3), color: C.plate, pos: [s * 0.42, 0.52, 0], rot: [0, 0, s * -0.35] }, // shoulder pad
      { g: box(0.13, 0.32, 0.14), color: suit, pos: [s * 0.46, 0.28, 0], rot: [0, 0, s * 0.12] },
      { g: box(0.15, 0.3, 0.16), color: C.plate, pos: [s * 0.5, -0.05, 0.03], rot: [0, 0, s * 0.08] }, // forearm
      { g: box(0.13, 0.12, 0.13), color: C.cyan, pos: [s * 0.52, -0.26, 0.04] }, // glove
      { g: box(0.17, 0.4, 0.2), color: suit, pos: [s * 0.13, -0.58, 0] }, // thigh
      { g: box(0.16, 0.1, 0.06), color: C.plate, pos: [s * 0.13, -0.82, 0.1] }, // knee
      { g: box(0.15, 0.38, 0.17), color: C.plate, pos: [s * 0.13, -1.02, 0] }, // shin
      { g: box(0.18, 0.1, 0.3), color: has("sneakers") ? C.body : C.dark, pos: [s * 0.13, -1.25, 0.05], eq: has("sneakers") }, // boot
    );
  }
  if (has("headband")) p.push({ g: box(0.56, 0.08, 0.56), color: C.body, pos: [0, 1.0, 0], eq: true });
  if (has("glasses")) p.push({ g: box(0.02, 0.26, 0.02), color: C.learning, pos: [-0.27, 1.12, 0], rot: [0, 0, 0.4], eq: true });
  if (has("leaf")) p.push({ g: box(0.13, 0.2, 0.05), color: C.nutrition, pos: [0.17, 0.46, 0.29], rot: [0, 0, 0.6], eq: true });
  if (has("laptop")) {
    p.push({ g: box(0.5, 0.32, 0.02), color: C.learning, pos: [0.66, -0.12, 0.3], rot: [-0.4, -0.5, 0], eq: true });
    p.push({ g: box(0.5, 0.02, 0.28), color: C.plate, pos: [0.62, -0.3, 0.38], rot: [0, -0.5, 0], eq: true });
  } else {
    p.push({ g: cyl(0.02, 0.02, 1.4, 5), color: C.cyan, pos: [0.56, 0.1, 0.12] });
    p.push({ g: new THREE.OctahedronGeometry(0.09), color: C.xp, pos: [0.56, 0.86, 0.12] });
  }
  if (has("hoodie")) p.push({ g: box(0.5, 0.34, 0.24), color: C.learning, pos: [0, 0.95, -0.34], rot: [0.35, 0, 0], eq: true }); // hood
  return p;
}

const COUNT = 13000;
const EQ_WEIGHT = 3.5; // equipment parts are small, so they get extra dots

function ParticleHero({ has, aura, hover }: { has: (id: string) => boolean; aura: boolean; hover: { current: boolean } }) {
  const key = ["hoodie", "glasses", "headband", "sneakers", "laptop", "leaf"].map((i) => (has(i) ? 1 : 0)).join("");
  const data = useMemo(() => {
    const parts = buildParts(has);
    const areas = parts.map((pt) => {
      pt.g.computeBoundingBox();
      const s = new THREE.Vector3(); pt.g.boundingBox?.getSize(s);
      return (2 * (s.x * s.y + s.y * s.z + s.x * s.z) + 0.02) * (pt.eq ? EQ_WEIGHT : 1);
    });
    const total = areas.reduce((a, b) => a + b, 0);
    const home = new Float32Array(COUNT * 3), col = new Float32Array(COUNT * 3);
    const v = new THREE.Vector3(), c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion();
    let i = 0;
    parts.forEach((pt, k) => {
      const n = k === parts.length - 1 ? COUNT - i : Math.round((COUNT * (areas[k] ?? 0)) / total);
      const sampler = new MeshSurfaceSampler(new THREE.Mesh(pt.g)).build();
      q.setFromEuler(new THREE.Euler(...(pt.rot ?? [0, 0, 0])));
      m.compose(new THREE.Vector3(...pt.pos), q, new THREE.Vector3(1, 1, 1));
      c.set(pt.color);
      for (let j = 0; j < n && i < COUNT; j++, i++) {
        sampler.sample(v); v.applyMatrix4(m);
        home.set([v.x, v.y, v.z], i * 3);
        const b = (pt.eq ? 1.1 : 0.75) + Math.random() * 0.5;
        col.set([c.r * b, c.g * b, c.b * b], i * 3);
      }
    });
    if (aura) for (let j = 0; j < 1600 && j < COUNT; j++) { // swap some particles into a teal aura shell
      const idx = Math.floor(Math.random() * COUNT);
      v.randomDirection().multiply(new THREE.Vector3(0.95, 1.45, 0.95)); v.y += 0.05;
      home.set([v.x, v.y, v.z], idx * 3); c.set(C.mind); col.set([c.r, c.g, c.b], idx * 3);
    }
    return { home, col };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, aura]);

  const pos = useMemo(() => new Float32Array(data.home), [data]);
  const vel = useMemo(() => new Float32Array(COUNT * 3), [data]);
  const geo = useRef<THREE.BufferGeometry>(null);
  const group = useRef<THREE.Group>(null);
  const local = useMemo(() => new THREE.Ray(), []);
  const inv = useMemo(() => new THREE.Matrix4(), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  const closest = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const t = state.clock.getElapsedTime();
    const g = group.current;
    if (g) { g.position.y = Math.sin(t * 1.3) * 0.07; g.rotation.y = Math.sin(t * 0.35) * 0.35; g.updateMatrixWorld(); }
    const hovering = hover.current;
    if (hovering && g) {
      state.raycaster.setFromCamera(state.pointer, state.camera);
      inv.copy(g.matrixWorld).invert();
      local.copy(state.raycaster.ray).applyMatrix4(inv);
    }
    const step = Math.min(dt * 60, 2);
    for (let i = 0; i < COUNT; i++) {
      const o = i * 3;
      const x = pos[o] ?? 0, y = pos[o + 1] ?? 0, z = pos[o + 2] ?? 0;
      let vx = vel[o] ?? 0, vy = vel[o + 1] ?? 0, vz = vel[o + 2] ?? 0;
      if (hovering) {
        p.set(x, y, z);
        local.closestPointToPoint(p, closest);
        const d2 = p.distanceToSquared(closest);
        if (d2 < 0.09) {
          const f = (0.09 - d2) * 0.6 / Math.sqrt(d2 + 1e-4);
          vx += (x - closest.x) * f + (Math.random() - 0.5) * 0.04;
          vy += (y - closest.y) * f + (Math.random() - 0.5) * 0.04;
          vz += (z - closest.z) * f + (Math.random() - 0.5) * 0.04;
        }
      }
      // slow spring home
      vx += ((data.home[o] ?? 0) - x) * 0.012 * step;
      vy += ((data.home[o + 1] ?? 0) - y) * 0.012 * step;
      vz += ((data.home[o + 2] ?? 0) - z) * 0.012 * step;
      vx *= 0.9; vy *= 0.9; vz *= 0.9;
      vel[o] = vx; vel[o + 1] = vy; vel[o + 2] = vz;
      pos[o] = x + vx * step; pos[o + 1] = y + vy * step; pos[o + 2] = z + vz * step;
    }
    const attr = geo.current?.getAttribute("position");
    if (attr) attr.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <points>
        <bufferGeometry ref={geo} key={key + String(aura)}>
          <bufferAttribute attach="attributes-position" args={[pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[data.col, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.032} vertexColors transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
      </points>
    </group>
  );
}

function Satellites({ lit }: { lit: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.4; });
  return (
    <group ref={ref} position={[0, 0.1, 0]}>
      {ROOM_TIERS.map((t, i) => {
        const a = (i / ROOM_TIERS.length) * Math.PI * 2;
        const on = i < lit;
        return (
          <mesh key={t.id} position={[Math.cos(a) * 1.5, Math.sin(a * 2) * 0.15, Math.sin(a) * 1.5]}>
            <octahedronGeometry args={[on ? 0.06 : 0.035]} />
            <meshBasicMaterial color={on ? C.xp : C.dim} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
}

function Platform({ balance }: { balance: number }) {
  return (
    <group position={[0, -1.42, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.75, 0.012, 6, 64]} /><meshBasicMaterial color={C.cyan} toneMapped={false} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.0, 0.006, 6, 64]} /><meshBasicMaterial color={C.cyan} transparent opacity={0.5} /></mesh>
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[0.75, 0.75, 2, 32, 1, true]} />
        <meshBasicMaterial color={C.cyan} transparent opacity={0.02 + balance / 2500} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function Avatar3D({ equipped, balance }: Props) {
  const ids = Object.values(equipped);
  const has = (id: string) => ids.includes(id);
  const lit = ROOM_TIERS.filter((t) => balance >= t.min).length;
  const hover = useRef(false);
  return (
    <div className="aspect-square w-full max-w-md cursor-grab active:cursor-grabbing" role="img" aria-label="Your hero as a floating cloud of particles. Hover to scatter them, drag to rotate."
      onPointerEnter={() => { hover.current = true; }} onPointerLeave={() => { hover.current = false; }}>
      <Canvas camera={{ position: [0, 0.1, 5], fov: 40 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
        <ParticleHero has={has} aura={has("aura")} hover={hover} />
        <Satellites lit={lit} />
        <Platform balance={balance} />
        <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 1.7} target={[0, -0.1, 0]} />
      </Canvas>
    </div>
  );
}
