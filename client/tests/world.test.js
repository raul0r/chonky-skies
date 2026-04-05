import { describe, it, expect } from 'vitest';
import { createWorld, stepWorld } from '../src/world.js';
import { GAME_CONFIG, ORB_LOGIC } from 'shared/constants.js';

describe('createWorld', () => {
  it('creates two players with starting orbs and match state', () => {
    const w = createWorld();
    expect(w.players.length).toBe(2);
    expect(w.players[0].heldOrbs).toBe(ORB_LOGIC.STARTING_ORBS);
    expect(w.players[1].heldOrbs).toBe(ORB_LOGIC.STARTING_ORBS);
    expect(w.players[0].score).toBe(0);
    expect(w.botNextFlapMs).toBe(0);
    expect(w.matchPhase).toBe('playing');
    expect(w.remainingSec).toBe(GAME_CONFIG.MATCH_DURATION_SEC);
    expect(w.platforms.length).toBeGreaterThan(0);
  });
});

describe('stepWorld', () => {
  it('updates nowMs and moves entities without throwing', () => {
    const w = createWorld();
    const input = { horizontal: 0, flapPressed: false, flapJustPressed: false };
    const t0 = 5000;
    stepWorld(w, input, 1 / 60, t0);
    expect(w.nowMs).toBe(t0);
    expect(typeof w.players[0].y).toBe('number');
    for (let i = 0; i < 30; i++) {
      stepWorld(w, input, 1 / 60, t0 + i * 16);
    }
    expect(w.players[0].y).toBeDefined();
  });
});
