import { GAME_CONFIG } from 'shared/constants.js';

const { WIDTH: ARENA_W } = GAME_CONFIG.ARENA;

/**
 * @param {{ botNextFlapMs: number; players: unknown[] }} world
 * @param {number} botIndex
 * @param {number} nowMs
 */
export function getBotInput(world, botIndex, nowMs) {
  const bot = world.players[botIndex];
  const t = nowMs * 0.001;
  const wander = Math.sin(t * 1.15 + bot.x * 0.008);
  let horizontal = /** @type {-1|0|1} */ (0);
  if (wander > 0.28) horizontal = 1;
  else if (wander < -0.28) horizontal = -1;

  if (bot.x < ARENA_W * 0.2 && horizontal < 0) horizontal = 1;
  if (bot.x > ARENA_W * 0.8 && horizontal > 0) horizontal = -1;

  let flapJustPressed = false;
  if (nowMs >= world.botNextFlapMs) {
    flapJustPressed = true;
    world.botNextFlapMs = nowMs + 700 + Math.random() * 900;
  }

  return {
    horizontal,
    flapPressed: false,
    flapJustPressed,
  };
}
