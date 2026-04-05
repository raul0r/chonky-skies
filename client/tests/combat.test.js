import { describe, it, expect } from 'vitest';
import { trySteal, resolveCombat } from '../src/combat.js';
import { CHILL_METER, ORB_LOGIC } from 'shared/constants.js';

function player(overrides) {
  return {
    x: 400,
    y: 400,
    vx: 0,
    vy: 0,
    chill: 100,
    heldOrbs: 2,
    invulnUntilMs: 0,
    score: 0,
    ...overrides,
  };
}

describe('trySteal', () => {
  it('returns false when attacker chill is below threshold', () => {
    const attacker = player({ chill: CHILL_METER.LOW_THRESHOLD - 1, y: 500 });
    const defender = player({ y: 400 });
    expect(trySteal(attacker, defender, 10_000)).toBe(false);
  });

  it('returns false when defender is invulnerable', () => {
    const attacker = player({ y: 500, vy: -200 });
    const defender = player({ y: 400, invulnUntilMs: 20_000 });
    expect(trySteal(attacker, defender, 10_000)).toBe(false);
  });

  it('returns false when centers are too far apart', () => {
    const attacker = player({ x: 0, y: 500, vy: -200 });
    const defender = player({ x: 400, y: 400 });
    expect(trySteal(attacker, defender, 10_000)).toBe(false);
  });

  it('returns false when relative dive speed is too low', () => {
    const attacker = player({ y: 450, vy: 0 });
    const defender = player({ y: 400, vy: 0 });
    expect(trySteal(attacker, defender, 10_000)).toBe(false);
  });

  it('transfers one orb and sets defender invuln when all rules pass', () => {
    const attacker = player({
      y: 450,
      vy: -200,
      chill: 100,
      heldOrbs: 1,
    });
    const defender = player({
      y: 400,
      vy: 0,
      heldOrbs: 2,
      invulnUntilMs: 0,
    });
    const t = 10_000;
    expect(trySteal(attacker, defender, t)).toBe(true);
    expect(defender.heldOrbs).toBe(1);
    expect(attacker.heldOrbs).toBe(2);
    expect(defender.invulnUntilMs).toBe(t + ORB_LOGIC.INVULNERABILITY_WINDOW);
  });

  it('does not steal when attacker already holds max orbs', () => {
    const attacker = player({
      y: 450,
      vy: -200,
      heldOrbs: ORB_LOGIC.STARTING_ORBS,
    });
    const defender = player({ y: 400, heldOrbs: 2 });
    expect(trySteal(attacker, defender, 10_000)).toBe(false);
  });
});

describe('resolveCombat', () => {
  it('only attempts steal from the higher player', () => {
    const world = {
      nowMs: 10_000,
      players: [
        player({
          id: 0,
          y: 400,
          vy: -200,
          chill: 100,
          heldOrbs: 1,
        }),
        player({
          id: 1,
          y: 450,
          vy: 0,
          heldOrbs: 2,
        }),
      ],
    };
    const before0 = world.players[0].heldOrbs;
    const before1 = world.players[1].heldOrbs;
    resolveCombat(world);
    expect(world.players[0].heldOrbs).toBe(before0);
    expect(world.players[1].heldOrbs).toBe(before1);
  });
});
