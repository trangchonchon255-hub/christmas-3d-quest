export const TOTAL_STEPS = 14;
export const MOUNTAIN_HEIGHT = 14.0;
export const BASE_RADIUS = 16.0;
export const SUMMIT_RADIUS = 3.4;
export const SUMMIT_SURFACE_Y = 14.11;

export const TREE_POS: [number, number, number] = [0, SUMMIT_SURFACE_Y, -1.0];
export const CHEST_POS: [number, number, number] = [0, SUMMIT_SURFACE_Y, 0.9];
export const PLAYER_SUMMIT_POS: [number, number, number] = [-0.58, SUMMIT_SURFACE_Y, 2.05];
export const PARTNER_SUMMIT_POS: [number, number, number] = [0.58, SUMMIT_SURFACE_Y, 2.05];
export const CAMPFIRE_POS: [number, number, number] = [-2.05, SUMMIT_SURFACE_Y, 0.45];
export const DAY_SIGN_POS: [number, number, number] = [2.1, SUMMIT_SURFACE_Y, 0.35];

export function getMountainRadiusAtY(y: number): number {
  const t = Math.max(0, Math.min(1, y / MOUNTAIN_HEIGHT));
  return SUMMIT_RADIUS + (BASE_RADIUS - SUMMIT_RADIUS) * Math.pow(1 - t, 1.15);
}

export const STEP_POSITIONS: [number, number, number][] = Array.from(
  { length: TOTAL_STEPS + 1 },
  (_, i) => {
    if (i === TOTAL_STEPS) {
      return [...PLAYER_SUMMIT_POS] as [number, number, number];
    }
    const p = i / TOTAL_STEPS;
    const y = 0.55 + p * (13.35 - 0.55);
    const angle = -Math.PI * 0.65 + p * Math.PI * 3.2;
    const r = getMountainRadiusAtY(y) + 0.55;
    return [Math.cos(angle) * r, y, Math.sin(angle) * r];
  }
);

export function getStepYaw(stepIndex: number): number {
  if (stepIndex >= TOTAL_STEPS) {
    return 0.55;
  }
  const curr = STEP_POSITIONS[stepIndex];
  const next = STEP_POSITIONS[Math.min(TOTAL_STEPS, stepIndex + 1)];
  const dx = next[0] - curr[0];
  const dz = next[2] - curr[2];
  return Math.atan2(dx, dz);
}

export const HEART_STAR_POSITIONS: [number, number, number][] = Array.from(
  { length: TOTAL_STEPS },
  (_, i) => {
    const t = (i / TOTAL_STEPS) * Math.PI * 2;
    const scale = 0.36;
    const x = 16 * Math.pow(Math.sin(t), 3) * scale;
    const y =
      (13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)) *
        scale +
      25.5;
    const z = -24 + Math.cos(t) * 0.6;
    return [x, y, z];
  }
);
