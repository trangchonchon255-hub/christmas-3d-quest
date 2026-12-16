import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Gender } from '../../store/useGameStore';
import { DEFAULT_FEMALE_DNA, FemaleChibiDNA } from '../../utils/chibiDna';

export interface ChibiModelProps {
  gender: Gender;
  dna?: FemaleChibiDNA;
  isBlushing?: boolean;
  holdingCocoa?: boolean;
  leftArmRef?: React.RefObject<THREE.Group>;
  rightArmRef?: React.RefObject<THREE.Group>;
  blinkPhaseOffset?: number;
}

function CocoaMugInHand() {
  const puff1 = useRef<THREE.Mesh>(null);
  const puff2 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (puff1.current) {
      const p = (t * 0.7) % 1;
      puff1.current.position.y = 0.16 + p * 0.28;
      puff1.current.scale.setScalar(0.5 + p * 0.6);
    }
    if (puff2.current) {
      const p = (t * 0.7 + 0.5) % 1;
      puff2.current.position.y = 0.16 + p * 0.28;
      puff2.current.scale.setScalar(0.5 + p * 0.6);
    }
  });

  return (
    <group position={[0.08, -0.26, 0.12]}>
      <mesh>
        <cylinderGeometry args={[0.075, 0.065, 0.14, 12]} />
        <meshStandardMaterial color="#dc2626" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.02, 12]} />
        <meshStandardMaterial color="#451a03" roughness={0.5} />
      </mesh>
      <mesh ref={puff1} position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
      </mesh>
      <mesh ref={puff2} position={[0.02, 0.22, 0]}>
        <sphereGeometry args={[0.026, 8, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.42} />
      </mesh>
    </group>
  );
}

export function ChibiModel({
  gender,
  dna = DEFAULT_FEMALE_DNA,
  isBlushing = false,
  holdingCocoa = false,
  leftArmRef,
  rightArmRef,
  blinkPhaseOffset = 0,
}: ChibiModelProps) {
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const blinkCycle = (t + blinkPhaseOffset) % 3.6;
    const eyeScaleY = blinkCycle > 3.45 ? 0.12 : 1.0;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY;
  });

  const isMale = gender === 'male';
  const coatColor = isMale ? '#b91c1c' : dna.outfitColor;
  const scarfColor = isMale ? '#15803d' : '#fbbf24';
  const hairColor = isMale ? '#1e293b' : dna.hairColor;
  const skinTone = isMale ? '#fde2c8' : dna.skinTone;
  const blushOpacity = isBlushing ? 0.9 : 0.62;

  return (
    <group>
      {/* Boots grounded strictly at y = 0 */}
      <mesh position={[-0.12, 0.08, 0.03]} castShadow>
        <boxGeometry args={[0.14, 0.16, 0.22]} />
        <meshStandardMaterial color="#3b2314" roughness={0.7} />
      </mesh>
      <mesh position={[0.12, 0.08, 0.03]} castShadow>
        <boxGeometry args={[0.14, 0.16, 0.22]} />
        <meshStandardMaterial color="#3b2314" roughness={0.7} />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.12, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.075, 0.24, 10]} />
        <meshStandardMaterial color={isMale ? '#1e293b' : '#fde8e8'} roughness={0.8} />
      </mesh>
      <mesh position={[0.12, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.075, 0.24, 10]} />
        <meshStandardMaterial color={isMale ? '#1e293b' : '#fde8e8'} roughness={0.8} />
      </mesh>

      {/* Torso / Outfit */}
      {isMale ? (
        <group>
          <mesh position={[0, 0.58, 0]} castShadow>
            <cylinderGeometry args={[0.21, 0.27, 0.52, 16]} />
            <meshStandardMaterial color={coatColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.275, 0.285, 0.09, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.64, 0.22]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.5, 0.24]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.6} roughness={0.25} />
          </mesh>
        </group>
      ) : (
        <group>
          <mesh position={[0, 0.54, 0]} castShadow>
            <coneGeometry args={[0.34, 0.58, 18]} />
            <meshStandardMaterial color={coatColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <torusGeometry args={[0.32, 0.045, 10, 20]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.85} />
          </mesh>
        </group>
      )}

      {/* Cozy Scarf */}
      <mesh position={[0, 0.83, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.21, 0.065, 10, 18]} />
        <meshStandardMaterial color={scarfColor} roughness={0.75} />
      </mesh>
      <mesh position={[0.14, 0.68, 0.16]} rotation={[0.2, 0, -0.22]}>
        <boxGeometry args={[0.1, 0.28, 0.05]} />
        <meshStandardMaterial color={scarfColor} roughness={0.75} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.25, 0.74, 0]}>
        <mesh position={[-0.05, -0.14, 0]} rotation={[0, 0, -0.25]} castShadow>
          <capsuleGeometry args={[0.06, 0.2, 6, 10]} />
          <meshStandardMaterial color={coatColor} roughness={0.7} />
        </mesh>
        <mesh position={[-0.09, -0.27, 0]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color={skinTone} roughness={0.6} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={rightArmRef} position={[0.25, 0.74, 0]}>
        <mesh position={[0.05, -0.14, 0]} rotation={[0, 0, 0.25]} castShadow>
          <capsuleGeometry args={[0.06, 0.2, 6, 10]} />
          <meshStandardMaterial color={coatColor} roughness={0.7} />
        </mesh>
        <mesh position={[0.09, -0.27, 0]}>
          <sphereGeometry args={[0.065, 10, 10]} />
          <meshStandardMaterial color={skinTone} roughness={0.6} />
        </mesh>
        {holdingCocoa && <CocoaMugInHand />}
      </group>

      {/* Chibi Head */}
      <group position={[0, 1.17, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.33, 28, 28]} />
          <meshStandardMaterial color={skinTone} roughness={0.55} />
        </mesh>

        {/* Hair Styles */}
        {isMale ? (
          <group>
            <mesh position={[0, 0.08, -0.05]}>
              <sphereGeometry
                args={[0.338, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]}
              />
              <meshStandardMaterial color={hairColor} roughness={0.8} />
            </mesh>
            <mesh position={[-0.1, 0.19, 0.26]} rotation={[0.4, -0.2, 0.2]}>
              <coneGeometry args={[0.08, 0.16, 8]} />
              <meshStandardMaterial color={hairColor} roughness={0.8} />
            </mesh>
            <mesh position={[0.08, 0.2, 0.26]} rotation={[0.4, 0.2, -0.2]}>
              <coneGeometry args={[0.08, 0.16, 8]} />
              <meshStandardMaterial color={hairColor} roughness={0.8} />
            </mesh>
          </group>
        ) : (
          <group>
            {/* Base hair crown + layered front bangs */}
            <mesh position={[0, 0.06, -0.04]}>
              <sphereGeometry
                args={[0.345, 22, 22, 0, Math.PI * 2, 0, Math.PI * 0.62]}
              />
              <meshStandardMaterial color={hairColor} roughness={0.75} />
            </mesh>
            <mesh position={[-0.13, 0.16, 0.25]} rotation={[0.3, -0.2, 0.35]}>
              <sphereGeometry args={[0.11, 12, 12]} />
              <meshStandardMaterial color={hairColor} roughness={0.75} />
            </mesh>
            <mesh position={[0.13, 0.16, 0.25]} rotation={[0.3, 0.2, -0.35]}>
              <sphereGeometry args={[0.11, 12, 12]} />
              <meshStandardMaterial color={hairColor} roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.19, 0.24]}>
              <sphereGeometry args={[0.1, 12, 12]} />
              <meshStandardMaterial color={hairColor} roughness={0.75} />
            </mesh>

            {/* Hair style silhouettes */}
            {dna.hairStyle === 'long' && (
              <>
                <mesh position={[0, -0.15, -0.24]} castShadow>
                  <capsuleGeometry args={[0.21, 0.38, 8, 12]} />
                  <meshStandardMaterial color={hairColor} roughness={0.75} />
                </mesh>
                <mesh position={[-0.27, -0.12, -0.02]}>
                  <capsuleGeometry args={[0.085, 0.32, 6, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.75} />
                </mesh>
                <mesh position={[0.27, -0.12, -0.02]}>
                  <capsuleGeometry args={[0.085, 0.32, 6, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.75} />
                </mesh>
              </>
            )}

            {dna.hairStyle === 'short' && (
              <>
                <mesh position={[0, -0.04, -0.21]}>
                  <sphereGeometry args={[0.23, 14, 14]} />
                  <meshStandardMaterial color={hairColor} roughness={0.75} />
                </mesh>
                <mesh position={[-0.27, -0.02, -0.02]}>
                  <capsuleGeometry args={[0.075, 0.14, 6, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.75} />
                </mesh>
                <mesh position={[0.27, -0.02, -0.02]}>
                  <capsuleGeometry args={[0.075, 0.14, 6, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.75} />
                </mesh>
              </>
            )}

            {dna.hairStyle === 'ponytail' && (
              <mesh position={[0, 0.04, -0.35]} rotation={[0.45, 0, 0]} castShadow>
                <capsuleGeometry args={[0.12, 0.38, 8, 12]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
            )}

            {dna.hairStyle === 'twintails' && (
              <>
                <mesh position={[-0.36, -0.08, -0.06]} rotation={[0, 0, -0.22]} castShadow>
                  <capsuleGeometry args={[0.095, 0.36, 8, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.75} />
                </mesh>
                <mesh position={[0.36, -0.08, -0.06]} rotation={[0, 0, 0.22]} castShadow>
                  <capsuleGeometry args={[0.095, 0.36, 8, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.75} />
                </mesh>
              </>
            )}

            {dna.hairStyle === 'bun' && (
              <mesh position={[0, 0.36, -0.14]}>
                <sphereGeometry args={[0.15, 14, 14]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
            )}
          </group>
        )}

        {/* Expressive Cute Face */}
        {/* Big Shiny Eyes */}
        <mesh ref={leftEyeRef} position={[-0.115, 0.015, 0.295]}>
          <sphereGeometry args={[0.052, 14, 14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.1} />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.115, 0.015, 0.295]}>
          <sphereGeometry args={[0.052, 14, 14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.1} />
        </mesh>
        {/* Double Eye Catchlights */}
        <mesh position={[-0.132, 0.036, 0.338]}>
          <sphereGeometry args={[0.017, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.098, 0.036, 0.338]}>
          <sphereGeometry args={[0.017, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-0.098, -0.004, 0.337]}>
          <sphereGeometry args={[0.009, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.132, -0.004, 0.337]}>
          <sphereGeometry args={[0.009, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Cute Tiny Nose */}
        <mesh position={[0, -0.04, 0.328]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshStandardMaterial color="#f5a998" roughness={0.5} />
        </mesh>

        {/* Curved Smile */}
        <mesh position={[0, -0.09, 0.305]} rotation={[0.1, 0, Math.PI]}>
          <torusGeometry args={[0.045, 0.011, 8, 14, Math.PI]} />
          <meshStandardMaterial color="#be123c" roughness={0.4} />
        </mesh>

        {/* Rosy Cheeks */}
        <mesh position={[-0.195, -0.055, 0.25]} scale={[1.3, 0.8, 0.5]}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshStandardMaterial color="#fb7185" transparent opacity={blushOpacity} />
        </mesh>
        <mesh position={[0.195, -0.055, 0.25]} scale={[1.3, 0.8, 0.5]}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshStandardMaterial color="#fb7185" transparent opacity={blushOpacity} />
        </mesh>

        {/* Optional Round Glasses (Female DNA) */}
        {!isMale && dna.hasGlasses && (
          <group position={[0, 0.015, 0.33]}>
            <mesh position={[-0.115, 0, 0]}>
              <torusGeometry args={[0.072, 0.009, 8, 18]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.25} />
            </mesh>
            <mesh position={[0.115, 0, 0]}>
              <torusGeometry args={[0.072, 0.009, 8, 18]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.007, 0.007, 0.085, 6]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.25} />
            </mesh>
          </group>
        )}

        {/* Head Accessories */}
        {(isMale || dna.accessory === 'santaHat') && (
          <group
            position={[0, 0.24, -0.02]}
            rotation={[-0.12, 0, isMale ? 0.08 : -0.08]}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.29, 0.065, 10, 22]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.22, 0]} castShadow>
              <coneGeometry args={[0.26, 0.48, 16]} />
              <meshStandardMaterial color="#dc2626" roughness={0.6} />
            </mesh>
            <mesh position={[0.04, 0.46, -0.03]}>
              <sphereGeometry args={[0.075, 12, 12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.85} />
            </mesh>
          </group>
        )}

        {!isMale && dna.accessory === 'bow' && (
          <group position={[0.16, 0.26, 0.12]} rotation={[0, 0.2, -0.3]}>
            <mesh position={[-0.07, 0, 0]} rotation={[0, 0, 0.35]}>
              <coneGeometry args={[0.065, 0.12, 8]} />
              <meshStandardMaterial color="#f43f5e" roughness={0.45} />
            </mesh>
            <mesh position={[0.07, 0, 0]} rotation={[0, 0, -0.35]}>
              <coneGeometry args={[0.065, 0.12, 8]} />
              <meshStandardMaterial color="#f43f5e" roughness={0.45} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.04, 10, 10]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.35} />
            </mesh>
          </group>
        )}

        {!isMale && dna.accessory === 'beret' && (
          <group position={[0.04, 0.27, -0.03]} rotation={[-0.1, 0, -0.22]}>
            <mesh scale={[1.15, 0.42, 1.15]}>
              <sphereGeometry args={[0.28, 18, 14]} />
              <meshStandardMaterial color="#be123c" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.07, 6]} />
              <meshStandardMaterial color="#881337" />
            </mesh>
          </group>
        )}

        {!isMale && dna.accessory === 'earmuffs' && (
          <group>
            <mesh position={[0, 0.08, 0]}>
              <torusGeometry args={[0.355, 0.025, 8, 24, Math.PI]} />
              <meshStandardMaterial color="#f43f5e" roughness={0.5} />
            </mesh>
            <mesh position={[-0.35, 0.02, 0]}>
              <sphereGeometry args={[0.095, 12, 12]} />
              <meshStandardMaterial color="#fff1f2" roughness={0.85} />
            </mesh>
            <mesh position={[0.35, 0.02, 0]}>
              <sphereGeometry args={[0.095, 12, 12]} />
              <meshStandardMaterial color="#fff1f2" roughness={0.85} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
