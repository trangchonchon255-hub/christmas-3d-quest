import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { STEP_POSITIONS, TOTAL_STEPS } from '../../utils/mountainPath';
import { getSoftCircleTexture } from '../../utils/particleTextures';

const TARGET_ROTATIONS: Record<number, [number, number, number]> = {
  1: [0, 0, 0],
  6: [Math.PI, 0, 0],
  2: [-Math.PI / 2, 0, 0],
  5: [Math.PI / 2, 0, 0],
  3: [0, 0, Math.PI / 2],
  4: [0, 0, -Math.PI / 2],
};

function Pip({ pos }: { pos: [number, number, number] }) {
  return (
    <mesh position={pos}>
      <sphereGeometry args={[0.072, 12, 12]} />
      <meshStandardMaterial color="#be123c" roughness={0.3} metalness={0.15} />
    </mesh>
  );
}

function DiceImpactBurst({
  origin,
  value,
  createdAt,
}: {
  origin: [number, number, number];
  value: number;
  createdAt: number;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const pointsMatRef = useRef<THREE.PointsMaterial>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const texture = useMemo(() => getSoftCircleTexture(), []);
  const count = 42;

  const { geometry, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const gold = new THREE.Color('#fde047');
    const rose = new THREE.Color('#fb7185');

    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.2;
      const spd = 1.6 + Math.random() * 2.4;
      vel[i * 3] = Math.cos(ang) * spd;
      vel[i * 3 + 1] = 1.5 + Math.random() * 2.2;
      vel[i * 3 + 2] = Math.sin(ang) * spd;

      const c = i % 2 === 0 ? gold : rose;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return { geometry: geo, velocities: vel };
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    const age = (Date.now() - createdAt) / 1000;
    const active = age >= 0 && age <= 1.5;

    if (ringRef.current && ringMatRef.current) {
      ringRef.current.visible = active;
      const p = Math.min(1, age / 0.85);
      const scale = 0.6 + p * 3.8;
      ringRef.current.scale.set(scale, scale, 1);
      ringMatRef.current.opacity = Math.max(0, 1 - p);
    }

    if (pointsRef.current && pointsMatRef.current) {
      pointsRef.current.visible = active;
      if (active) {
        const attr = pointsRef.current.geometry.attributes
          .position as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < count; i++) {
          const ix = i * 3;
          arr[ix] = velocities[ix] * age;
          arr[ix + 1] = velocities[ix + 1] * age - 2.4 * age * age;
          arr[ix + 2] = velocities[ix + 2] * age;
        }
        attr.needsUpdate = true;
        pointsMatRef.current.opacity = Math.max(0, 1 - age / 1.4);
      }
    }

    if (labelRef.current) {
      labelRef.current.style.opacity = active ? String(Math.max(0, 1 - age / 1.45)) : '0';
      labelRef.current.style.transform = `translateY(${-age * 24}px)`;
    }
  });

  return (
    <group position={origin}>
      {/* Expanding Shockwave Ring */}
      <mesh ref={ringRef} position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.82, 36]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color="#fde047"
          transparent
          opacity={1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Round Magic Sparkle Particles */}
      <points ref={pointsRef} position={[0, 0.4, 0]} geometry={geometry}>
        <pointsMaterial
          ref={pointsMatRef}
          map={texture}
          vertexColors
          size={0.34}
          transparent
          alphaTest={0.01}
          opacity={1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>

      {/* Floating +N Steps Badge */}
      <Html position={[0, 2.2, 0]} center zIndexRange={[20, 0]}>
        <div
          ref={labelRef}
          className="pointer-events-none select-none whitespace-nowrap rounded-full border border-amber-300/60 bg-slate-900/90 px-3.5 py-1 text-sm font-extrabold text-amber-200 shadow-lg shadow-amber-500/30"
        >
          ✨ +{value} bước!
        </div>
      </Html>
    </group>
  );
}

export function Dice3D() {
  const isRollingDice = useGameStore((s) => s.isRollingDice);
  const diceValue = useGameStore((s) => s.diceValue);
  const diceRollId = useGameStore((s) => s.diceRollId);
  const currentStep = useGameStore((s) => s.currentStep);
  const diceImpactEvent = useGameStore((s) => s.diceImpactEvent);
  const onDiceLanded = useGameStore((s) => s.onDiceLanded);

  const [visible, setVisible] = useState(false);
  const diceRef = useRef<THREE.Group>(null);
  const animRef = useRef({
    rolling: false,
    elapsed: 0,
    settled: false,
  });

  useEffect(() => {
    if (isRollingDice && diceRollId > 0) {
      setVisible(true);
      animRef.current = {
        rolling: true,
        elapsed: 0,
        settled: false,
      };
    }
  }, [isRollingDice, diceRollId]);

  useEffect(() => {
    if (!isRollingDice && visible) {
      const timer = window.setTimeout(() => setVisible(false), 600);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isRollingDice, visible]);

  const anchor = useMemo(() => {
    const p = STEP_POSITIONS[Math.min(TOTAL_STEPS, currentStep)];
    return [p[0], p[1] + 2.4, p[2]] as [number, number, number];
  }, [currentStep]);

  useFrame((_, delta) => {
    if (!visible || !diceRef.current) return;
    const state = animRef.current;
    if (!state.rolling) return;

    const dt = Math.min(delta, 0.05);
    state.elapsed += dt;
    const ROLL_DUR = 1.3;
    const t = Math.min(1, state.elapsed / ROLL_DUR);

    const target = TARGET_ROTATIONS[diceValue] ?? TARGET_ROTATIONS[1];
    const ease = 1 - Math.pow(1 - t, 3);

    const extraSpins = Math.PI * 2 * 3;
    diceRef.current.rotation.set(
      THREE.MathUtils.lerp(extraSpins, target[0], ease),
      THREE.MathUtils.lerp(extraSpins * 1.2, target[1], ease),
      THREE.MathUtils.lerp(extraSpins * 0.8, target[2], ease)
    );

    const bounce = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * 1.6;
    diceRef.current.position.set(anchor[0], anchor[1] + bounce, anchor[2]);

    if (t >= 1 && !state.settled) {
      state.settled = true;
      state.rolling = false;
      diceRef.current.rotation.set(...target);
      diceRef.current.position.set(...anchor);
      onDiceLanded();
    }
  });

  return (
    <>
      {diceImpactEvent && (
        <DiceImpactBurst
          key={diceImpactEvent.id}
          origin={diceImpactEvent.position}
          value={diceImpactEvent.value}
          createdAt={diceImpactEvent.createdAt}
        />
      )}

      {visible && (
        <group ref={diceRef} position={anchor}>
          <RoundedBox args={[0.88, 0.88, 0.88]} radius={0.13} smoothness={4} castShadow>
            <meshStandardMaterial color="#fffbeb" roughness={0.22} metalness={0.08} />
          </RoundedBox>

          {/* Face 1 (+Y) */}
          <mesh position={[0, 0.44, 0]}>
            <sphereGeometry args={[0.105, 14, 14]} />
            <meshStandardMaterial
              color="#e11d48"
              emissive="#f43f5e"
              emissiveIntensity={0.6}
              roughness={0.2}
            />
          </mesh>

          {/* Face 6 (-Y) */}
          <Pip pos={[-0.21, -0.44, -0.21]} />
          <Pip pos={[-0.21, -0.44, 0]} />
          <Pip pos={[-0.21, -0.44, 0.21]} />
          <Pip pos={[0.21, -0.44, -0.21]} />
          <Pip pos={[0.21, -0.44, 0]} />
          <Pip pos={[0.21, -0.44, 0.21]} />

          {/* Face 2 (+Z) */}
          <Pip pos={[-0.21, 0.21, 0.44]} />
          <Pip pos={[0.21, -0.21, 0.44]} />

          {/* Face 5 (-Z) */}
          <Pip pos={[-0.21, 0.21, -0.44]} />
          <Pip pos={[0.21, 0.21, -0.44]} />
          <Pip pos={[0, 0, -0.44]} />
          <Pip pos={[-0.21, -0.21, -0.44]} />
          <Pip pos={[0.21, -0.21, -0.44]} />

          {/* Face 3 (+X) */}
          <Pip pos={[0.44, 0.21, -0.21]} />
          <Pip pos={[0.44, 0, 0]} />
          <Pip pos={[0.44, -0.21, 0.21]} />

          {/* Face 4 (-X) */}
          <Pip pos={[-0.44, 0.21, -0.21]} />
          <Pip pos={[-0.44, 0.21, 0.21]} />
          <Pip pos={[-0.44, -0.21, -0.21]} />
          <Pip pos={[-0.44, -0.21, 0.21]} />
        </group>
      )}
    </>
  );
}
