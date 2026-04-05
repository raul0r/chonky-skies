# CHONKY SKIES Architecture

## Data Flow
1. Input (Client) -> Send to Server via Socket.io
2. Server -> Process Physics -> Update World State (20 ticks/sec)
3. Server -> Broadcast State -> All Clients
4. Client -> Interpolate State -> Render via Three.js

## Directory Responsibilities
- /client/src/physics.js: Shared logic for client prediction.
- /client/src/renderer.js: All Three.js scene management & particles.
- /client/src/assets.js: Procedural SVG generators for Capybaras and Platforms.
- /server/matchmaking.js: Lobby logic and AI Bot backfill.

## Multiplayer Sync
- Position: Linear interpolation (LERP) between last two snapshots.
- Scoring: Event-driven. When an orb is converted, server notifies Supabase.