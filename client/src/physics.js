import {
  GAME_CONFIG,
  PHYSICS,
  CHILL_METER,
  ORB_LOGIC,
} from 'shared/constants.js';

const { WIDTH: ARENA_W, HEIGHT: ARENA_H } = GAME_CONFIG.ARENA;

/**
 * @param {number} id
 * @param {number} x
 * @param {number} y
 */
export function createPlayerState(id, x, y) {
  return {
    id,
    x,
    y,
    vx: 0,
    vy: 0,
    chill: CHILL_METER.MAX,
    heldOrbs: ORB_LOGIC.STARTING_ORBS,
    invulnUntilMs: 0,
    score: 0,
  };
}

/**
 * @param {ReturnType<typeof createPlayerState>} player
 * @param {{ horizontal: -1|0|1; flapPressed: boolean; flapJustPressed: boolean }} input
 * @param {number} dt
 */
export function stepPlayerMovement(player, input, dt) {
  if (dt <= 0) return;

  const {
    GRAVITY,
    FLAP_IMPULSE,
    HORIZONTAL_ACCEL,
    DRAG,
    TERMINAL_VELOCITY,
    MAX_HORIZONTAL_SPEED,
  } = PHYSICS;
  const {
    MAX: CHILL_MAX,
    FLAP_COST,
    RECOVERY_PER_SEC,
    LOW_THRESHOLD,
    PENALTY_MULT,
  } = CHILL_METER;
  const { BUOYANCY_PER_ORB } = ORB_LOGIC;

  if (!input.flapPressed && player.chill < CHILL_MAX) {
    player.chill = Math.min(CHILL_MAX, player.chill + RECOVERY_PER_SEC * dt);
  }

  if (input.flapJustPressed && player.chill >= FLAP_COST) {
    const low = player.chill < LOW_THRESHOLD;
    player.chill -= FLAP_COST;
    const flapMult = low ? PENALTY_MULT : 1;
    const buoyancy = 1 + player.heldOrbs * BUOYANCY_PER_ORB;
    player.vy += FLAP_IMPULSE * flapMult * buoyancy;
  }

  const ax = input.horizontal * HORIZONTAL_ACCEL;
  player.vx += ax * dt;
  player.vx *= DRAG;
  player.vx = Math.max(
    -MAX_HORIZONTAL_SPEED,
    Math.min(MAX_HORIZONTAL_SPEED, player.vx)
  );

  player.vy -= GRAVITY * dt;
  player.vy = Math.max(
    -TERMINAL_VELOCITY,
    Math.min(TERMINAL_VELOCITY, player.vy)
  );

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  if (player.y < 0) {
    player.y = 0;
    player.vy = Math.min(0, player.vy);
  } else if (player.y > ARENA_H) {
    player.y = ARENA_H;
    player.vy = Math.max(0, player.vy);
  }

  while (player.x < 0) player.x += ARENA_W;
  while (player.x >= ARENA_W) player.x -= ARENA_W;
}
