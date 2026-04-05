# CHONKY SKIES — Task Backlog

Living document: check off tasks (`[x]`) and phase summaries as you finish them. Link to the PRD: [CHONKY_SKIES_PRD.md](CHONKY_SKIES_PRD.md).

## Status legend

| Mark | Meaning |
|------|---------|
| `[ ]` | Not started |
| `[~]` | In progress (optional; or leave `[ ]` and note in **Notes**) |
| `[x]` | Done |

**Phase status** (optional header per phase): `Pending` → `In progress` → `Complete`.

## Automated tests (Vitest)

From [`client/`](client/): `npm test` runs unit tests ([`client/tests/`](client/tests/)) for physics, combat, world, and bot logic (no WebGL). Use `npm run test:watch` while iterating. Run tests before moving to the next phase.

**Browser debugging (`npm run dev` only):** Open DevTools (F12) → **Console**. `window.__CHONKY__` exposes `world`, `getDebug()` (Three.js `scene`, `camera`, `root0`/`root1`, `capy0`/`capy1`, `webgl`), and `logPlayerPositions()`. Check **Elements** → select the `<canvas>` → confirm it has non-zero width/height. **Console** should show no red errors. **Network** tab: confirm JS loads (200). Use **Application** → Clear site data if assets cache oddly.

---

## Phase 1 — Core physics and rendering (Zen Foundation)

*PRD: Three.js scene, gravity, flap mechanics, Chill Meter, parallax clouds.*

**Phase status:** Complete

- [x] Scaffold Vite under `client/`, add Three.js, `package.json` `"type": "module"`, dev scripts
- [x] Configure Vite (`vite.config.js`): resolve alias to repo `shared/` for `shared/constants.js`
- [x] Extend [shared/constants.js](shared/constants.js) with any Phase 1 keys still missing (e.g. horizontal accel, orb buoyancy) without breaking existing exports
- [x] Implement [client/src/physics.js](client/src/physics.js): pure state, no Three.js; gravity, terminal velocity, flap impulse, horizontal thrust + `DRAG`, screen wrap, chill meter + low-chill penalty, orb buoyancy on flaps
- [x] Implement [client/src/assets.js](client/src/assets.js): `generateCapyTexture` (Canvas → `CanvasTexture`), Zen capybara look
- [x] Implement [client/src/renderer.js](client/src/renderer.js): `OrthographicCamera` vertical 9:16, arena from `GAME_CONFIG.ARENA`, sunset gradient background, four parallax cloud layers (procedural), hero plane with texture
- [x] Wire [client/src/main.js](client/src/main.js): input (keyboard + touch), game loop calling `physics` then syncing renderer; minimal Chill UI overlay
- [x] Keep files within the agreed line budget (120–300 lines per file; split modules if needed)

**Notes (optional):** Vite 5 + Three.js ~170; `npm run build` ~467 KB JS (~118 KB gzip). Touch: lower ~28% = flap; upper = steer thirds. **Rendering:** `OrthographicCamera` `bottom` matched arena floor (`y=0`); the hero `PlaneGeometry` is centered on `player.y`, so at rest half the mesh is `y<0` and was clipped—extend top/bottom frustum by `FRUSTUM_Y_PAD` (see `renderer.js`). `CanvasTexture` mipmaps + `alphaTest` can discard the whole hero—`generateMipmaps = false`, no `alphaTest`. Sky uses a **Canvas2D gradient** (`createSkyGradientTexture` in `assets.js`), not `ShaderMaterial`/`gl_FragColor` (WebGL2 can compile that badly). `scene.background` matches sunset bottom. Avoid `renderer.sortObjects = false` unless you verify transparent passes on your GPU.

---

## Phase 2 — Combat

*PRD: Orb orbit system, ram detection (attacker center above defender), orb transfer.*

**Phase status:** Complete

- [x] Orb orbit visualization and state around each capybara
- [x] Ram / collision detection with “from above” rule
- [x] Orb steal and transfer; respect steal cooldown / invulnerability from constants

**Notes:** [client/src/world.js](client/src/world.js), [client/src/combat.js](client/src/combat.js), [client/src/bot.js](client/src/bot.js); `COMBAT.HIT_RADIUS` / `FROM_ABOVE_EPS`; steal needs `defender.vy - attacker.vy >= ORB_LOGIC.STEAL_THRESHOLD_VELOCITY`. HUD: You / Bot orb counts. Heroes: billboard `PlaneGeometry` + `MeshBasicMaterial` (`depthTest: false`), each frame `group.quaternion.copy(camera.quaternion)` — `Sprite` path was unreliable with `OrthographicCamera`.

---

## Phase 3 — Scoring

*PRD: Drifting platforms, orb-to-point conversion, match timer.*

**Phase status:** Complete

### Analysis (why it feels like “drift left / fall down” today)

- **Downward motion** is **by design**: gravity pulls `vy` negative every frame; flaps are the main upward correction. Low chill weakens flaps, so staying airborne costs stamina—this matches the Chill / aerial brawler loop.
- **Horizontal “drift”** comes from **momentum + drag** (`PHYSICS.DRAG`): any left/right input changes `vx`; with **no input**, `vx` decays toward 0 but not instantly, so you still slide for a while. If you recently moved left, you keep moving left until drag bleeds speed off—so it feels like you must tap **right** to cancel.
- **“Disappearing” off the side** is usually **screen wrap** (`physics.js`): when `x` leaves `[0, ARENA_W)`, the player wraps to the opposite edge. The orthographic camera is **fixed on the arena**, so after a wrap the character **teleports** in world space—reads as “gone” or jumping to the other side unless you track wrap in UI/camera later (Phase 4+ polish).

*Optional later tuning (not required for Phase 3 scope):* stronger idle damping, higher drag when `horizontal === 0`, or soft camera follow—only if playtests ask for it.

### Implementation plan (single-player first; logic in shared-style modules for the future server)

1. **Constants** — Extend [`shared/constants.js`](shared/constants.js): `PLATFORMS` (e.g. `COUNT`, `CONVERT_TIME_SEC`, `POINTS_PER_ORB`, drift speed / bounds), `CHILL` bonus while grounded on a platform (PRD: ~+30% instant or per-second regen—pick one rule and document it). Align **`GAME_CONFIG.MATCH_DURATION`** with PRD **90s** (currently `100`—decide one source of truth).

2. **Platform simulation (pure JS)** — New module (e.g. `client/src/platforms.js`): N procedural “hot spring” **AABB** (or segments) with positions and **horizontal drift** + wrap at arena edges; `stepPlatforms(platforms, dt)` for deterministic ticks.

3. **Landing & overlap** — Detect player **feet/center** over platform top (simple AABB vs player circle/point); expose `onPlatformId` / `groundedOnPlatform` for the human (and bot) each frame.

4. **Conversion & score** — While grounded on a platform with **held orbs > 0**, accumulate a **conversion timer**; on completion (≥ `CONVERT_TIME`), convert orbs to **score** using `ORB_LOGIC.CONVERSION_POINTS` (or `POINTS_PER_ORB` in `PLATFORMS`), clear held orbs or decrement per design, apply **chill** bonus once or over time. Idempotent per “visit” if PRD implies cooldown (`PLATFORMS.COOLDOWN`).

5. **Match loop** — In [`client/src/world.js`](client/src/world.js) (or a thin `match.js`): decrement **remaining time** from `MATCH_DURATION`; when time ≤ 0, set `matchPhase: 'ended'`, freeze or simplify physics, compute winner by **score** (and tie-break rule: e.g. most orbs left).

6. **HUD / UX** — Timer (mm:ss), player score, optional “converting…” or progress bar; **end-of-match** overlay: winner, final scores, **Restart** (reload or reset world).

7. **Renderer** — Procedural platform quads (same Sunset palette), z-order under capybaras; optional subtle steam later (**Phase 5**).

8. **Tests** — Vitest: platform movement wrap, overlap → conversion after time, match end when timer hits 0, score monotonicity.

- [x] Constants: `PLATFORMS`, `HERO`, `GAME_CONFIG.MATCH_DURATION_SEC` (90s); chill-on-platform extra regen + instant +30% max on successful conversion
- [x] [`client/src/platforms.js`](client/src/platforms.js): `createPlatforms`, `stepPlatforms`, `findGroundedPlatformIndex`
- [x] [`client/src/scoring.js`](client/src/scoring.js): conversion timer, score, orb clear, cooldown; [`client/src/world.js`](client/src/world.js) wires `stepScoring` after combat
- [x] Match timer, `matchPhase` / `winnerId`, end overlay + **Play again** (`let world = createWorld()` reset)
- [x] Renderer: shared `PlaneGeometry` platform strip under parallax; `syncWorld` updates positions
- [x] Vitest: [`platforms.test.js`](client/tests/platforms.test.js), [`scoring.test.js`](client/tests/scoring.test.js); world test extended
- [x] Backlog updated

**Notes:** Keep physics/orbit/combat testable without WebGL. No Socket.io in Phase 3. Player `score` lives on `PlayerState` ([`physics.js`](client/src/physics.js) `createPlayerState`).

---

## Phase 4 — Multiplayer

*PRD: Socket.io authoritative server (20 Hz), client prediction / interpolation, lobby with bot backfill.*

**Phase status:** Pending

- [ ] Node server + Socket.io; tick loop; world state broadcast
- [ ] Client prediction and interpolation for remote capybaras
- [ ] Lobby, matchmaking, AI bot fallback ([architecture.md](architecture.md): `server/matchmaking.js`)

**Notes:**

---

## Phase 5 — Juice

*PRD: Wind/lightning hazards, power-ups, screen shake, lo-fi chiptune; Web Audio procedural SFX.*

**Phase status:** Pending

- [ ] Hazards (wind, lightning) and power-ups
- [ ] Screen shake, particles (water splashes, sparkle trails)
- [ ] Procedural audio / chiptune mood

**Notes:**

---

## Phase 6 — Meta

*PRD: Supabase leaderboard, mobile polish, deployment.*

**Phase status:** Pending

- [ ] Supabase leaderboard integration
- [ ] Mobile touch UX pass
- [ ] Production build, bundle budget check (under 2 MB), custom domain deployment

**Notes:**

---

## Completed phases (archive)

_Move finished phase blocks here or summarize when the project ships._

- **Phase 1 — Zen Foundation (2026-04-05):** Vite client in `client/`, shared `physics.js`, procedural capy texture, ortho 9:16 scene, sunset gradient + 4 parallax layers, Chill HUD. Run: `cd client && npm install && npm run dev`.
- **Phase 2 — Combat:** Two-player world (human + bot), orbiting held-orbs, ram steal with Y-above + overlap + dive velocity + low-chill gate + defender `INVULNERABILITY_WINDOW` ms.
- **Phase 3 — Scoring (2026-04-05):** Drifting platforms (`PLATFORMS`), stand on platform to convert held orbs → points (`ORB_LOGIC.CONVERSION_POINTS` each), 90s match, HUD timer + scores + conversion bar, end card + restart. Chill bonus on platform + 30% max bump on convert.
