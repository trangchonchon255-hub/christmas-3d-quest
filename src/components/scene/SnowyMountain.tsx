import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { SPECIAL_GOLD_TILES } from '../../data/tileRewards';
import {
  BASE_RADIUS,
  getMountainRadiusAtY,
  MOUNTAIN_HEIGHT,
  STEP_POSITIONS,
  SUMMIT_RADIUS,
  SUMMIT_SURFACE_Y,
  TOTAL_STEPS,
} from '../../utils/mountainPath';

const numeralTextureCache = new Map<string, THREE.CanvasTexture>();

function getStepLabelTexture(
  label: string,
  isLit: boolean,
  isGoldSpecial: boolean
): THREE.CanvasTexture {
  const key = `${label}-${isLit ? 'lit' : 'dim'}-${isGoldSpecial ? 'gold' : 'std'}`;
  const cached = numeralTextureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 128, 128);
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fillStyle = isGoldSpecial
    ? 'rgba(245, 158, 11, 0.35)'
    : isLit
    ? 'rgba(251, 191, 36, 0.22)'
    : 'rgba(15, 23, 42, 0.72)';
  ctx.fill();

  ctx.lineWidth = 4;
  ctx.strokeStyle = isGoldSpecial ? '#fde047' : isLit ? '#fde68a' : '#64748b';
  ctx.stroke();

  ctx.fillStyle = isGoldSpecial ? '#fef08a' : isLit ? '#fef3c7' : '#cbd5e1';
  ctx.font =
    label === '★' || label === '✦'
      ? 'bold 60px "Be Vietnam Pro", sans-serif'
      : 'bold 52px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 64, 67);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  numeralTextureCache.set(key, tex);
  return tex;
}

interface PineTreeData {
  pos: [number, number, number];
  scale: number;
  rotY: number;
}

export function SnowyMountain() {
  const visitedSteps = useGameStore((s) => s.visitedSteps);
  const currentStep = useGameStore((s) => s.currentStep);
  const visualStep = useGameStore((s) => s.visualStep);

  const mountainGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(
      SUMMIT_RADIUS,
      BASE_RADIUS + 0.6,
      MOUNTAIN_HEIGHT,
      96,
      40,
      false
    );
    geo.translate(0, MOUNTAIN_HEIGHT / 2, 0);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color('#263b52');
    const cMid = new THREE.Color('#7997b6');
    const cSnow = new THREE.Color('#e2eef9');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      const y = pos.getY(i);
      let z = pos.getZ(i);

      const angle = Math.atan2(z, x);
      const radius = Math.hypot(x, z);

      const rockBands =
        Math.sin(angle * 9 + Math.sin(y * 0.55) * 0.5) * 0.57 +
        Math.cos(angle * 17 - y * 0.83) * 0.29 +
        Math.sin(angle * 29 + y * 1.8) * 0.14;
      if (radius > 0.2) {
        const heightNorm = y / MOUNTAIN_HEIGHT;
        const edgeFade = Math.sin(Math.min(1, heightNorm) * Math.PI);
        const ridge =
          Math.sin(angle * 5 + y * 0.21) * 0.31 +
          Math.cos(angle * 8 - y * 0.31) * 0.22 +
          rockBands * 0.28;
        const targetRadius = getMountainRadiusAtY(y) + ridge * edgeFade;
        const scale = targetRadius / radius;
        x *= scale;
        z *= scale;
        pos.setXYZ(i, x, y, z);
      }

      const h = Math.max(0, Math.min(1, y / MOUNTAIN_HEIGHT));
      const snowFactor = THREE.MathUtils.clamp(
        0.13 + h * 0.9 + Math.sin(angle * 4 + y * 0.3) * 0.11 + rockBands * (1 - h) * 0.26,
        0,
        1
      );
      if (snowFactor < 0.42) {
        tmp.lerpColors(cLow, cMid, snowFactor / 0.42);
      } else {
        tmp.lerpColors(cMid, cSnow, (snowFactor - 0.42) / 0.58);
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => () => mountainGeo.dispose(), [mountainGeo]);

  // Ring of distant snow-dusted pine trees around base & outer horizon
  const pineTrees = useMemo<PineTreeData[]>(() => {
    const list: PineTreeData[] = [];
    const total = 44;
    for (let i = 0; i < total; i++) {
      const a = (i / total) * Math.PI * 2 + (i % 3) * 0.12;
      const ringRadius =
        i % 3 === 0
          ? 18.6 + (i % 4) * 1.1
          : i % 3 === 1
          ? 24.0 + (i % 5) * 1.4
          : 31.5 + (i % 4) * 1.8;
      const x = Math.cos(a) * ringRadius;
      const z = Math.sin(a) * ringRadius;
      list.push({
        pos: [x, 0, z],
        scale: 0.9 + ((i * 7) % 10) * 0.09,
        rotY: a * 1.7,
      });
    }
    return list;
  }, []);

  // Summit wooden fence posts along back rim of plateau
  const fencePosts = useMemo(() => {
    const posts: Array<{ pos: [number, number, number]; rotY: number }> = [];
    const count = 9;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 0.65 + (i / (count - 1)) * Math.PI * 0.7;
      const r = SUMMIT_RADIUS - 0.18;
      posts.push({
        pos: [Math.cos(angle) * r, SUMMIT_SURFACE_Y, Math.sin(angle) * r],
        rotY: -angle,
      });
    }
    return posts;
  }, []);

  // Footprints along visited spiral segments
  const footprints = useMemo(() => {
    const items: Array<{
      key: string;
      pos: [number, number, number];
      yaw: number;
    }> = [];
    const sorted = [...visitedSteps].sort((a, b) => a - b);
    for (let idx = 0; idx < sorted.length - 1; idx++) {
      const sA = sorted[idx];
      const sB = sorted[idx + 1];
      if (sB - sA !== 1) continue;
      const pA = STEP_POSITIONS[sA];
      const pB = STEP_POSITIONS[sB];
      const yaw = Math.atan2(pB[0] - pA[0], pB[2] - pA[2]);
      const perpX = Math.cos(yaw);
      const perpZ = -Math.sin(yaw);

      for (let sub = 1; sub <= 3; sub++) {
        const t = sub / 4;
        const side = sub % 2 === 0 ? 0.14 : -0.14;
        const bx = THREE.MathUtils.lerp(pA[0], pB[0], t) + perpX * side;
        const by = THREE.MathUtils.lerp(pA[1], pB[1], t) + 0.08;
        const bz = THREE.MathUtils.lerp(pA[2], pB[2], t) + perpZ * side;
        items.push({
          key: `fp-${sA}-${sB}-${sub}`,
          pos: [bx, by, bz],
          yaw,
        });
      }
    }
    return items;
  }, [visitedSteps]);

  return (
    <group>
      {/* Main Snow Mountain */}
      <mesh geometry={mountainGeo} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.84} metalness={0.03} />
      </mesh>

      {/* Soft Summit Snow Cap Plateau (top surface strictly at y = SUMMIT_SURFACE_Y = 14.11) */}
      <mesh position={[0, 14.01, 0]} receiveShadow>
        <cylinderGeometry
          args={[SUMMIT_RADIUS + 0.08, SUMMIT_RADIUS + 0.35, 0.2, 64]}
        />
        <meshStandardMaterial color="#f1f7ff" roughness={0.76} />
      </mesh>

      {/* Gentle Snow Mounds around Summit Edge */}
      <mesh position={[-2.55, SUMMIT_SURFACE_Y - 0.1, -1.65]} scale={[1.2, 0.52, 0.9]} receiveShadow>
        <sphereGeometry args={[0.7, 16, 12]} />
        <meshStandardMaterial color="#eef6ff" roughness={0.82} />
      </mesh>
      <mesh position={[2.45, SUMMIT_SURFACE_Y - 0.1, -1.55]} scale={[1.1, 0.48, 0.95]} receiveShadow>
        <sphereGeometry args={[0.68, 16, 12]} />
        <meshStandardMaterial color="#eef6ff" roughness={0.82} />
      </mesh>

      {/* Small Rustic Wooden Fence along back Summit Rim */}
      {fencePosts.map((post, idx) => (
        <group key={idx} position={post.pos} rotation={[0, post.rotY, 0]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.055, 0.44, 8]} />
            <meshStandardMaterial color="#5c3a21" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.44, 0]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Snowy Ground Skirt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[62, 64]} />
        <meshStandardMaterial color="#101c36" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <ringGeometry args={[14.5, 34, 64]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.88} />
      </mesh>

      {/* Outer Ring of Snow-Dusted Pine Trees */}
      {pineTrees.map((tree, idx) => (
        <group
          key={idx}
          position={tree.pos}
          scale={tree.scale}
          rotation={[0, tree.rotY, 0]}
        >
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.24, 1.1, 7]} />
            <meshStandardMaterial color="#4a3121" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.5, 0]} castShadow>
            <coneGeometry args={[1.15, 1.8, 8]} />
            <meshStandardMaterial color="#154734" roughness={0.8} />
          </mesh>
          <mesh position={[0, 2.35, 0]} castShadow>
            <coneGeometry args={[0.88, 1.5, 8]} />
            <meshStandardMaterial color="#1b5e43" roughness={0.78} />
          </mesh>
          <mesh position={[0, 3.05, 0]} castShadow>
            <coneGeometry args={[0.58, 1.15, 8]} />
            <meshStandardMaterial color="#e2f1ff" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* 15 Spiral Stepping Stones (0..14) */}
      {STEP_POSITIONS.map((pos, index) => {
        const isVisited = visitedSteps.includes(index);
        const isCurrent = index === currentStep || index === visualStep;
        const isSummit = index === TOTAL_STEPS;
        const isGoldSpecial = Boolean(SPECIAL_GOLD_TILES[index]);
        const label = isSummit ? '★' : String(index);
        const labelTex = getStepLabelTexture(
          label,
          isVisited || isCurrent,
          isGoldSpecial
        );

        return (
          <group key={index} position={pos}>
            <mesh position={[0, -0.09, 0]} receiveShadow castShadow>
              <cylinderGeometry args={[0.64, 0.74, 0.18, 28]} />
              <meshStandardMaterial
                color={
                  isSummit || isGoldSpecial
                    ? '#92400e'
                    : isVisited
                    ? '#1e3a5f'
                    : '#1e293b'
                }
                roughness={0.5}
                metalness={0.22}
              />
            </mesh>

            <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.52, 0.66, 28]} />
              <meshStandardMaterial
                color={
                  isGoldSpecial
                    ? '#fde047'
                    : isCurrent
                    ? '#fde047'
                    : isVisited
                    ? '#38bdf8'
                    : '#7da7ba'
                }
                emissive={
                  isGoldSpecial
                    ? '#f59e0b'
                    : isCurrent
                    ? '#fbbf24'
                    : isVisited
                    ? '#38bdf8'
                    : '#446777'
                }
                emissiveIntensity={
                  isCurrent ? 1.5 : isGoldSpecial ? 1.15 : isVisited ? 0.8 : 0.38
                }
                toneMapped={false}
              />
            </mesh>

            <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.52, 24]} />
              <meshBasicMaterial map={labelTex} transparent />
            </mesh>
          </group>
        );
      })}

      {/* Glowing Snow Footprints Trail */}
      {footprints.map((fp) => (
        <mesh
          key={fp.key}
          position={fp.pos}
          rotation={[-Math.PI / 2, 0, -fp.yaw]}
        >
          <circleGeometry args={[0.11, 10]} />
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#7dd3fc"
            emissiveIntensity={1.2}
            transparent
            opacity={0.82}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
