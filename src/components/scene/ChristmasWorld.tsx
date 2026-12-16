import { Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { STEP_POSITIONS, TOTAL_STEPS } from '../../utils/mountainPath';
import { SnowyMountain } from './SnowyMountain';
import { SkyAndAurora } from './SkyAndAurora';
import { SnowParticles } from './SnowParticles';
import { ChibiCharacter } from './ChibiCharacter';
import { Dice3D } from './Dice3D';
import { SummitTreeAndChest } from './SummitTreeAndChest';
import { SantaSleigh } from './SantaSleigh';
import { SkyLanterns } from './SkyLanterns';

function CameraDirector({
  controlsRef,
  isTransitioningRef,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  isTransitioningRef: React.MutableRefObject<boolean>;
}) {
  const cameraMode = useGameStore((s) => s.cameraMode);
  const cameraFocusTrigger = useGameStore((s) => s.cameraFocusTrigger);
  const phase = useGameStore((s) => s.phase);
  const { camera, size } = useThree();

  const goalTarget = useRef(new THREE.Vector3(0, 5, 0));
  const goalPos = useRef(new THREE.Vector3(14, 10, 22));

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;

    if (phase === 'welcome') {
      const portrait = size.width < 760;
      camera.position.set(19, 14, 39);
      camera.fov = portrait ? 59 : 43;
      camera.setViewOffset(
        size.width,
        size.height,
        portrait ? 0 : -size.width * 0.185,
        portrait ? -size.height * 0.015 : 0,
        size.width,
        size.height
      );
      controlsRef.current?.target.set(0, 8.5, 0);
      controlsRef.current?.update();
      return;
    }

    camera.fov = size.width < 760 ? 55 : 46;
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }, [camera, controlsRef, phase, size.height, size.width]);

  useEffect(() => {
    if (!cameraFocusTrigger) return;

    if (cameraFocusTrigger.type === 'summit') {
      goalTarget.current.set(0, 15.1, 0.85);
      goalPos.current.set(0, 17.5, 9.8);
      isTransitioningRef.current = true;
      return;
    }

    if (cameraFocusTrigger.type === 'overview') {
      goalTarget.current.set(0, 7.5, 0);
      goalPos.current.set(0, 15, 33);
      isTransitioningRef.current = true;
      return;
    }

    // One-shot focus on current step
    const stepIdx = Math.min(
      TOTAL_STEPS,
      Math.max(0, cameraFocusTrigger.step ?? 0)
    );
    const p = STEP_POSITIONS[stepIdx];
    const radialOut = new THREE.Vector3(p[0], 0, p[2]);
    if (radialOut.lengthSq() < 0.01) {
      radialOut.set(0, 0, 1);
    } else {
      radialOut.normalize();
    }

    goalTarget.current.set(p[0], p[1] + 1.1, p[2]);
    goalPos.current.set(
      p[0] + radialOut.x * 10.5,
      p[1] + 3.6,
      p[2] + radialOut.z * 10.5
    );
    isTransitioningRef.current = true;
  }, [cameraFocusTrigger, isTransitioningRef]);

  useFrame(({ camera }, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioningRef.current) {
      const goal = goalPos.current;
      const blend = 1 - Math.exp(-delta * 3.8);
      const angle = Math.atan2(camera.position.x, camera.position.z);
      const turn = Math.atan2(goal.x, goal.z) - angle;
      const nextAngle = angle + Math.atan2(Math.sin(turn), Math.cos(turn)) * blend;
      const radius = THREE.MathUtils.lerp(
        Math.hypot(camera.position.x, camera.position.z),
        Math.hypot(goal.x, goal.z),
        blend
      );
      camera.position.set(
        Math.sin(nextAngle) * radius,
        THREE.MathUtils.lerp(camera.position.y, goal.y, blend),
        Math.cos(nextAngle) * radius
      );
      controls.target.lerp(goalTarget.current, blend);

      if (
        camera.position.distanceTo(goalPos.current) < 0.08 &&
        controls.target.distanceTo(goalTarget.current) < 0.08
      ) {
        camera.position.copy(goalPos.current);
        controls.target.copy(goalTarget.current);
        isTransitioningRef.current = false;
      }
      controls.update();
    } else if (cameraMode === 'cinematic') {
      controls.update();
    }
  });

  return null;
}

export function ChristmasWorld() {
  const phase = useGameStore((s) => s.phase);
  const playerGender = useGameStore((s) => s.playerGender);
  const partnerGender = useGameStore((s) => s.partnerGender);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const setCameraMode = useGameStore((s) => s.setCameraMode);

  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isTransitioningRef = useRef(false);
  const isMobile =
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 ||
      Boolean(window.matchMedia?.('(pointer: coarse)').matches));

  return (
    <div className="canvas-container fixed inset-0 w-full h-full">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [14, 10, 22], fov: 46, near: 0.1, far: 260 }}
        gl={{
          preserveDrawingBuffer: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <color attach="background" args={['#050918']} />
        <fog attach="fog" args={['#192d49', 37, 101]} />

        <ambientLight intensity={0.46} color="#b6cfff" />
        <hemisphereLight args={['#cce8ff', '#24354f', 0.95]} />
        <directionalLight position={[12, 14, 19]} color="#a4d8ff" intensity={1.15} />
        <directionalLight
          position={[-18, 32, -22]}
          intensity={1.5}
          color="#fef3c7"
          castShadow
          shadow-mapSize={isMobile ? [512, 512] : [1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={90}
          shadow-camera-left={-22}
          shadow-camera-right={22}
          shadow-camera-top={26}
          shadow-camera-bottom={-10}
        />
        <pointLight
          position={[0, 17, 0.5]}
          color="#fde68a"
          intensity={2.2}
          distance={14}
        />

        <Suspense fallback={null}>
          <SkyAndAurora />
          <SnowParticles />
          <SnowyMountain />
          <SummitTreeAndChest />
          <SantaSleigh />
          <SkyLanterns />
          <Dice3D />
          <ChibiCharacter role="player" gender={playerGender} />
          <ChibiCharacter role="partner" gender={partnerGender} />

          <EffectComposer multisampling={0}>
            <Bloom
              luminanceThreshold={0.85}
              mipmapBlur
              intensity={0.68}
              radius={0.62}
            />
            <Vignette offset={0.28} darkness={0.36} />
          </EffectComposer>
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          enabled={phase !== 'welcome'}
          enableDamping
          dampingFactor={0.07}
          enablePan={false}
          enableZoom
          enableRotate
          rotateSpeed={isMobile ? 0.72 : 0.85}
          zoomSpeed={isMobile ? 0.85 : 1.0}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN,
          }}
          minDistance={5.5}
          maxDistance={50}
          minPolarAngle={0.18}
          maxPolarAngle={Math.PI * 0.48}
          autoRotate={cameraMode === 'cinematic'}
          autoRotateSpeed={0.65}
          onStart={() => {
            isTransitioningRef.current = false;
            if (useGameStore.getState().cameraMode !== 'free') {
              setCameraMode('free');
            }
          }}
        />
        <CameraDirector
          controlsRef={controlsRef}
          isTransitioningRef={isTransitioningRef}
        />
      </Canvas>
    </div>
  );
}
