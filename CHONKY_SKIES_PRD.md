1. Non-Negotiable Constraints
AI-Generated: ≥90% code by AI (Cursor/Bolt).

Web Only: Instant load, no login, bundle <2MB (all assets procedural/SVG).

Multiplayer: Real-time (Socket.io) with AI bot fallback.

Engine: Three.js (2.5D side-view).

Deadline: 1 May 2026.

2. Game Identity & Mechanics
A 90-second aerial brawler where capybaras compete for territory and resources.

Relaxation Orbs: Each player starts with 3. Steal them by ramming opponents from above.

Hot Spring Platforms: Drifting zones. Land here to convert held orbs into points + random buffs.

Chill Meter: Stamina bar. Flapping costs "Chill."

Low Chill (<40%): Weak flaps, wobbly movement, cannot steal orbs.

Recovery: Passive when gliding; instant +30% on platforms.

Controls
A/D or Left/Right: Horizontal thrust (momentum-based).

Space or Up: Flap (impulse). Tap for efficiency; spamming drains Chill faster.

3. Technical Architecture
Frontend: Three.js (OrthographicCamera), Vite, Web Audio API (procedural SFX).

Backend: Node.js + Socket.io (Authoritative server, 20Hz tick).

Database: Supabase (Leaderboard only).

Assets: Embedded SVGs or Canvas-drawn sprites (No external PNGs/GLBs).

4. Development Phases (26-Day Roadmap)
Core Physics: Three.js scene, gravity, flap mechanics, Chill Meter, parallax clouds.

Combat: Orb orbit system, ram detection (attacker center > defender center), orb transfer.

Scoring: Drifting platforms, orb-to-point conversion, match timer (90s).

Multiplayer: Socket.io server, client prediction/interpolation, lobby with bot backfill.

Juice: Wind/lightning hazards, power-ups, screen shake, lo-fi chiptune.

Meta: Supabase leaderboard, mobile touch controls, custom domain deployment.

5. Master Constants (shared/constants.js)
JavaScript
export const CONSTANTS = {
  GAME: { DURATION: 90, ARENA_W: 800, ARENA_H: 1200 },
  PHYSICS: {
    GRAVITY: 400,
    FLAP_FORCE: 280,
    HORIZONTAL_ACCEL: 600,
    DRAG: 0.92,
    TERMINAL_VELOCITY: 350
  },
  CHILL: {
    MAX: 100,
    FLAP_COST: 4,
    RECOVERY: 5, // per sec
    LOW_THRESHOLD: 40,
    PENALTY_MULT: 0.5
  },
  ORBS: {
    START_COUNT: 3,
    BUOYANCY_BOOST: 0.05, // per orb held
    STEAL_CD: 0.5, // invulnerability sec
    CONVERT_TIME: 2.0
  },
  PLATFORMS: {
    COUNT: 4,
    COOLDOWN: 5.0,
    POINTS_PER_ORB: 50
  },
  NETWORK: { TICK_RATE: 20, BOT_WAIT: 15 }
};
6. Visual Strategy
Art Style: Clean vector/SVG. Sunset palettes (Coral/Lavender).

Capybaras: 2D planes in a 3D scene. Expressive faces (Zen vs. Stressed).

Juice: Particles for water splashes (platforms) and sparkle trails (orb steals).