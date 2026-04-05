import { createWorld, stepWorld } from './world.js';
import { generateCapyTexture, createSkyGradientTexture } from './assets.js';
import { createRenderer } from './renderer.js';
import { CHILL_METER, PLATFORMS } from 'shared/constants.js';

const app = document.getElementById('app');
const chillFill = document.getElementById('chill-bar-fill');
const orbsYouEl = document.getElementById('orbs-you');
const orbsFoeEl = document.getElementById('orbs-foe');
const timerEl = document.getElementById('timer');
const scoreYouEl = document.getElementById('score-you');
const scoreBotEl = document.getElementById('score-bot');
const convertFill = document.getElementById('convert-bar-fill');
const endOverlay = document.getElementById('end-overlay');
const endTitle = document.getElementById('end-title');
const endScores = document.getElementById('end-scores');
const restartBtn = document.getElementById('restart-btn');

const { texture: capyTexture, dispose: disposeCapyTex } = generateCapyTexture();
const { texture: skyTexture, dispose: disposeSkyTex } = createSkyGradientTexture();
const renderer = createRenderer(capyTexture, skyTexture);
app.insertBefore(renderer.domElement, app.firstChild);

let world = createWorld();
renderer.syncWorld(world);

if (import.meta.env.DEV) {
  window.__CHONKY__ = {
    get world() {
      return world;
    },
    getDebug: () => renderer.getDebug(),
    logPlayerPositions() {
      const [a, b] = world.players;
      console.table([
        { who: 'You', x: a.x.toFixed(1), y: a.y.toFixed(1), chill: a.chill.toFixed(1) },
        { who: 'Bot', x: b.x.toFixed(1), y: b.y.toFixed(1), chill: b.chill.toFixed(1) },
      ]);
    },
  };
}
const input = {
  horizontal: /** @type {-1|0|1} */ (0),
  flapPressed: false,
  flapJustPressed: false,
};

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

function updateHud() {
  const p0 = world.players[0];
  const p1 = world.players[1];
  const t = p0.chill / CHILL_METER.MAX;
  chillFill.style.transform = `scaleX(${Math.max(0, Math.min(1, t))})`;
  chillFill.classList.toggle('low', p0.chill < CHILL_METER.LOW_THRESHOLD);
  if (orbsYouEl) orbsYouEl.textContent = String(p0.heldOrbs);
  if (orbsFoeEl) orbsFoeEl.textContent = String(p1.heldOrbs);
  if (timerEl) timerEl.textContent = formatTime(world.remainingSec);
  if (scoreYouEl) scoreYouEl.textContent = String(p0.score);
  if (scoreBotEl) scoreBotEl.textContent = String(p1.score);
  if (convertFill) {
    const pct =
      (world.convertProgress[0] / PLATFORMS.CONVERT_TIME_SEC) * 100;
    convertFill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }

  if (world.matchPhase === 'ended' && endOverlay) {
    endOverlay.hidden = false;
    if (endTitle) {
      if (world.winnerId === 0) endTitle.textContent = 'You win';
      else if (world.winnerId === 1) endTitle.textContent = 'Bot wins';
      else endTitle.textContent = 'Draw';
    }
    if (endScores) {
      endScores.textContent = `You ${p0.score} — ${p1.score} Bot · Orbs left ${p0.heldOrbs} / ${p1.heldOrbs}`;
    }
  } else if (endOverlay) {
    endOverlay.hidden = true;
  }
}

restartBtn?.addEventListener('click', () => {
  world = createWorld();
  renderer.syncWorld(world);
  updateHud();
});

const keys = new Set();

function syncKeysToInput() {
  let h = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) h -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) h += 1;
  input.horizontal = /** @type {-1|0|1} */ (Math.max(-1, Math.min(1, h)));
  input.flapPressed =
    keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW');
}

window.addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault();
    if (!e.repeat) input.flapJustPressed = true;
  }
  syncKeysToInput();
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  syncKeysToInput();
});

function pointerToHorizontal(clientX, width) {
  const nx = clientX / width;
  if (nx < 0.33) return /** @type {const} */ (-1);
  if (nx > 0.67) return /** @type {const} */ (1);
  return /** @type {const} */ (0);
}

let touchActive = false;

renderer.domElement.addEventListener(
  'touchstart',
  (e) => {
    e.preventDefault();
    const rect = renderer.domElement.getBoundingClientRect();
    const t = e.changedTouches[0];
    const y = (t.clientY - rect.top) / rect.height;
    if (y > 0.72) {
      input.flapJustPressed = true;
    } else {
      touchActive = true;
      input.horizontal = pointerToHorizontal(t.clientX - rect.left, rect.width);
    }
  },
  { passive: false }
);

renderer.domElement.addEventListener(
  'touchmove',
  (e) => {
    e.preventDefault();
    if (!touchActive) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const t = e.touches[0];
    input.horizontal = pointerToHorizontal(t.clientX - rect.left, rect.width);
  },
  { passive: false }
);

function endTouch(e) {
  e.preventDefault();
  touchActive = false;
  input.horizontal = 0;
  input.flapPressed = false;
}

renderer.domElement.addEventListener('touchend', endTouch, { passive: false });
renderer.domElement.addEventListener('touchcancel', endTouch, {
  passive: false,
});

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  syncKeysToInput();
  stepWorld(world, input, dt, now);
  input.flapJustPressed = false;

  renderer.syncWorld(world);
  renderer.render(dt);
  updateHud();

  requestAnimationFrame(frame);
}

function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.resize(w, h);
}

window.addEventListener('resize', onResize);
onResize();
updateHud();
requestAnimationFrame(frame);

window.addEventListener('beforeunload', () => {
  disposeCapyTex();
  disposeSkyTex();
  renderer.dispose();
});
