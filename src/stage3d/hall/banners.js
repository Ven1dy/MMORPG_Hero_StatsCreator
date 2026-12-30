/**
 * Знамена.
 */
import { trimMaterial } from './materials.js';
import { canvasTexture } from '../kit/canvas-texture.js';
import { GOLD, metal } from '../kit/materials.js';
import { TAU } from '../kit/math.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';

export const clothTexture = () =>
  canvasTexture(
    256,
    640,
    (g, w, h) => {
      g.fillStyle = '#8a8a8a';
      g.fillRect(0, 0, w, h);
      const q = g.createLinearGradient(0, 0, w, 0);
      for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, i % 2 ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.12)');
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
    },
    true,
  );

/* Герб на знамени */
export const crestTexture = () =>
  canvasTexture(256, 640, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = g.fillStyle = '#fff';
    g.lineWidth = 7;
    g.strokeRect(14, -20, w - 28, h - 40);
    g.lineWidth = 2;
    g.strokeRect(26, -20, w - 52, h - 54);
    g.translate(128, 270);
    for (let i = 0; i < 8; i++) {
      g.rotate(TAU / 8);
      g.beginPath();
      g.moveTo(-13, 0);
      g.lineTo(0, i % 2 ? -60 : -88);
      g.lineTo(13, 0);
      g.fill();
    }
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, 0, 72, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, 24, 0, TAU);
    g.fill();
  });

/* Знамена качаются: точки сдвигаются каждый кадр */
export function addBanners(stage) {
  const ban = clothTexture(),
    em = crestTexture();
  for (const [x, z] of [
    [-3.55, -5.8],
    [3.55, -5.8],
  ]) {
    const g = new T.PlaneGeometry(1.35, 3.7, 8, 24),
      o = g.attributes.position.array.slice(),
      bm = metal('#fff', 0.05, 0.8, { map: ban, side: T.DoubleSide });
    stage.tints.push(c => bm.color.copy(c).multiplyScalar(0.34));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (o[i * 3 + 1] < -1.7) o[i * 3 + 1] += 0.0 - 0.45 * (1 - Math.abs(o[i * 3]) / 0.675);
    }
    const b = addMesh(g, bm, stage.hall, [x, 4.4, z]),
      e = addMesh(
        g,
        metal(GOLD, 0.9, 0.35, {
          map: em,
          transparent: true,
          alphaTest: 0.3,
          side: T.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
        stage.hall,
        [x, 4.4, z + 0.01],
      );
    const rod = addMesh(new T.CylinderGeometry(0.05, 0.05, 1.7, 10), trimMaterial, stage.hall, [x, 6.28, z]);
    rod.rotation.z = Math.PI / 2;
    for (const s of [1, -1])
      addMesh(new T.SphereGeometry(0.09, 12, 10), trimMaterial, stage.hall, [x + s * 0.88, 6.28, z]);
    stage.ticks.add(t => {
      for (let i = 0; i < p.count; i++) {
        const y = (1.85 - o[i * 3 + 1]) / 3.7;
        p.setXYZ(
          i,
          o[i * 3],
          o[i * 3 + 1],
          Math.sin(t * 1.1 + o[i * 3 + 1] * 1.7 + x) * 0.16 * y + Math.sin(o[i * 3] * 9) * 0.05,
        );
      }
      p.needsUpdate = true;
      g.computeVertexNormals();
    });
  }
}
