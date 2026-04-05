import { describe, it, expect } from 'vitest';
import {
  createPlatforms,
  stepPlatforms,
  findGroundedPlatformIndex,
} from '../src/platforms.js';
import { GAME_CONFIG, HERO, PLATFORMS } from 'shared/constants.js';

const ARENA_W = GAME_CONFIG.ARENA.WIDTH;

describe('createPlatforms', () => {
  it('creates COUNT platforms inside arena', () => {
    const p = createPlatforms();
    expect(p.length).toBe(PLATFORMS.COUNT);
    for (const pl of p) {
      expect(pl.x).toBeGreaterThanOrEqual(pl.w / 2);
      expect(pl.x).toBeLessThanOrEqual(ARENA_W - pl.w / 2);
    }
  });
});

describe('stepPlatforms', () => {
  it('wraps horizontal position when drifting past left edge', () => {
    const platforms = [
      {
        id: 0,
        x: 40,
        y: 300,
        w: PLATFORMS.WIDTH,
        h: PLATFORMS.HEIGHT,
        vx: -500,
      },
    ];
    stepPlatforms(platforms, 1);
    expect(platforms[0].x).toBeGreaterThan(100);
  });
});

describe('findGroundedPlatformIndex', () => {
  it('returns index when feet rest on platform top', () => {
    const pl = {
      id: 0,
      x: 200,
      y: 100,
      w: 140,
      h: 40,
      vx: 0,
    };
    const top = pl.y + pl.h / 2;
    const py = top + HERO.HALF_H;
    const idx = findGroundedPlatformIndex(200, py, [pl]);
    expect(idx).toBe(0);
  });

  it('returns null when horizontally off platform', () => {
    const pl = {
      id: 0,
      x: 200,
      y: 100,
      w: 140,
      h: 40,
      vx: 0,
    };
    const top = pl.y + pl.h / 2;
    const py = top + HERO.HALF_H;
    const idx = findGroundedPlatformIndex(400, py, [pl]);
    expect(idx).toBeNull();
  });
});
