import { PLATFORMS, ORB_LOGIC, CHILL_METER } from 'shared/constants.js';
import { findGroundedPlatformIndex } from './platforms.js';

/**
 * @param {ReturnType<import('./world.js').createWorld>} world
 * @param {number} dt
 */
export function stepScoring(world, dt) {
  if (dt <= 0 || world.matchPhase !== 'playing') return;

  world.remainingSec -= dt;
  if (world.remainingSec <= 0) {
    world.remainingSec = 0;
    world.matchPhase = 'ended';
    world.winnerId = pickWinner(world);
    return;
  }

  for (let i = 0; i < world.players.length; i++) {
    const p = world.players[i];
    if (world.convertCooldown[i] > 0) {
      world.convertCooldown[i] = Math.max(0, world.convertCooldown[i] - dt);
    }

    const platIdx = findGroundedPlatformIndex(p.x, p.y, world.platforms);
    if (
      platIdx !== null &&
      p.heldOrbs > 0 &&
      world.convertCooldown[i] <= 0
    ) {
      world.convertProgress[i] += dt;
      if (world.convertProgress[i] >= PLATFORMS.CONVERT_TIME_SEC) {
        const pts = p.heldOrbs * ORB_LOGIC.CONVERSION_POINTS;
        p.score += pts;
        p.heldOrbs = 0;
        world.convertProgress[i] = 0;
        world.convertCooldown[i] = PLATFORMS.CONVERSION_COOLDOWN_SEC;
        p.chill = Math.min(
          CHILL_METER.MAX,
          p.chill + CHILL_METER.MAX * 0.3
        );
      }
    } else {
      world.convertProgress[i] = 0;
    }

    if (platIdx !== null) {
      p.chill = Math.min(
        CHILL_METER.MAX,
        p.chill + PLATFORMS.CHILL_EXTRA_RECOVERY_PER_SEC * dt
      );
    }
  }
}

/**
 * @param {ReturnType<import('./world.js').createWorld>} world
 */
function pickWinner(world) {
  const [a, b] = world.players;
  if (a.score > b.score) return 0;
  if (b.score > a.score) return 1;
  if (a.heldOrbs !== b.heldOrbs) return a.heldOrbs > b.heldOrbs ? 0 : 1;
  return -1;
}
