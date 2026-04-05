import { describe, it, expect } from 'vitest';
import { getBotInput } from '../src/bot.js';
import { createWorld } from '../src/world.js';

describe('getBotInput', () => {
  it('returns horizontal in -1, 0, or 1 and optional flap', () => {
    const w = createWorld();
    w.botNextFlapMs = 0;
    const inp = getBotInput(w, 1, 100);
    expect([-1, 0, 1]).toContain(inp.horizontal);
    expect(inp.flapPressed).toBe(false);
    expect(typeof inp.flapJustPressed).toBe('boolean');
  });

  it('schedules next flap after triggering', () => {
    const w = createWorld();
    w.botNextFlapMs = 0;
    getBotInput(w, 1, 10_000);
    expect(w.botNextFlapMs).toBeGreaterThan(10_000);
  });
});
