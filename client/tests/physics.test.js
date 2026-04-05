import { describe, it, expect } from 'vitest';
import { createPlayerState, stepPlayerMovement } from '../src/physics.js';
import { CHILL_METER, ORB_LOGIC } from 'shared/constants.js';

describe('stepPlayerMovement', () => {
  it('applies gravity and keeps player in vertical bounds', () => {
    const p = createPlayerState(0, 400, 600);
    const input = { horizontal: 0, flapPressed: false, flapJustPressed: false };
    stepPlayerMovement(p, input, 1 / 30);
    expect(p.vy).toBeLessThan(0);
    expect(p.y).toBeLessThanOrEqual(600);
  });

  it('consumes chill and boosts vy on flap when chill is sufficient', () => {
    const p = createPlayerState(0, 400, 600);
    const before = p.chill;
    stepPlayerMovement(
      p,
      { horizontal: 0, flapPressed: false, flapJustPressed: true },
      1 / 60
    );
    expect(p.chill).toBe(before - CHILL_METER.FLAP_COST);
    expect(p.vy).toBeGreaterThan(0);
  });

  it('applies orb buoyancy to flap impulse', () => {
    const p = createPlayerState(0, 400, 600);
    p.heldOrbs = ORB_LOGIC.STARTING_ORBS;
    stepPlayerMovement(
      p,
      { horizontal: 0, flapPressed: false, flapJustPressed: true },
      1 / 60
    );
    const pNoOrbs = createPlayerState(1, 400, 600);
    pNoOrbs.heldOrbs = 0;
    stepPlayerMovement(
      pNoOrbs,
      { horizontal: 0, flapPressed: false, flapJustPressed: true },
      1 / 60
    );
    expect(p.vy).toBeGreaterThan(pNoOrbs.vy);
  });

  it('wraps x across arena width', () => {
    const p = createPlayerState(0, -10, 300);
    stepPlayerMovement(
      p,
      { horizontal: 0, flapPressed: false, flapJustPressed: false },
      1 / 60
    );
    expect(p.x).toBeGreaterThanOrEqual(0);
  });
});
