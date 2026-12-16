import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Gender, useGameStore } from '../../store/useGameStore';
import {
  getStepYaw,
  PARTNER_SUMMIT_POS,
  PLAYER_SUMMIT_POS,
  STEP_POSITIONS,
  TOTAL_STEPS,
} from '../../utils/mountainPath';
import { musicBoxEngine } from '../../audio/musicBoxEngine';
import { ChibiModel } from './ChibiModel';
import { MiniRewardProp } from './MiniRewardProps';

interface ChibiCharacterProps {
  role: 'player' | 'partner';
  gender: Gender;
}

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.25);
  shape.bezierCurveTo(0, 0.25, -0.05, 0, -0.25, 0);
  shape.bezierCurveTo(-0.55, 0, -0.55, 0.35, -0.55, 0.35);
  shape.bezierCurveTo(-0.55, 0.55, -0.35, 0.77, 0, 0.95);
  shape.bezierCurveTo(0.35, 0.77, 0.55, 0.55, 0.55, 0.35);
  shape.bezierCurveTo(0.55, 0.35, 0.55, 0, 0.25, 0);
  shape.bezierCurveTo(0.1, 0, 0, 0.25, 0, 0.25);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  geo.center();
  geo.rotateZ(Math.PI);
  return geo;
}

function ReunionHearts({ intense }: { intense: boolean }) {
  const heartGeo = useMemo(() => createHeartGeometry(), []);
  useEffect(() => () => heartGeo.dispose(), [heartGeo]);

  const refs = useRef<Array<THREE.Mesh | null>>([]);
  const count = intense ? 18 : 10;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const m = refs.current[i];
      if (!m) continue;
      const phase = (t * (intense ? 0.68 : 0.45) + i / count) % 1;
      const angle = i * 1.4 + t * (intense ? 2.2 : 1.1);
      const spread = 0.2 + phase * (intense ? 1.15 : 0.72);
      m.position.set(
        Math.cos(angle) * spread,
        15.0 + phase * 2.9,
        2.05 + Math.sin(angle) * spread * 0.55
      );
      const s = (intense ? 0.28 : 0.22) * Math.sin(phase * Math.PI);
      m.scale.setScalar(Math.max(0.01, s));
      m.rotation.y = t * 1.6 + i;
    }
  });

  return (
    <group>
      {Array.from({ length: count }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          geometry={heartGeo}
        >
          <meshStandardMaterial
            color={i % 2 === 0 ? '#fb7185' : '#f43f5e'}
            emissive="#f43f5e"
            emissiveIntensity={1.3}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function AirKissHeartShower({
  burstId,
  origin,
}: {
  burstId: number;
  origin: [number, number, number];
}) {
  const heartGeo = useMemo(() => createHeartGeometry(), []);
  useEffect(() => () => heartGeo.dispose(), [heartGeo]);

  const startRef = useRef<number>(0);
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  const count = 16;

  useEffect(() => {
    if (burstId > 0) {
      startRef.current = Date.now();
    }
  }, [burstId]);

  useFrame(() => {
    if (burstId === 0 || !startRef.current) return;
    const age = (Date.now() - startRef.current) / 1000;
    for (let i = 0; i < count; i++) {
      const m = refs.current[i];
      if (!m) continue;
      if (age > 3.6) {
        m.visible = false;
        continue;
      }
      m.visible = true;
      const t = Math.min(1, age / 3.4);
      const ang = (i / count) * Math.PI * 2;
      const spread = t * 2.2;
      m.position.set(
        origin[0] + Math.cos(ang) * spread * 0.65,
        origin[1] + 1.5 + t * 6.5 + (i % 3) * 0.3,
        origin[2] + Math.sin(ang) * spread * 0.65
      );
      const s = 0.25 * Math.sin(t * Math.PI);
      m.scale.setScalar(Math.max(0.01, s));
      m.rotation.y = age * 2.4 + i;
    }
  });

  if (burstId === 0) return null;

  return (
    <group>
      {Array.from({ length: count }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          geometry={heartGeo}
        >
          <meshStandardMaterial
            color="#fb7185"
            emissive="#f43f5e"
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function ChibiCharacter({ role, gender }: ChibiCharacterProps) {
  const phase = useGameStore((s) => s.phase);
  const currentStep = useGameStore((s) => s.currentStep);
  const targetStep = useGameStore((s) => s.targetStep);
  const isMoving = useGameStore((s) => s.isMoving);
  const femaleDna = useGameStore((s) => s.femaleDna);
  const coupleAction = useGameStore((s) => s.coupleAction);
  const speechBubble = useGameStore((s) => s.speechBubble);
  const activeRewardToast = useGameStore((s) => s.activeRewardToast);
  const airKissBurstId = useGameStore((s) => s.airKissBurstId);

  const onStepLanded = useGameStore((s) => s.onStepLanded);
  const onMoveComplete = useGameStore((s) => s.onMoveComplete);

  const rootRef = useRef<THREE.Group>(null);
  const bodyBounceRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  const hopState = useRef<{
    active: boolean;
    fromStep: number;
    toStep: number;
    stepTime: number;
  }>({
    active: false,
    fromStep: 0,
    toStep: 0,
    stepTime: 0,
  });

  useEffect(() => {
    if (role === 'player' && isMoving && currentStep < targetStep) {
      hopState.current = {
        active: true,
        fromStep: currentStep,
        toStep: currentStep + 1,
        stepTime: 0,
      };
      musicBoxEngine.playHop(currentStep + 1);
    }
  }, [role, isMoving, currentStep, targetStep]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (!rootRef.current) return;

    if (role === 'partner') {
      const targetX =
        phase === 'reunion' && coupleAction === 'hug'
          ? 0.28
          : PARTNER_SUMMIT_POS[0];
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetX,
        dt * 5
      );
      rootRef.current.position.y = PARTNER_SUMMIT_POS[1];
      rootRef.current.position.z = PARTNER_SUMMIT_POS[2];

      if (phase === 'reunion') {
        rootRef.current.rotation.y = coupleAction === 'hug' ? -0.95 : -0.52;
        if (bodyBounceRef.current) {
          bodyBounceRef.current.position.y =
            coupleAction === 'hug' ? 0 : Math.abs(Math.sin(t * 3.8)) * 0.08;
          bodyBounceRef.current.rotation.z = coupleAction === 'hug' ? 0.08 : 0;
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.z =
            coupleAction === 'cocoa'
              ? -1.25 + Math.sin(t * 3) * 0.1
              : -0.65 + Math.sin(t * 4.5) * 0.28;
        }
        if (leftArmRef.current) {
          leftArmRef.current.rotation.z = coupleAction === 'hug' ? 1.15 : 0.25;
        }
      } else {
        rootRef.current.rotation.y = -0.3;
        if (bodyBounceRef.current) {
          bodyBounceRef.current.position.y = Math.sin(t * 2.2) * 0.03;
          bodyBounceRef.current.rotation.z = 0;
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.z = -2.1 + Math.sin(t * 4.5) * 0.35;
        }
      }
      return;
    }

    const hs = hopState.current;
    if (hs.active) {
      const STEP_DUR = 0.42;
      hs.stepTime += dt;
      const p = Math.min(1, hs.stepTime / STEP_DUR);
      const pFrom = STEP_POSITIONS[hs.fromStep];
      const pTo = STEP_POSITIONS[hs.toStep];

      const x = THREE.MathUtils.lerp(pFrom[0], pTo[0], p);
      const z = THREE.MathUtils.lerp(pFrom[2], pTo[2], p);
      const arc = Math.sin(p * Math.PI) * 0.85;
      const y = THREE.MathUtils.lerp(pFrom[1], pTo[1], p) + arc;

      rootRef.current.position.set(x, y, z);
      rootRef.current.rotation.y = Math.atan2(pTo[0] - pFrom[0], pTo[2] - pFrom[2]);

      if (leftArmRef.current) leftArmRef.current.rotation.z = 0.55;
      if (rightArmRef.current) rightArmRef.current.rotation.z = -0.55;

      if (p >= 1) {
        onStepLanded(hs.toStep);
        if (hs.toStep < targetStep) {
          hs.fromStep = hs.toStep;
          hs.toStep = hs.toStep + 1;
          hs.stepTime = 0;
          musicBoxEngine.playHop(hs.toStep);
        } else {
          hs.active = false;
          onMoveComplete();
        }
      }
    } else if (phase === 'reunion') {
      const targetX = coupleAction === 'hug' ? -0.28 : PLAYER_SUMMIT_POS[0];
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetX,
        dt * 5
      );
      rootRef.current.position.y = PLAYER_SUMMIT_POS[1];
      rootRef.current.position.z = PLAYER_SUMMIT_POS[2];
      rootRef.current.rotation.y = coupleAction === 'hug' ? 0.95 : 0.52;

      if (bodyBounceRef.current) {
        bodyBounceRef.current.position.y =
          coupleAction === 'hug' ? 0 : Math.abs(Math.sin(t * 3.8 + 0.5)) * 0.08;
        bodyBounceRef.current.rotation.z = coupleAction === 'hug' ? -0.08 : 0;
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.z = 0.65 - Math.sin(t * 4.5) * 0.28;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.z =
          coupleAction === 'cocoa'
            ? -1.25 + Math.sin(t * 3) * 0.1
            : coupleAction === 'hug'
            ? -1.15
            : -0.25;
      }
    } else {
      const restPos = STEP_POSITIONS[Math.min(TOTAL_STEPS, currentStep)];
      rootRef.current.position.set(...restPos);
      rootRef.current.rotation.y = getStepYaw(currentStep);

      if (bodyBounceRef.current) {
        bodyBounceRef.current.position.y = Math.sin(t * 2.4) * 0.025;
        bodyBounceRef.current.rotation.z = 0;
      }
      if (leftArmRef.current) leftArmRef.current.rotation.z = 0.25;
      if (rightArmRef.current) rightArmRef.current.rotation.z = -0.25;
    }
  });

  const showBubble = speechBubble && speechBubble.role === role;
  const showReward =
    role === 'player' &&
    activeRewardToast &&
    Date.now() - activeRewardToast.createdAt < 3000;

  return (
    <>
      {role === 'player' && phase === 'reunion' && (
        <ReunionHearts intense={coupleAction === 'hug'} />
      )}

      {role === 'player' && (
        <AirKissHeartShower
          burstId={airKissBurstId}
          origin={STEP_POSITIONS[Math.min(TOTAL_STEPS, currentStep)]}
        />
      )}

      <group
        ref={rootRef}
        position={role === 'partner' ? PARTNER_SUMMIT_POS : STEP_POSITIONS[0]}
      >
        <group ref={bodyBounceRef}>
          <ChibiModel
            gender={gender}
            dna={gender === 'female' ? femaleDna : undefined}
            isBlushing={phase === 'reunion' || coupleAction === 'hug'}
            holdingCocoa={phase === 'reunion' && coupleAction === 'cocoa'}
            leftArmRef={leftArmRef}
            rightArmRef={rightArmRef}
            blinkPhaseOffset={role === 'partner' ? 1.5 : 0}
          />
        </group>

        {showReward && activeRewardToast && (
          <group position={[0, 1.92, 0]}>
            <MiniRewardProp type={activeRewardToast.type} scale={1.15} spin />
          </group>
        )}

        {showBubble && speechBubble && (
          <Html
            position={[0, 2.05, 0]}
            center
            distanceFactor={12}
            zIndexRange={[10, 0]}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-2xl border border-amber-200/40 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 text-[11px] font-medium text-amber-100 shadow-lg">
              {speechBubble.text}
            </div>
          </Html>
        )}
      </group>
    </>
  );
}
