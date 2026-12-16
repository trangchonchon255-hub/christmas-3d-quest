import { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import {
  CAMPFIRE_POS,
  CHEST_POS,
  DAY_SIGN_POS,
  TREE_POS,
} from '../../utils/mountainPath';
import { getSoftCircleTexture } from '../../utils/particleTextures';
import { MiniRewardProp } from './MiniRewardProps';

interface LedPoint {
  pos: [number, number, number];
  phase: number;
}

interface FireworkBurst {
  id: number;
  origin: [number, number, number];
  createdAt: number;
  color: string;
}

const LED_PALETTE = [
  new THREE.Color('#fbbf24'),
  new THREE.Color('#e11d48'),
  new THREE.Color('#f4a29e'),
];

function SingleBurst({ burst }: { burst: FireworkBurst }) {
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);
  const texture = useMemo(() => getSoftCircleTexture(), []);
  const count = 48;

  const { geometry, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2.2 + Math.random() * 2.4;
      vel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      vel[i * 3 + 1] = Math.cos(phi) * speed + 1.1;
      vel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geometry: geo, velocities: vel };
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    const age = (Date.now() - burst.createdAt) / 1000;
    if (!pointsRef.current || !matRef.current) return;

    if (age < 0 || age > 2.4) {
      pointsRef.current.visible = false;
      return;
    }
    pointsRef.current.visible = true;

    const posAttr = pointsRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      arr[ix] = velocities[ix] * age;
      arr[ix + 1] = velocities[ix + 1] * age - 1.9 * age * age;
      arr[ix + 2] = velocities[ix + 2] * age;
    }
    posAttr.needsUpdate = true;
    matRef.current.opacity = Math.max(0, 1 - age / 2.2);
  });

  return (
    <points ref={pointsRef} position={burst.origin} geometry={geometry}>
      <pointsMaterial
        ref={matRef}
        map={texture}
        color={burst.color}
        size={0.42}
        transparent
        alphaTest={0.01}
        opacity={1}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

function FireworksSystem({ active }: { active: boolean }) {
  const [bursts, setBursts] = useState<FireworkBurst[]>([]);
  const idRef = useRef(1);

  useEffect(() => {
    if (!active) return;

    const colors = ['#fbbf24', '#fb7185', '#38bdf8', '#c084fc'];
    const spawnStaggered = () => {
      const now = Date.now();
      const created: FireworkBurst[] = [0, 1, 2, 3].map((i) => ({
        id: idRef.current++,
        origin: [
          (Math.random() - 0.5) * 6.5,
          17.5 + Math.random() * 3.5,
          (Math.random() - 0.5) * 4.5,
        ],
        createdAt: now + i * 240,
        color: colors[i % colors.length],
      }));
      setBursts((prev) => [...prev.slice(-8), ...created]);
    };

    spawnStaggered();
    const interval = window.setInterval(spawnStaggered, 4200);
    return () => window.clearInterval(interval);
  }, [active]);

  return (
    <group>
      {bursts.map((burst) => (
        <SingleBurst key={burst.id} burst={burst} />
      ))}
    </group>
  );
}

function SummitCampfire() {
  const lightRef = useRef<THREE.PointLight>(null);
  const flame1Ref = useRef<THREE.Mesh>(null);
  const flame2Ref = useRef<THREE.Mesh>(null);
  const embersRef = useRef<THREE.Points>(null);
  const texture = useMemo(() => getSoftCircleTexture(), []);
  const EMBER_COUNT = 22;

  const emberGeo = useMemo(() => {
    const pos = new Float32Array(EMBER_COUNT * 3);
    for (let i = 0; i < EMBER_COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.35;
      pos[i * 3 + 1] = Math.random() * 1.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useEffect(() => () => emberGeo.dispose(), [emberGeo]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (lightRef.current) {
      lightRef.current.intensity = 2.6 + Math.sin(t * 11) * 0.45 + Math.cos(t * 7) * 0.25;
    }
    if (flame1Ref.current) {
      flame1Ref.current.scale.set(
        1 + Math.sin(t * 9) * 0.1,
        1 + Math.cos(t * 13) * 0.18,
        1 + Math.sin(t * 9) * 0.1
      );
    }
    if (flame2Ref.current) {
      flame2Ref.current.scale.set(
        1 + Math.cos(t * 10) * 0.12,
        1 + Math.sin(t * 14) * 0.16,
        1
      );
    }

    if (embersRef.current) {
      const attr = embersRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < EMBER_COUNT; i++) {
        const ix = i * 3;
        arr[ix + 1] += (0.65 + (i % 4) * 0.15) * dt;
        arr[ix] += Math.sin(t * 3 + i) * 0.18 * dt;
        if (arr[ix + 1] > 1.7) {
          arr[ix + 1] = 0.15;
          arr[ix] = (Math.random() - 0.5) * 0.25;
          arr[ix + 2] = (Math.random() - 0.5) * 0.25;
        }
      }
      attr.needsUpdate = true;
    }
  });

  const stones = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return [Math.cos(a) * 0.36, 0.06, Math.sin(a) * 0.36] as [number, number, number];
    });
  }, []);

  return (
    <group position={CAMPFIRE_POS}>
      <pointLight
        ref={lightRef}
        position={[0, 0.55, 0]}
        color="#fb923c"
        intensity={2.6}
        distance={6.5}
      />

      {/* Stone Ring */}
      {stones.map((p, idx) => (
        <mesh key={idx} position={p} castShadow>
          <dodecahedronGeometry args={[0.095, 0]} />
          <meshStandardMaterial color="#475569" roughness={0.9} />
        </mesh>
      ))}

      {/* Crossed Firewood Logs */}
      <mesh position={[0, 0.1, 0]} rotation={[0.25, 0.4, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.06, 0.55, 8]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.1, 0]} rotation={[-0.25, -0.5, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.06, 0.55, 8]} />
        <meshStandardMaterial color="#4a2c18" roughness={0.9} />
      </mesh>

      {/* Flickering Flames */}
      <mesh ref={flame1Ref} position={[0, 0.32, 0]}>
        <coneGeometry args={[0.18, 0.48, 10]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.9} toneMapped={false} />
      </mesh>
      <mesh ref={flame2Ref} position={[0.03, 0.28, 0.02]}>
        <coneGeometry args={[0.11, 0.36, 10]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0.95} toneMapped={false} />
      </mesh>

      {/* Rising Embers */}
      <points ref={embersRef} geometry={emberGeo}>
        <pointsMaterial
          map={texture}
          color="#fb923c"
          size={0.14}
          transparent
          alphaTest={0.01}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

function SummitDayCounterSign({ anniversaryDate }: { anniversaryDate: string }) {
  const labelText = useMemo(() => {
    if (anniversaryDate) {
      const start = new Date(anniversaryDate);
      if (!Number.isNaN(start.getTime())) {
        const diffDays = Math.max(
          1,
          Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24))
        );
        return `Đã bên nhau\n${diffDays} ngày ♥`;
      }
    }
    return 'Giáng Sinh\n2026 ♥';
  }, [anniversaryDate]);

  const signTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 140;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(0, 0, 256, 140);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 124);

    const lines = labelText.split('\n');
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px "Be Vietnam Pro", sans-serif';
    ctx.fillText(lines[0] ?? '', 128, 56);
    ctx.fillStyle = '#fda4af';
    ctx.font = 'bold 34px "Playfair Display", Georgia, serif';
    ctx.fillText(lines[1] ?? '', 128, 102);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [labelText]);

  useEffect(() => () => signTex.dispose(), [signTex]);

  return (
    <group position={DAY_SIGN_POS} rotation={[0, -0.45, 0]}>
      {/* Wooden Post */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.065, 0.84, 8]} />
        <meshStandardMaterial color="#4a2c18" roughness={0.9} />
      </mesh>
      {/* Signboard */}
      <mesh position={[0, 0.82, 0]} castShadow>
        <boxGeometry args={[1.05, 0.56, 0.08]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.82, 0.045]}>
        <planeGeometry args={[0.98, 0.5]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
      {/* Snow cap on top */}
      <mesh position={[0, 1.11, 0]}>
        <boxGeometry args={[1.08, 0.07, 0.11]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      {/* Tiny LED dots on corners */}
      {[-0.45, 0, 0.45].map((x, idx) => (
        <mesh key={idx} position={[x, 1.07, 0.06]}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#fbbf24"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function TreePolaroidOrnament({
  url,
  position,
  rotationY,
  onSelect,
}: {
  url: string;
  position: [number, number, number];
  rotationY: number;
  onSelect: (url: string) => void;
}) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    let createdTex: THREE.Texture | null = null;
    const trimmed = url.trim();
    if (!trimmed) {
      setTex(null);
      return;
    }

    const img = new Image();
    if (!trimmed.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (!active) return;
      const loaded = new THREE.Texture(img);
      loaded.colorSpace = THREE.SRGBColorSpace;
      const w = img.naturalWidth || img.width || 1;
      const h = img.naturalHeight || img.height || 1;
      const aspect = w / h;
      if (aspect > 1) {
        loaded.repeat.set(1 / aspect, 1);
        loaded.offset.set((1 - 1 / aspect) / 2, 0);
      } else if (aspect < 1) {
        loaded.repeat.set(1, aspect);
        loaded.offset.set(0, (1 - aspect) / 2);
      }
      loaded.needsUpdate = true;
      createdTex = loaded;
      setTex(loaded);
    };
    img.onerror = () => {
      if (active) setTex(null);
    };
    img.src = trimmed;

    return () => {
      active = false;
      if (createdTex) {
        createdTex.dispose();
        createdTex = null;
      }
    };
  }, [url]);

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(url);
      }}
    >
      {/* Polaroid Frame */}
      <mesh castShadow>
        <boxGeometry args={[0.36, 0.44, 0.03]} />
        <meshStandardMaterial
          color="#fffbeb"
          emissive="#fde68a"
          emissiveIntensity={0.18}
          roughness={0.5}
        />
      </mesh>
      {/* Photo Window */}
      <mesh position={[0, 0.03, 0.02]}>
        <planeGeometry args={[0.29, 0.29]} />
        {tex ? (
          <meshBasicMaterial map={tex} />
        ) : (
          <meshStandardMaterial color="#fda4af" roughness={0.4} />
        )}
      </mesh>
    </group>
  );
}

function WishingOrb3D() {
  const orbRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (orbRef.current) {
      const r = 1.05;
      orbRef.current.position.set(
        TREE_POS[0] + Math.cos(t * 1.4) * r,
        TREE_POS[1] + 4.45 + Math.sin(t * 2.1) * 0.25,
        TREE_POS[2] + Math.sin(t * 1.4) * r
      );
      orbRef.current.rotation.y = t * 2;
    }
  });

  return (
    <group ref={orbRef}>
      <mesh>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial
          color="#fda4af"
          emissive="#fb7185"
          emissiveIntensity={1.9}
          toneMapped={false}
        />
      </mesh>
      <mesh scale={1.45}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshBasicMaterial
          color="#fde047"
          transparent
          opacity={0.28}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function SummitTreeAndChest() {
  const phase = useGameStore((s) => s.phase);
  const isChestOpen = useGameStore((s) => s.isChestOpen);
  const openChest = useGameStore((s) => s.openChest);
  const anniversaryDate = useGameStore((s) => s.anniversaryDate);
  const treePhotos = useGameStore((s) => s.treePhotos);
  const setSelectedTreePhoto = useGameStore((s) => s.setSelectedTreePhoto);
  const collectedRewards = useGameStore((s) => s.collectedRewards);
  const wishingOrbText = useGameStore((s) => s.wishingOrbText);

  const [hovered, setHovered] = useState(false);
  const starRef = useRef<THREE.Mesh>(null);
  const lidRef = useRef<THREE.Group>(null);
  const inviteRingRef = useRef<THREE.Mesh>(null);
  const ledRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);

  useEffect(() => {
    document.body.style.cursor =
      hovered && phase === 'reunion' ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, phase]);

  const leds = useMemo<LedPoint[]>(() => {
    const list: LedPoint[] = [];
    const total = 48;
    for (let i = 0; i < total; i++) {
      const p = i / total;
      const y = 0.95 + p * 3.15;
      const maxR = 1.48 * (1 - p * 0.78);
      const angle = p * Math.PI * 10;
      list.push({
        pos: [Math.cos(angle) * maxR, y, Math.sin(angle) * maxR],
        phase: i * 0.45,
      });
    }
    return list;
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (starRef.current) {
      starRef.current.rotation.y = t * 0.9;
      starRef.current.scale.setScalar(1 + Math.sin(t * 3) * 0.06);
    }

    ledRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const cycle = (t * 0.55 + leds[i].phase) % 3;
      const idxA = Math.floor(cycle);
      const idxB = (idxA + 1) % 3;
      const frac = cycle - idxA;
      mat.color.lerpColors(LED_PALETTE[idxA], LED_PALETTE[idxB], frac);
      mat.emissive.copy(mat.color);
      mat.emissiveIntensity = 1.15 + Math.sin(t * 3.5 + leds[i].phase) * 0.45;
    });

    if (lidRef.current) {
      const targetRot = isChestOpen ? -Math.PI * 0.62 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        lidRef.current.rotation.x,
        targetRot,
        dt * 5.5
      );
    }

    if (inviteRingRef.current) {
      const s = 1 + Math.sin(t * 3.6) * 0.14;
      inviteRingRef.current.scale.set(s, s, 1);
    }
  });

  const handleChestClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (phase === 'reunion') {
      openChest();
    }
  };

  const ornamentSlots: Array<{ pos: [number, number, number]; rotY: number }> = [
    { pos: [-1.05, 1.55, 0.95], rotY: -0.65 },
    { pos: [1.05, 1.75, 0.95], rotY: 0.65 },
    { pos: [0, 2.35, 1.05], rotY: 0 },
    { pos: [-0.75, 2.8, 0.72], rotY: -0.55 },
    { pos: [0.75, 2.95, 0.72], rotY: 0.55 },
  ];

  return (
    <group>
      {/* Summit Christmas Tree */}
      <group position={TREE_POS}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.32, 0.9, 10]} />
          <meshStandardMaterial color="#4a2c18" roughness={0.9} />
        </mesh>

        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <coneGeometry args={[1.65, 1.85, 14]} />
          <meshStandardMaterial color="#14532d" roughness={0.75} />
        </mesh>
        <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
          <coneGeometry args={[1.3, 1.65, 14]} />
          <meshStandardMaterial color="#166534" roughness={0.72} />
        </mesh>
        <mesh position={[0, 3.25, 0]} castShadow receiveShadow>
          <coneGeometry args={[0.92, 1.35, 14]} />
          <meshStandardMaterial color="#15803d" roughness={0.7} />
        </mesh>
        <mesh position={[0, 3.95, 0]} castShadow receiveShadow>
          <coneGeometry args={[0.55, 0.9, 12]} />
          <meshStandardMaterial color="#16a34a" roughness={0.68} />
        </mesh>

        {leds.map((led, idx) => (
          <mesh key={idx} position={led.pos}>
            <sphereGeometry args={[0.068, 10, 10]} />
            <meshStandardMaterial
              ref={(el) => {
                ledRefs.current[idx] = el;
              }}
              color="#fbbf24"
              emissive="#fbbf24"
              emissiveIntensity={1.3}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Hanging Photo Polaroid Ornaments */}
        {treePhotos.slice(0, 5).map((url, idx) => {
          const slot = ornamentSlots[idx % ornamentSlots.length];
          return (
            <TreePolaroidOrnament
              key={`photo-${idx}-${url.slice(0, 32)}-${url.length}`}
              url={url}
              position={slot.pos}
              rotationY={slot.rotY}
              onSelect={(u) => setSelectedTreePhoto(u)}
            />
          );
        })}

        {/* Glowing Summit Star */}
        <mesh ref={starRef} position={[0, 4.58, 0]}>
          <octahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#fbbf24"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>

        {/* Decorative Gift Boxes around Tree Base */}
        <group position={[-1.25, 0.16, 0.45]} rotation={[0, 0.4, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.34, 0.32, 0.34]} />
            <meshStandardMaterial color="#e11d48" roughness={0.5} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.36, 0.34, 0.08]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.4} />
          </mesh>
        </group>
        <group position={[1.25, 0.13, 0.42]} rotation={[0, -0.35, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.28, 0.26, 0.28]} />
            <meshStandardMaterial color="#0284c7" roughness={0.5} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.3, 0.28, 0.07]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
        </group>

        {/* Collected Mini-Rewards Displayed around Tree Base */}
        {collectedRewards.slice(0, 12).map((item, idx) => {
          const angle = -Math.PI * 0.72 + (idx / Math.max(1, Math.min(12, collectedRewards.length))) * Math.PI * 1.44;
          const r = 1.48 + (idx % 2) * 0.26;
          return (
            <group
              key={item.id}
              position={[Math.cos(angle) * r, 0, Math.sin(angle) * r * 0.6 + 0.55]}
            >
              <MiniRewardProp type={item.type} scale={0.78} />
            </group>
          );
        })}
      </group>

      {/* Cozy Campfire & Wooden Day Counter Sign */}
      <SummitCampfire />
      <SummitDayCounterSign anniversaryDate={anniversaryDate} />

      {/* Wishing Orb Orbiting Summit Star */}
      {wishingOrbText && <WishingOrb3D />}

      {/* Non-Glare Clickable Treasure Chest */}
      <group
        position={CHEST_POS}
        onClick={handleChestClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {/* Chest Wood Base (Zero emissive so wood grain & rim stay crisp) */}
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.48, 0.64]} />
          <meshStandardMaterial color="#6b3410" roughness={0.62} metalness={0.05} />
        </mesh>
        {/* Bronze/Gold Trim Band */}
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[1.0, 0.06, 0.68]} />
          <meshStandardMaterial color="#d97706" metalness={0.65} roughness={0.35} />
        </mesh>
        {/* Front Keyhole Plate */}
        <mesh position={[0, 0.32, 0.33]}>
          <boxGeometry args={[0.16, 0.2, 0.04]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.31, 0.352]}>
          <circleGeometry args={[0.032, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>

        {/* Hinged Lid */}
        <group ref={lidRef} position={[0, 0.49, -0.31]}>
          <mesh position={[0, 0.08, 0.31]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.31, 0.31, 0.96, 16, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#7c3b12" roughness={0.58} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.14, 0.31]}>
            <boxGeometry args={[0.12, 0.32, 0.64]} />
            <meshStandardMaterial color="#d97706" metalness={0.65} roughness={0.32} />
          </mesh>
        </group>

        {/* Golden Light Beam shining ONLY from inside opened lid */}
        {isChestOpen && (
          <group position={[0, 0.58, 0]}>
            <pointLight color="#fde047" intensity={3.8} distance={5.5} />
            <mesh position={[0, 0.36, 0]}>
              <coneGeometry args={[0.42, 0.95, 16, 1, true]} />
              <meshBasicMaterial
                color="#fef08a"
                transparent
                opacity={0.36}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.24, 14, 14]} />
              <meshBasicMaterial
                color="#fef08a"
                transparent
                opacity={0.88}
                toneMapped={false}
              />
            </mesh>
          </group>
        )}

        {/* Invitation Pulse Ring during Reunion */}
        {phase === 'reunion' && !isChestOpen && (
          <mesh
            ref={inviteRingRef}
            position={[0, 0.03, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.68, 0.84, 32]} />
            <meshBasicMaterial
              color="#fde047"
              transparent
              opacity={0.8}
              toneMapped={false}
            />
          </mesh>
        )}
      </group>

      {/* 3D Fireworks on Chest Open */}
      <FireworksSystem active={isChestOpen} />
    </group>
  );
}
