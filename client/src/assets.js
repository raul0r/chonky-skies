import * as THREE from 'three';
import { COLORS } from 'shared/constants.js';

const SIZE = 256;

/**
 * Vertical sunset gradient for the sky plane (Canvas2D → CanvasTexture, no GLSL).
 * @returns {{ texture: THREE.CanvasTexture; dispose: () => void }}
 */
export function createSkyGradientTexture() {
  const w = 8;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D context unavailable');
  const grd = ctx.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, COLORS.SKY_TOP);
  grd.addColorStop(1, COLORS.SKY_BOTTOM);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, w, h);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  const dispose = () => {
    texture.dispose();
  };

  return { texture, dispose };
}

/**
 * Procedural Zen capybara: Canvas → CanvasTexture (no external images).
 * @returns {{ texture: THREE.CanvasTexture; dispose: () => void }}
 */
export function generateCapyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D context unavailable');

  const body = COLORS.CAPY_BROWN;
  const snout = '#a66a3a';
  const ear = '#6b3f18';
  ctx.clearRect(0, 0, SIZE, SIZE);

  ctx.save();
  ctx.translate(SIZE / 2, SIZE / 2);

  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 18, 88, 62, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = ear;
  ctx.beginPath();
  ctx.ellipse(-52, -28, 22, 28, -0.35, 0, Math.PI * 2);
  ctx.ellipse(52, -28, 22, 28, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -22, 58, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = snout;
  ctx.beginPath();
  ctx.ellipse(0, 12, 38, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#2a1810';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -18);
  ctx.quadraticCurveTo(-10, -26, 2, -18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, -18);
  ctx.quadraticCurveTo(10, -26, -2, -18);
  ctx.stroke();

  ctx.fillStyle = '#3d2918';
  ctx.beginPath();
  ctx.ellipse(0, 32, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  /** Mipmaps + alpha edges make sampled alpha ~0 → alphaTest can discard the whole mesh on some GPUs. */
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  const dispose = () => {
    texture.dispose();
  };

  return { texture, dispose };
}
