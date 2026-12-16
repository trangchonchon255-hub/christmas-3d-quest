import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { getSoftCircleTexture } from '../../utils/particleTextures';

function Reindeer({
  offsetZ,
  isRudolph,
  phaseOffset,
}: {
  offsetZ: number;
  isRudolph: boolean;
  phaseOffset: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.y = Math.sin(t * 5.2 + phaseOffset) * 0.14;
      ref.current.rotation.x = Math.cos(t * 5.2 + phaseOffset) * 0.08;
    }
  });

  return (
    <group ref={ref} position={[0, 0, offsetZ]}>
      <mesh castShadow>
        <capsuleGeometry args={[0.18, 0.42, 6, 10]} />
        <meshStandardMaterial color="#854d0e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.24, 0.25]} rotation={[0.45, 0, 0]}>
        <capsuleGeometry args={[0.1, 0.22, 6, 8]} />
        <meshStandardMaterial color="#854d0e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.36, 0.37]}>
        <sphereGeometry args={[0.13, 10, 10]} />
        <meshStandardMaterial color="#92400e" roughness={0.75} />
      </mesh>
      <mesh position={[-0.08, 0.52, 0.34]} rotation={[0, 0, 0.35]}>
        <cylinderGeometry args={[0.015, 0.02, 0.24, 6]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.6} />
      </mesh>
      <mesh position={[0.08, 0.52, 0.34]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.015, 0.02, 0.24, 6]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.6} />
      </mesh>
      {isRudolph && (
        <mesh position={[0, 0.36, 0.51]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}

export function SantaSleigh() {
  const phase = useGameStore((s) => s.phase);
  const sleighGroupRef = useRef<THREE.Group>(null);
  const trailRef = useRef<THREE.Points>(null);

  const texture = useMemo(() => getSoftCircleTexture(), []);
  const TRAIL_COUNT = 90;
  const trailState = useRef({ head: 0, timer: 0 });

  const trailGeo = useMemo(() => {
    const pos = new Float32Array(TRAIL_COUNT * 3);
    for (let i = 0; i < TRAIL_COUNT; i++) {
      pos[i * 3 + 1] = -50;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useEffect(() => () => trailGeo.dispose(), [trailGeo]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const isReunion = phase === 'reunion';

    const radius = isReunion ? 10.5 : 15.5;
    const speed = isReunion ? 0.32 : 0.24;
    const baseY = isReunion ? 18.8 : 20.5;

    const angle = t * speed;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = baseY + Math.sin(t * 1.4) * 0.9;

    if (sleighGroupRef.current) {
      sleighGroupRef.current.position.set(x, y, z);
      const nx = Math.cos(angle + 0.05) * radius;
      const nz = Math.sin(angle + 0.05) * radius;
      const ny = baseY + Math.sin((t + 0.05 / speed) * 1.4) * 0.9;
      sleighGroupRef.current.lookAt(nx, ny, nz);
    }

    trailState.current.timer += dt;
    if (trailState.current.timer > 0.055 && trailRef.current) {
      trailState.current.timer = 0;
      const posAttr = trailRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const idx = (trailState.current.head % TRAIL_COUNT) * 3;
      arr[idx] = x + (Math.random() - 0.5) * 0.45;
      arr[idx + 1] = y + (Math.random() - 0.5) * 0.35;
      arr[idx + 2] = z + (Math.random() - 0.5) * 0.45;
      trailState.current.head++;
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      <points ref={trailRef} geometry={trailGeo}>
        <pointsMaterial
          map={texture}
          color="#fde047"
          size={0.42}
          transparent
          alphaTest={0.01}
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>

      <group ref={sleighGroupRef} scale={0.92}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.92, 0.42, 1.35]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.45} />
        </mesh>
        <mesh position={[-0.4, -0.14, 0.05]}>
          <boxGeometry args={[0.08, 0.07, 1.75]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0.4, -0.14, 0.05]}>
          <boxGeometry args={[0.08, 0.07, 1.75]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.5, -0.35]}>
          <sphereGeometry args={[0.36, 12, 12]} />
          <meshStandardMaterial color="#92400e" roughness={0.85} />
        </mesh>

        <group position={[0, 0.55, 0.2]}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.25, 0.45, 12]} />
            <meshStandardMaterial color="#dc2626" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshStandardMaterial color="#fde2c8" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.27, 0.13]}>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.54, -0.02]} rotation={[-0.18, 0, 0]}>
            <coneGeometry args={[0.16, 0.34, 12]} />
            <meshStandardMaterial color="#dc2626" roughness={0.6} />
          </mesh>
        </group>

        <mesh position={[-0.18, 0.25, 1.9]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 2.8, 6]} />
          <meshStandardMaterial color="#fde047" />
        </mesh>
        <mesh position={[0.18, 0.25, 1.9]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 2.8, 6]} />
          <meshStandardMaterial color="#fde047" />
        </mesh>

        <Reindeer offsetZ={1.65} isRudolph={false} phaseOffset={0} />
        <Reindeer offsetZ={2.6} isRudolph={false} phaseOffset={1.2} />
        <Reindeer offsetZ={3.55} isRudolph={true} phaseOffset={2.4} />
      </group>
    </group>
  );
}
