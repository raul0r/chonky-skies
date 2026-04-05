import { GAME_CONFIG, CHILL_METER, ORB_LOGIC, COMBAT } from 'shared/constants.js';

const { WIDTH: ARENA_W } = GAME_CONFIG.ARENA;
const { HIT_RADIUS, FROM_ABOVE_EPS } = COMBAT;
const { STEAL_THRESHOLD_VELOCITY, INVULNERABILITY_WINDOW, STARTING_ORBS } =
  ORB_LOGIC;

/**
 * @param {{ x: number; y: number; vx: number; vy: number; chill: number; heldOrbs: number; invulnUntilMs: number }} attacker
 * @param {typeof attacker} defender
 * @param {number} nowMs
 */
export function trySteal(attacker, defender, nowMs) {
  if (attacker.chill < CHILL_METER.LOW_THRESHOLD) return false;
  if (nowMs < defender.invulnUntilMs) return false;
  if (defender.heldOrbs <= 0) return false;
  if (attacker.heldOrbs >= STARTING_ORBS) return false;

  const dxa = Math.abs(attacker.x - defender.x);
  const dx = Math.min(dxa, ARENA_W - dxa);
  const dy = attacker.y - defender.y;
  const dist = Math.hypot(dx, dy);
  if (dist >= HIT_RADIUS * 2) return false;

  if (attacker.y < defender.y + FROM_ABOVE_EPS) return false;

  const relDive = defender.vy - attacker.vy;
  if (relDive < STEAL_THRESHOLD_VELOCITY) return false;

  defender.heldOrbs -= 1;
  attacker.heldOrbs += 1;
  defender.invulnUntilMs = nowMs + INVULNERABILITY_WINDOW;
  return true;
}

/**
 * @param {{ nowMs: number; players: [{ y: number }, { y: number }] }} world
 */
export function resolveCombat(world) {
  const nowMs = world.nowMs;
  const [p0, p1] = world.players;
  if (p0.y > p1.y + FROM_ABOVE_EPS) {
    trySteal(p0, p1, nowMs);
  } else if (p1.y > p0.y + FROM_ABOVE_EPS) {
    trySteal(p1, p0, nowMs);
  }
}
