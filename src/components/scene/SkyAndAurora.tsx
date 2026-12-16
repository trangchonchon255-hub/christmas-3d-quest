import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { CHEST_POS, HEART_STAR_POSITIONS, TOTAL_STEPS } from '../../utils/mountainPath';
import { getSoftCircleTexture } from '../../utils/particleTextures';

const SKY_VERTEX_SHADER = `
  varying vec3 vDirection;

  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = `
  varying vec3 vDirection;

  float ridge(float angle, float offset) {
    return 0.074 + abs(sin(angle * 5.0 + offset)) * 0.06
      + abs(sin(angle * 9.0 - offset)) * 0.046
      + abs(sin(angle * 19.0 + offset)) * 0.019;
  }

  void main() {
    vec3 direction = normalize(vDirection);
    float elevation = direction.y;
    float angle = atan(direction.x, direction.z);
    vec3 zenith = vec3(0.005, 0.016, 0.032);
    vec3 horizon = vec3(0.047, 0.105, 0.158);
    vec3 sky = mix(horizon, zenith, smoothstep(0.0, 0.76, elevation));
    vec3 moonDirection = normalize(vec3(-22.0, 22.0, -34.0));
    sky += vec3(0.042, 0.081, 0.081) * pow(max(dot(direction, moonDirection), 0.0), 8.0);

    float farRange = 1.0 - smoothstep(-0.003, 0.005, elevation - ridge(angle, 1.8));
    float nearRange = 1.0 - smoothstep(-0.004, 0.004, elevation - ridge(angle, 4.3) * 0.65);
    sky = mix(sky, vec3(0.029, 0.059, 0.093), farRange);
    sky = mix(sky, vec3(0.016, 0.033, 0.058), nearRange);
    gl_FragColor = vec4(sky, 1.0);
    #include <colorspace_fragment>
  }
`;

const AURORA_VERTEX_SHADER = `
  varying vec2 vUv;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.x * 0.14 + uTime * 0.45) * 1.4
               + cos(pos.x * 0.28 - uTime * 0.35) * 0.85;
    pos.z += wave * (0.4 + uv.y * 0.9);
    pos.y += sin(pos.x * 0.09 + uTime * 0.25) * 0.7;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const AURORA_FRAGMENT_SHADER = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uOffset;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float n1 = fbm(vec2(uv.x * 4.8 + uTime * 0.08 + uOffset, uv.y * 1.8 - uTime * 0.06));
    float n2 = fbm(vec2(uv.x * 8.5 - uTime * 0.12 + uOffset * 2.0, uv.y * 2.4 + uTime * 0.04));
    float curtain = smoothstep(0.28, 0.85, n1 * 0.65 + n2 * 0.45);

    float verticalFade = smoothstep(0.0, 0.25, uv.y) * (1.0 - smoothstep(0.45, 1.0, uv.y));
    float edgeFade = smoothstep(0.0, 0.14, uv.x) * (1.0 - smoothstep(0.86, 1.0, uv.x));

    vec3 emerald = vec3(0.10, 0.96, 0.66);
    vec3 cyan = vec3(0.18, 0.82, 0.98);
    vec3 violet = vec3(0.66, 0.33, 0.97);
    vec3 rose = vec3(0.96, 0.42, 0.72);

    vec3 col = mix(emerald, cyan, smoothstep(0.2, 0.6, uv.y));
    col = mix(col, violet, smoothstep(0.5, 0.88, uv.y + n2 * 0.25));
    col = mix(col, rose, smoothstep(0.65, 0.98, n1) * 0.45);

    float alpha = curtain * verticalFade * edgeFade * 0.72;
    gl_FragColor = vec4(col * 1.35, alpha);
  }
`;

function createMoonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(110, 100, 16, 128, 128, 128);
  grad.addColorStop(0, '#fffdf5');
  grad.addColorStop(0.65, '#f8f0d8');
  grad.addColorStop(1, '#dfd2b5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const craters = [
    [82, 88, 22, 0.14],
    [156, 74, 15, 0.11],
    [140, 152, 28, 0.12],
    [76, 165, 14, 0.1],
    [182, 132, 18, 0.09],
  ];
  for (const [cx, cy, r, op] of craters) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(120, 110, 95, ${op})`;
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function ShootingStarMesh({
  startPoint,
  createdAt,
}: {
  startPoint: [number, number, number];
  createdAt: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const headMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const tailMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const dir = useMemo(
    () => new THREE.Vector3(-0.85, -0.45, 0.25).normalize(),
    []
  );

  useFrame(() => {
    const age = (Date.now() - createdAt) / 1000;
    const progress = Math.min(1, age / 1.8);
    if (!groupRef.current) return;

    const dist = progress * 34;
    groupRef.current.position.set(
      startPoint[0] + dir.x * dist,
      startPoint[1] + dir.y * dist,
      startPoint[2] + dir.z * dist
    );

    const fade = Math.sin(progress * Math.PI);
    groupRef.current.visible = age < 1.85;
    if (headMatRef.current) headMatRef.current.opacity = fade;
    if (tailMatRef.current) tailMatRef.current.opacity = fade * 0.78;
  });

  return (
    <group ref={groupRef} position={startPoint}>
      <mesh>
        <sphereGeometry args={[0.26, 12, 12]} />
        <meshBasicMaterial
          ref={headMatRef}
          color="#fef08a"
          transparent
          opacity={1}
          toneMapped={false}
        />
      </mesh>
      <mesh
        position={[dir.x * -2.6, dir.y * -2.6, dir.z * -2.6]}
        rotation={[0.4, 0.2, 1.1]}
      >
        <cylinderGeometry args={[0.02, 0.16, 5.5, 8]} />
        <meshBasicMaterial
          ref={tailMatRef}
          color="#bae6fd"
          transparent
          opacity={0.75}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function SkyInitials({
  playerName,
  partnerName,
}: {
  playerName: string;
  partnerName: string;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);
  const spawnTimeRef = useRef(Date.now());
  const texture = useMemo(() => getSoftCircleTexture(), []);

  const initialA = (playerName.trim()[0] || 'A').toUpperCase();
  const initialB = (partnerName.trim()[0] || 'B').toUpperCase();
  const label = `${initialA} ♥ ${initialB}`;

  const { geometry, startPositions, targetPositions } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 84;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 58px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2);

    const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const targets: number[] = [];
    for (let y = 0; y < canvas.height; y += 3) {
      for (let x = 0; x < canvas.width; x += 3) {
        const idx = (y * canvas.width + x) * 4;
        if (img[idx] > 110) {
          const wx = (x - canvas.width / 2) * 0.085;
          const wy = 21.8 + (canvas.height / 2 - y) * 0.085;
          const wz = -19.5 + (Math.random() - 0.5) * 0.35;
          targets.push(wx, wy, wz);
        }
      }
    }

    const count = targets.length / 3;
    const pos = new Float32Array(count * 3);
    const start = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const cGold = new THREE.Color('#fde047');
    const cRose = new THREE.Color('#fda4af');

    for (let i = 0; i < count; i++) {
      start[i * 3] = CHEST_POS[0] + (Math.random() - 0.5) * 0.5;
      start[i * 3 + 1] = CHEST_POS[1] + 0.5;
      start[i * 3 + 2] = CHEST_POS[2] + (Math.random() - 0.5) * 0.5;
      pos[i * 3] = start[i * 3];
      pos[i * 3 + 1] = start[i * 3 + 1];
      pos[i * 3 + 2] = start[i * 3 + 2];

      const c = i % 4 === 0 ? cRose : cGold;
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    return {
      geometry: geo,
      startPositions: start,
      targetPositions: new Float32Array(targets),
    };
  }, [label]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    if (!pointsRef.current || !matRef.current) return;
    const age = (Date.now() - spawnTimeRef.current) / 1000;
    const p = Math.min(1, age / 2.2);
    const ease = 1 - Math.pow(1 - p, 3);
    const t = clock.getElapsedTime();

    const posAttr = pointsRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const count = targetPositions.length / 3;

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const shimmer = p >= 1 ? Math.sin(t * 2.5 + i * 0.2) * 0.04 : 0;
      arr[ix] = THREE.MathUtils.lerp(
        startPositions[ix],
        targetPositions[ix],
        ease
      );
      arr[ix + 1] =
        THREE.MathUtils.lerp(
          startPositions[ix + 1],
          targetPositions[ix + 1],
          ease
        ) + shimmer;
      arr[ix + 2] = THREE.MathUtils.lerp(
        startPositions[ix + 2],
        targetPositions[ix + 2],
        ease
      );
    }
    posAttr.needsUpdate = true;
    matRef.current.opacity = 0.85 + Math.sin(t * 2.4) * 0.12;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        ref={matRef}
        map={texture}
        vertexColors
        size={0.34}
        transparent
        alphaTest={0.01}
        opacity={0.95}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

export function SkyAndAurora() {
  const litStarCount = useGameStore((s) => s.litStarCount);
  const shootingStars = useGameStore((s) => s.shootingStars);
  const spawnShootingStar = useGameStore((s) => s.spawnShootingStar);
  const isChestOpen = useGameStore((s) => s.isChestOpen);
  const playerName = useGameStore((s) => s.playerName);
  const partnerName = useGameStore((s) => s.partnerName);

  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const auroraMat1 = useRef<THREE.ShaderMaterial>(null);
  const auroraMat2 = useRef<THREE.ShaderMaterial>(null);
  const starGroupRef = useRef<THREE.Group>(null);

  const moonTex = useMemo(() => createMoonTexture(), []);
  const softCircleTex = useMemo(() => getSoftCircleTexture(), []);
  useEffect(() => () => moonTex.dispose(), [moonTex]);

  const auroraUniforms1 = useMemo(
    () => ({
      uTime: { value: 0 },
      uOffset: { value: 0.0 },
    }),
    []
  );
  const auroraUniforms2 = useMemo(
    () => ({
      uTime: { value: 0 },
      uOffset: { value: 4.2 },
    }),
    []
  );

  const starGeo = useMemo(() => {
    const count = 1450;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cWhite = new THREE.Color('#f8fafc');
    const cBlue = new THREE.Color('#bae6fd');
    const cGold = new THREE.Color('#fde68a');

    for (let i = 0; i < count; i++) {
      const r = 65 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.92 + 0.05);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) + 2;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const pick = Math.random();
      const col = pick < 0.65 ? cWhite : pick < 0.86 ? cBlue : cGold;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  useEffect(() => () => starGeo.dispose(), [starGeo]);

  const heartSegments = useMemo(() => {
    const segs: Array<[number, number, number][]> = [];
    const lit = Math.min(TOTAL_STEPS, litStarCount);
    for (let i = 0; i < lit - 1; i++) {
      segs.push([HEART_STAR_POSITIONS[i], HEART_STAR_POSITIONS[i + 1]]);
    }
    if (lit >= TOTAL_STEPS) {
      segs.push([
        HEART_STAR_POSITIONS[TOTAL_STEPS - 1],
        HEART_STAR_POSITIONS[0],
      ]);
    }
    return segs;
  }, [litStarCount]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (auroraMat1.current) auroraMat1.current.uniforms.uTime.value = t;
    if (auroraMat2.current) auroraMat2.current.uniforms.uTime.value = t;
    if (starGroupRef.current) {
      starGroupRef.current.rotation.y = t * 0.005;
    }
  });

  const handleSkyPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!e.isPrimary) {
      pointerDownPos.current = null;
      return;
    }
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleSkyPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!e.isPrimary || !pointerDownPos.current) return;
    const dx = e.clientX - pointerDownPos.current.x;
    const dy = e.clientY - pointerDownPos.current.y;
    pointerDownPos.current = null;
    if (Math.hypot(dx, dy) > 12) return;

    const p = e.point;
    const dir = p.clone().normalize();
    const spawnDist = 42;
    const sx = dir.x * spawnDist + 8;
    const sy = Math.max(18, dir.y * spawnDist + 8);
    const sz = Math.min(-10, dir.z * spawnDist);
    spawnShootingStar([sx, sy, sz]);
  };

  return (
    <group>
      {/* Clickable Sky Dome */}
      <mesh
        renderOrder={-10}
        onPointerDown={handleSkyPointerDown}
        onPointerUp={handleSkyPointerUp}
      >
        <sphereGeometry args={[115, 24, 16]} />
        <shaderMaterial
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
          side={THREE.BackSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Round Soft-Glow Starfield */}
      <group ref={starGroupRef}>
        <points geometry={starGeo}>
          <pointsMaterial
            map={softCircleTex}
            size={0.85}
            vertexColors
            transparent
            alphaTest={0.01}
            opacity={0.95}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      </group>

      {/* Full Moon + Halo */}
      <group position={[-22, 27, -34]}>
        <sprite scale={[17, 17, 1]}>
          <spriteMaterial
            map={softCircleTex}
            color="#f8dfa7"
            transparent
            opacity={0.32}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
        <mesh>
          <sphereGeometry args={[3.2, 32, 32]} />
          <meshBasicMaterial map={moonTex} toneMapped={false} />
        </mesh>
      </group>

      {/* Aurora Borealis Ribbons */}
      <mesh position={[0, 29, -40]} rotation={[0.18, 0.05, 0.04]}>
        <planeGeometry args={[92, 22, 64, 12]} />
        <shaderMaterial
          ref={auroraMat1}
          vertexShader={AURORA_VERTEX_SHADER}
          fragmentShader={AURORA_FRAGMENT_SHADER}
          uniforms={auroraUniforms1}
          transparent
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[6, 33, -46]} rotation={[0.22, -0.14, -0.05]}>
        <planeGeometry args={[84, 18, 64, 12]} />
        <shaderMaterial
          ref={auroraMat2}
          vertexShader={AURORA_VERTEX_SHADER}
          fragmentShader={AURORA_FRAGMENT_SHADER}
          uniforms={auroraUniforms2}
          transparent
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Heart Constellation (14 Stars) */}
      <group>
        {HEART_STAR_POSITIONS.map((pos, idx) => {
          const isLit = idx < litStarCount;
          return (
            <group key={idx} position={pos}>
              <mesh>
                <sphereGeometry args={[isLit ? 0.34 : 0.16, 12, 12]} />
                <meshBasicMaterial
                  color={isLit ? '#fda4af' : '#64748b'}
                  transparent
                  opacity={isLit ? 1 : 0.45}
                  toneMapped={false}
                />
              </mesh>
              {isLit && (
                <>
                  <mesh scale={[2.6, 0.25, 0.25]}>
                    <sphereGeometry args={[0.25, 8, 8]} />
                    <meshBasicMaterial
                      color="#fde68a"
                      transparent
                      opacity={0.85}
                      blending={THREE.AdditiveBlending}
                      toneMapped={false}
                    />
                  </mesh>
                  <mesh scale={[0.25, 2.6, 0.25]}>
                    <sphereGeometry args={[0.25, 8, 8]} />
                    <meshBasicMaterial
                      color="#fde68a"
                      transparent
                      opacity={0.85}
                      blending={THREE.AdditiveBlending}
                      toneMapped={false}
                    />
                  </mesh>
                </>
              )}
            </group>
          );
        })}

        {heartSegments.map((pts, idx) => (
          <Line
            key={idx}
            points={pts}
            color="#fcd34d"
            lineWidth={1.6}
            transparent
            opacity={0.78}
          />
        ))}
      </group>

      {/* Couple Starlight Initials in the Sky when Chest Opens */}
      {isChestOpen && (
        <SkyInitials playerName={playerName} partnerName={partnerName} />
      )}

      {/* Shooting Stars */}
      {shootingStars.map((star) => (
        <ShootingStarMesh
          key={star.id}
          startPoint={star.startPoint}
          createdAt={star.createdAt}
        />
      ))}
    </group>
  );
}
