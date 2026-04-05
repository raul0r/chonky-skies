import { GAME_CONFIG } from 'shared/constants.js';
import { createPlayerState, stepPlayerMovement } from './physics.js';
import { getBotInput } from './bot.js';
import { resolveCombat } from './combat.js';
import { createPlatforms, stepPlatforms } from './platforms.js';
import { stepScoring } from './scoring.js';

const { WIDTH: ARENA_W, HEIGHT: ARENA_H } = GAME_CONFIG.ARENA;

export function createWorld() {
  return {
    nowMs: 0,
    matchPhase: /** @type {'playing' | 'ended'} */ ('playing'),
    remainingSec: GAME_CONFIG.MATCH_DURATION_SEC,
    /** 0 = you, 1 = bot, -1 = tie */
    winnerId: /** @type {null | 0 | 1 | -1} */ (null),
    platforms: createPlatforms(),
    convertProgress: [0, 0],
    convertCooldown: [0, 0],
    players: [
      createPlayerState(0, ARENA_W * 0.35, ARENA_H * 0.52),
      createPlayerState(1, ARENA_W * 0.65, ARENA_H * 0.42),
    ],
    botNextFlapMs: 0,
  };
}

/**
 * @param {ReturnType<typeof createWorld>} world
 * @param {{ horizontal: -1|0|1; flapPressed: boolean; flapJustPressed: boolean }} humanInput
 * @param {number} dt
 * @param {number} nowMs
 */
export function stepWorld(world, humanInput, dt, nowMs) {
  world.nowMs = nowMs;
  if (world.botNextFlapMs === 0) world.botNextFlapMs = nowMs + 600;
  if (world.matchPhase === 'ended') return;

  stepPlatforms(world.platforms, dt);

  const [p0, p1] = world.players;
  stepPlayerMovement(p0, humanInput, dt);
  const botInput = getBotInput(world, 1, nowMs);
  stepPlayerMovement(p1, botInput, dt);
  resolveCombat(world);
  stepScoring(world, dt);
}
