import * as THREE from 'three';
import { GAME_CONFIG, COLORS, CHILL_METER, PLATFORMS } from 'shared/constants.js';

const { WIDTH: ARENA_W, HEIGHT: ARENA_H } = GAME_CONFIG.ARENA;

const PARALLAX = [
  { z: -80, speed: 12, opacity: 0.35, scale: 1.4 },
  { z: -160, speed: 22, opacity: 0.28, scale: 1.2 },
  { z: -240, speed: 35, opacity: 0.22, scale: 1 },
  { z: -320, speed: 50, opacity: 0.16, scale: 0.85 },
];

const ORBIT_R = 56;
const MAX_VIS_ORBS = 3;
const ORB_R = 11;

/**
 * @param {THREE.CanvasTexture} skyTexture
 */
function makeSkyMesh(skyTexture) {
  const geo = new THREE.PlaneGeometry(ARENA_W * 2.2, ARENA_H * 1.4);
  const mat = new THREE.MeshBasicMaterial({
    map: skyTexture,
    depthWrite: true,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(ARENA_W / 2, ARENA_H / 2, -600);
  mesh.renderOrder = -1000;
  return mesh;
}

function makeCloudLayer(cfg, seed) {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0xfff5f0,
    transparent: true,
    opacity: cfg.opacity,
    depthWrite: false,
  });
  const rnd = (i) => {
    const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  for (let i = 0; i < 9; i++) {
    const w = (60 + rnd(i) * 120) * cfg.scale;
    const h = (28 + rnd(i + 3) * 40) * cfg.scale;
    const geo = new THREE.PlaneGeometry(w, h);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(
      rnd(i + 1) * ARENA_W * 1.2 - ARENA_W * 0.1,
      rnd(i + 2) * ARENA_H,
      0
    );
    group.add(mesh);
  }
  group.position.z = cfg.z;
  return { group, speed: cfg.speed };
}

function makeOrbRing() {
  const group = new THREE.Group();
  const orbMeshes = [];
  const glow = parseInt(COLORS.ORB_GLOW.replace('#', ''), 16);
  for (let i = 0; i < MAX_VIS_ORBS; i++) {
    const geo = new THREE.CircleGeometry(ORB_R, 20);
    const mat = new THREE.MeshBasicMaterial({
      color: glow,
      transparent: true,
      opacity: 0.92,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    group.add(mesh);
    orbMeshes.push(mesh);
  }
  return { group, orbMeshes };
}

function syncOrbRing(orbMeshes, heldOrbs, nowMs) {
  const n = Math.min(MAX_VIS_ORBS, Math.max(0, heldOrbs));
  const phase = nowMs * 0.0022;
  for (let i = 0; i < MAX_VIS_ORBS; i++) {
    const m = orbMeshes[i];
    if (i >= n) {
      m.visible = false;
      continue;
    }
    m.visible = true;
    const step = (Math.PI * 2) / Math.max(1, n);
    const a = phase + i * step;
    m.position.set(Math.cos(a) * ORBIT_R, Math.sin(a) * ORBIT_R, 4);
  }
}

/**
 * @param {THREE.CanvasTexture} capyTexture
 * @param {THREE.CanvasTexture} skyTexture
 */
export function createRenderer(capyTexture, skyTexture) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.SKY_BOTTOM);
  const skyMesh = makeSkyMesh(skyTexture);
  scene.add(skyMesh);

  const parallaxLayers = PARALLAX.map((cfg, i) => makeCloudLayer(cfg, i * 13.7));
  parallaxLayers.forEach(({ group }, i) => {
    group.renderOrder = 10 + i;
    scene.add(group);
  });

  const platColor = parseInt(COLORS.PLATFORM_FILL.replace('#', ''), 16);
  const platGeo = new THREE.PlaneGeometry(PLATFORMS.WIDTH, PLATFORMS.HEIGHT);
  const platMat = new THREE.MeshBasicMaterial({
    color: platColor,
    depthTest: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const platformMeshes = [];
  const platformGroup = new THREE.Group();
  platformGroup.position.z = -20;
  for (let i = 0; i < PLATFORMS.COUNT; i++) {
    const mesh = new THREE.Mesh(platGeo, platMat);
    mesh.renderOrder = 8;
    mesh.frustumCulled = false;
    platformGroup.add(mesh);
    platformMeshes.push(mesh);
  }
  scene.add(platformGroup);

  const aspect = 9 / 16;
  const viewH = ARENA_H;
  const viewW = viewH * aspect;
  const cx = ARENA_W / 2;
  const cy = ARENA_H / 2;
  /** Hero plane is 96×96 with origin at center; at ground player.y===0 half the quad is y<0. Pad frustum so it is not clipped. */
  const FRUSTUM_Y_PAD = 96;

  const camera = new THREE.OrthographicCamera(
    cx - viewW / 2,
    cx + viewW / 2,
    cy + viewH / 2 + FRUSTUM_Y_PAD,
    cy - viewH / 2 - FRUSTUM_Y_PAD,
    0.1,
    4000
  );
  camera.position.set(cx, cy, 1000);
  camera.lookAt(cx, cy, 0);

  const heroGeo = new THREE.PlaneGeometry(96, 96);
  const heroMat0 = new THREE.MeshBasicMaterial({
    map: capyTexture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const heroMat1 = heroMat0.clone();
  heroMat1.color.setRGB(0.88, 0.93, 1);

  const root0 = new THREE.Group();
  const root1 = new THREE.Group();
  const capy0 = new THREE.Mesh(heroGeo, heroMat0);
  const capy1 = new THREE.Mesh(heroGeo, heroMat1);
  capy0.frustumCulled = false;
  capy1.frustumCulled = false;
  root0.frustumCulled = false;
  root1.frustumCulled = false;
  capy0.renderOrder = 500;
  capy1.renderOrder = 500;
  root0.add(capy0);
  root1.add(capy1);
  root0.position.z = 40;
  root1.position.z = 40;
  scene.add(root0);
  scene.add(root1);

  const ring0 = makeOrbRing();
  const ring1 = makeOrbRing();
  ring0.group.renderOrder = 501;
  ring1.group.renderOrder = 501;
  root0.add(ring0.group);
  root1.add(ring1.group);

  const webgl = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  webgl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  webgl.outputColorSpace = THREE.SRGBColorSpace;
  webgl.toneMapping = THREE.NoToneMapping;

  let elapsed = 0;

  function resize(width, height) {
    webgl.setSize(width, height, false);
  }

  /** @param {ReturnType<import('./world.js').createWorld>} world */
  function syncWorld(world) {
    world.platforms.forEach((pl, i) => {
      const m = platformMeshes[i];
      if (m) m.position.set(pl.x, pl.y, 0);
    });

    const [p0, p1] = world.players;
    root0.position.x = p0.x;
    root0.position.y = p0.y;
    root1.position.x = p1.x;
    root1.position.y = p1.y;

    const low0 = p0.chill < CHILL_METER.LOW_THRESHOLD;
    heroMat0.color.setRGB(low0 ? 0.92 : 1, low0 ? 0.85 : 1, low0 ? 0.85 : 1);
    const low1 = p1.chill < CHILL_METER.LOW_THRESHOLD;
    const r = low1 ? 0.82 : 0.88;
    const g = low1 ? 0.78 : 0.93;
    const b = low1 ? 0.78 : 1;
    heroMat1.color.setRGB(r, g, b);

    syncOrbRing(ring0.orbMeshes, p0.heldOrbs, world.nowMs);
    syncOrbRing(ring1.orbMeshes, p1.heldOrbs, world.nowMs);
  }

  function updateParallax(dt) {
    elapsed += dt;
    parallaxLayers.forEach(({ group, speed }) => {
      const wrap = ARENA_W * 1.5;
      const scroll = (elapsed * speed * 0.12) % wrap;
      group.position.x = -scroll;
    });
  }

  function render(dt) {
    updateParallax(dt);
    webgl.render(scene, camera);
  }

  function getDebug() {
    return { scene, camera, webgl, root0, root1, capy0, capy1 };
  }

  function dispose() {
    heroGeo.dispose();
    heroMat0.dispose();
    heroMat1.dispose();
    ring0.orbMeshes.forEach((m) => {
      m.geometry.dispose();
      m.material.dispose();
    });
    ring1.orbMeshes.forEach((m) => {
      m.geometry.dispose();
      m.material.dispose();
    });
    skyMesh.geometry.dispose();
    skyMesh.material.dispose();
    platGeo.dispose();
    platMat.dispose();
    parallaxLayers.forEach(({ group }) => {
      const mat = group.children[0]?.material;
      group.children.forEach((c) => {
        if (c.geometry) c.geometry.dispose();
      });
      if (mat) mat.dispose();
    });
    webgl.dispose();
  }

  return {
    domElement: webgl.domElement,
    resize,
    syncWorld,
    render,
    dispose,
    getDebug,
  };
}
