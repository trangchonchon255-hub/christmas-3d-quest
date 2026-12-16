import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RewardType } from '../../data/tileRewards';

export function MiniRewardProp({
  type,
  scale = 1,
  spin = false,
}: {
  type: RewardType;
  scale?: number;
  spin?: boolean;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (spin && ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 2.1;
    }
  });

  return (
    <group ref={ref} scale={scale}>
      {type === 'bouquet' && (
        <group>
          {/* Wrapping cone */}
          <mesh position={[0, 0.14, 0]}>
            <coneGeometry args={[0.16, 0.28, 10]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.6} />
          </mesh>
          {/* Red & pink roses + snow buds */}
          <mesh position={[0, 0.3, 0]}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshStandardMaterial color="#e11d48" roughness={0.4} />
          </mesh>
          <mesh position={[-0.08, 0.27, 0.05]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#fb7185" roughness={0.4} />
          </mesh>
          <mesh position={[0.08, 0.27, 0.05]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#f43f5e" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.26, -0.07]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color="#ffffff" roughness={0.5} />
          </mesh>
        </group>
      )}

      {type === 'teddy' && (
        <group>
          {/* Body */}
          <mesh position={[0, 0.15, 0]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial color="#b45309" roughness={0.85} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 0.33, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial color="#b45309" roughness={0.85} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.09, 0.43, 0]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#92400e" roughness={0.85} />
          </mesh>
          <mesh position={[0.09, 0.43, 0]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#92400e" roughness={0.85} />
          </mesh>
          {/* Cute red scarf */}
          <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.09, 0.028, 8, 14]} />
            <meshStandardMaterial color="#dc2626" roughness={0.6} />
          </mesh>
          {/* Snout */}
          <mesh position={[0, 0.31, 0.1]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#fde68a" roughness={0.7} />
          </mesh>
        </group>
      )}

      {type === 'music' && (
        <group>
          {/* Golden Vinyl Disc + Musical Note */}
          <mesh position={[0, 0.22, 0]} rotation={[0.3, 0, 0]}>
            <cylinderGeometry args={[0.19, 0.19, 0.03, 20]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.23, 0]} rotation={[0.3, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.035, 16]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0.03, 0.39, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
            <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[-0.02, 0.3, 0]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      {type === 'cocoa' && (
        <group>
          {/* Mug */}
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.13, 0.11, 0.24, 14]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
          {/* Handle */}
          <mesh position={[0.13, 0.14, 0]}>
            <torusGeometry args={[0.06, 0.018, 8, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          {/* Cocoa + Marshmallows */}
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.115, 0.115, 0.03, 14]} />
            <meshStandardMaterial color="#451a03" roughness={0.5} />
          </mesh>
          <mesh position={[-0.04, 0.28, 0.02]}>
            <cylinderGeometry args={[0.03, 0.03, 0.04, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.7} />
          </mesh>
          <mesh position={[0.04, 0.28, -0.02]}>
            <cylinderGeometry args={[0.03, 0.03, 0.04, 8]} />
            <meshStandardMaterial color="#ffe4e6" roughness={0.7} />
          </mesh>
        </group>
      )}

      {type === 'gingerbread' && (
        <group position={[0, 0.22, 0]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.16, 0.06, 16]} />
            <meshStandardMaterial color="#b45309" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.035, 0]}>
            <torusGeometry args={[0.11, 0.016, 8, 16]} />
            <meshStandardMaterial color="#fff1f2" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#f43f5e" roughness={0.4} />
          </mesh>
        </group>
      )}
    </group>
  );
}
