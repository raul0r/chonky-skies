import { GAME_CONFIG, PLATFORMS, HERO } from 'shared/constants.js';

const { WIDTH: ARENA_W, HEIGHT: ARENA_H } = GAME_CONFIG.ARENA;

/**
 * @typedef {{ id: number; x: number; y: number; w: number; h: number; vx: number }} Platform
 */

/**
 * Deterministic drifting platforms (shared with future server).
 * @returns {Platform[]}
 */
export function createPlatforms() {
  const {
    COUNT,
    WIDTH,
    HEIGHT,
    DRIFT_SPEED_MIN,
    DRIFT_SPEED_MAX,
  } = PLATFORMS;
  const out = [];
  for (let i = 0; i < COUNT; i++) {
    const seed = i * 19.17 + 3.1;
    const rnd = (k) => {
      const x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const margin = WIDTH / 2 + 20;
    const x = margin + rnd(0) * (ARENA_W - 2 * margin);
    const y = 160 + rnd(1) * (ARENA_H - 360);
    const speed = DRIFT_SPEED_MIN + rnd(2) * (DRIFT_SPEED_MAX - DRIFT_SPEED_MIN);
    const vx = (rnd(3) > 0.5 ? 1 : -1) * speed;
    out.push({ id: i, x, y, w: WIDTH, h: HEIGHT, vx });
  }
  return out;
}

/**
 * @param {Platform[]} platforms
 * @param {number} dt
 */
export function stepPlatforms(platforms, dt) {
  if (dt <= 0) return;
  for (const p of platforms) {
    p.x += p.vx * dt;
    const half = p.w / 2;
    if (p.x + half < 0) p.x += ARENA_W;
    if (p.x - half > ARENA_W) p.x -= ARENA_W;
  }
}

/**
 * Feet on platform top surface (Y-up arena).
 * @param {number} px
 * @param {number} py player center
 * @param {Platform[]} platforms
 * @returns {number | null} platform index
 */
export function findGroundedPlatformIndex(px, py, platforms) {
  const feetY = py - HERO.HALF_H;
  const topSlack = 32;
  const belowSlack = 14;
  for (let i = 0; i < platforms.length; i++) {
    const pl = platforms[i];
    const top = pl.y + pl.h / 2;
    if (feetY > top + topSlack) continue;
    if (feetY < top - belowSlack) continue;
    if (Math.abs(px - pl.x) > pl.w / 2 + HERO.HALF_W - 4) continue;
    return i;
  }
  return null;
}
