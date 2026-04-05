// shared/constants.js - The Single Source of Truth
export const GAME_CONFIG = {
    /** Match length in seconds (PRD: 90s aerial brawler). */
    MATCH_DURATION_SEC: 90,
    ARENA: { WIDTH: 800, HEIGHT: 1200 },
    TICK_RATE: 20, // Hz
  };
  
  export const PHYSICS = {
    GRAVITY: 400,
    FLAP_IMPULSE: 280,
    HORIZONTAL_ACCEL: 600,
    DRAG: 0.92,
    TERMINAL_VELOCITY: 350,
    MAX_HORIZONTAL_SPEED: 300,
  };
  
  export const CHILL_METER = {
    MAX: 100,
    FLAP_COST: 4,
    RECOVERY_PER_SEC: 5,
    LOW_THRESHOLD: 40, // Trigger stress animation
    PENALTY_MULT: 0.5,  // Flap force reduction when low
  };
  
  export const ORB_LOGIC = {
    STARTING_ORBS: 3,
    BUOYANCY_PER_ORB: 0.05,
    /** Min (defender.vy - attacker.vy) for a valid dive steal; both in world units/s, Y-up. */
    STEAL_THRESHOLD_VELOCITY: 150,
    INVULNERABILITY_WINDOW: 500, // ms defender invuln after losing an orb (PRD steal CD ~0.5s)
    CONVERSION_POINTS: 50,
  };

  /** Ram / overlap tuning (shared with future server). */
  export const COMBAT = {
    HIT_RADIUS: 48,
    /** Attacker center Y must exceed defender by this (same units as arena). */
    FROM_ABOVE_EPS: 6,
  };

  /** Hot spring platforms: drift, orb→score conversion (PRD Phase 3). */
  export const PLATFORMS = {
    COUNT: 4,
    WIDTH: 140,
    HEIGHT: 40,
    /** Seconds standing on a platform (with orbs) to convert all held orbs to score. */
    CONVERT_TIME_SEC: 2,
    /** After converting, wait this many seconds before another conversion can start. */
    CONVERSION_COOLDOWN_SEC: 5,
    DRIFT_SPEED_MIN: 22,
    DRIFT_SPEED_MAX: 48,
    /** Extra chill recovery per second while grounded on a platform (on top of passive regen). */
    CHILL_EXTRA_RECOVERY_PER_SEC: 12,
  };

  /** Matches `PlaneGeometry(96,96)` hero in the renderer (world units). */
  export const HERO = {
    HALF_W: 48,
    HALF_H: 48,
  };
  
  export const COLORS = {
    SKY_TOP: '#ff7e5f',    // Coral
    SKY_BOTTOM: '#feb47b', // Peach
    CAPY_BROWN: '#8d5524',
    ORB_GLOW: '#00ff88',
    PLATFORM_FILL: '#f0a898',
  };