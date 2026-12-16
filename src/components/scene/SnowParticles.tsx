import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { getSoftCircleTexture } from '../../utils/particleTextures';

interface SnowLayerProps {
  count: number;
  size: number;
  speedScale: number;
  opacity: number;
  texture: THREE.Texture;
  color?: string;
}

function SnowLayer({
  count,
  size,
  speedScale,
  opacity,
  texture,
  color = '#ffffff',
}: SnowLayerProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const snowGlobeShakeUntil = useGameStore((s) => s.snowGlobeShakeUntil);

  const { geometry, speeds, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const ph = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 76;
      positions[i * 3 + 1] = Math.random() * 38;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 76;
      spd[i] = (0.9 + Math.random() * 1.4) * speedScale;
      ph[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, speeds: spd, phases: ph };
  }, [count, speedScale]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }, delta) => {
    if (!pointsRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const now = Date.now();
    const isShaking = now < snowGlobeShakeUntil;
    const shakeStrength = isShaking
      ? Math.min(1, (snowGlobeShakeUntil - now) / 1400)
      : 0;

    const posAttr = pointsRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const x = arr[ix];
      const z = arr[ix + 2];

      if (shakeStrength > 0.02) {
        // Circular vortex swirl around the mountain
        const swirlSpeed = 2.6 * shakeStrength * dt;
        const cosA = Math.cos(swirlSpeed);
        const sinA = Math.sin(swirlSpeed);
        arr[ix] = x * cosA - z * sinA;
        arr[ix + 2] = x * sinA + z * cosA;
        arr[ix + 1] +=
          (Math.sin(t * 4 + phases[i]) * 1.4 - speeds[i] * 0.4) * dt;
      } else {
        arr[ix + 1] -= speeds[i] * dt;
        arr[ix] += Math.sin(t * 0.8 + phases[i]) * 0.45 * dt;
        arr[ix + 2] += Math.cos(t * 0.65 + phases[i]) * 0.35 * dt;
      }

      if (arr[ix + 1] < 0) {
        arr[ix + 1] = 38;
        arr[ix] = (Math.random() - 0.5) * 76;
        arr[ix + 2] = (Math.random() - 0.5) * 76;
      } else if (arr[ix + 1] > 40) {
        arr[ix + 1] = 2;
      }
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        map={texture}
        color={color}
        size={size}
        transparent
        alphaTest={0.01}
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

export function SnowParticles() {
  const texture = useMemo(() => getSoftCircleTexture(), []);
  const snowGlobeShakeUntil = useGameStore((s) => s.snowGlobeShakeUntil);
  const isShaking = Date.now() < snowGlobeShakeUntil;
  const isMobile =
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 ||
      Boolean(window.matchMedia?.('(pointer: coarse)').matches));

  return (
    <group>
      <SnowLayer
        count={isMobile ? 800 : 1500}
        size={0.28}
        speedScale={1.0}
        opacity={0.75}
        texture={texture}
      />
      <SnowLayer
        count={isMobile ? 500 : 900}
        size={0.46}
        speedScale={1.35}
        opacity={0.9}
        texture={texture}
      />
      {isShaking && (
        <SnowLayer
          count={isMobile ? 250 : 450}
          size={0.38}
          speedScale={1.5}
          opacity={0.85}
          texture={texture}
          color="#fde047"
        />
      )}
    </group>
  );
}
