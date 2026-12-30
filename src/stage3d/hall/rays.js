/**
 * Лучи света.
 */
import { tinted } from './tinted.js';
import { canvasTexture } from '../kit/canvas-texture.js';
import { random } from '../kit/math.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';

export const rayTexture = () =>
  canvasTexture(64, 256, g => {
    const q = g.createLinearGradient(0, 0, 0, 256);
    q.addColorStop(0, 'rgba(255,255,255,.9)');
    q.addColorStop(0.7, 'rgba(255,255,255,.18)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 64, 256);
    g.globalCompositeOperation = 'destination-in';
    const h = g.createLinearGradient(0, 0, 64, 0);
    h.addColorStop(0, 'rgba(0,0,0,0)');
    h.addColorStop(0.5, '#000');
    h.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = h;
    g.fillRect(0, 0, 64, 256);
  });

/* Лучи от витража */
export function addRays(stage) {
  const ray = rayTexture();
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.17,
      m = addMesh(
        new T.PlaneGeometry(1.5 + (i % 2) * 1.1, 15),
        new T.MeshBasicMaterial({
          map: ray,
          transparent: true,
          opacity: 0.1,
          blending: T.AdditiveBlending,
          depthWrite: false,
          side: T.DoubleSide,
          fog: false,
        }),
        stage.hall,
        [Math.sin(a) * 6.4, 1.6, -9],
      );
    m.rotation.set(-0.42, 0, a);
    tinted(stage, m.material, 1, 0.3);
    const s = random(9);
    stage.ticks.add(t => (m.material.opacity = 0.05 + 0.028 * Math.sin(t * 0.5 + s)));
  }
}
