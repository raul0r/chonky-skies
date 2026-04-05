import { describe, it, expect } from 'vitest';
import { createWorld, stepWorld } from '../src/world.js';
import { stepScoring } from '../src/scoring.js';
import { ORB_LOGIC, HERO } from 'shared/constants.js';

describe('stepScoring', () => {
  it('ends match when remaining time reaches zero', () => {
    const w = createWorld();
    w.remainingSec = 0.01;
    stepScoring(w, 0.05);
    expect(w.matchPhase).toBe('ended');
    expect(w.remainingSec).toBe(0);
    expect(w.winnerId).not.toBeNull();
  });

  it('converts orbs to score after standing on platform long enough', () => {
    const w = createWorld();
    const p0 = w.players[0];
    const pl = w.platforms[0];
    p0.heldOrbs = 2;
    p0.score = 0;
    const top = pl.y + pl.h / 2;
    p0.x = pl.x;
    p0.y = top + HERO.HALF_H;
    for (let i = 0; i < 90; i++) {
      stepScoring(w, 1 / 30);
    }
    expect(p0.score).toBe(2 * ORB_LOGIC.CONVERSION_POINTS);
    expect(p0.heldOrbs).toBe(0);
  });
});

describe('match integration', () => {
  it('freezes simulation when match has ended', () => {
    const w = createWorld();
    w.matchPhase = 'ended';
    const y0 = w.players[0].y;
    stepWorld(
      w,
      { horizontal: 0, flapPressed: false, flapJustPressed: false },
      1 / 30,
      1000
    );
    expect(w.players[0].y).toBe(y0);
  });
});
