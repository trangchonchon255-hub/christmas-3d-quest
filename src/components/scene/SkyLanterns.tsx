import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LanternItem, useGameStore } from '../../store/useGameStore';

function RisingLantern({ lantern }: { lantern: LanternItem }) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const age = (Date.now() - lantern.createdAt) / 1000;
    if (age > 18) {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;
    const t = clock.getElapsedTime();
    const rise = age * 1.45;
    const swayX = Math.sin(t * 1.2 + lantern.createdAt * 0.001) * 0.8;
    const driftZ = -age * 0.75;

    groupRef.current.position.set(
      lantern.origin[0] + swayX,
      lantern.origin[1] + 1.2 + rise,
      lantern.origin[2] + driftZ
    );
    groupRef.current.rotation.y = t * 0.6;

    const fade = age > 13 ? Math.max(0, 1 - (age - 13) / 5) : 1;
    if (bodyMatRef.current) {
      bodyMatRef.current.opacity = 0.92 * fade;
    }
  });

  return (
    <group ref={groupRef} position={lantern.origin}>
      {/* Warm Glowing Paper Lantern */}
      <mesh>
        <cylinderGeometry args={[0.24, 0.16, 0.42, 12]} />
        <meshStandardMaterial
          ref={bodyMatRef}
          color="#fb923c"
          emissive="#f59e0b"
          emissiveIntensity={1.9}
          transparent
          opacity={0.92}
          toneMapped={false}
        />
      </mesh>
      {/* Inner Flame Core */}
      <mesh position={[0, -0.05, 0]}>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshBasicMaterial color="#fef08a" toneMapped={false} />
      </mesh>
    </group>
  );
}

export function SkyLanterns() {
  const lanterns = useGameStore((s) => s.lanterns);

  return (
    <group>
      {lanterns.map((item) => (
        <RisingLantern key={item.id} lantern={item} />
      ))}
    </group>
  );
}
