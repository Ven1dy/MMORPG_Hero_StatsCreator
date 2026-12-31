/**
 * Пол арены: каменные плиты и три рунных круга. Плиты принимают тени бойцов.
 */
import { tinted } from '../hall/tinted.js';
import { canvasTexture } from '../kit/canvas-texture.js';
import { metal } from '../kit/materials.js';
import { random } from '../kit/math.js';
import { circle } from '../kit/rune-textures.js';
import { addMesh } from '../kit/shapes.js';
import { soft } from '../kit/textures.js';
import { T } from '../kit/three.js';

/* Плиты со швами и пятнами износа: рисунок повторяется каждые 6 единиц */
const slabs = () =>
  canvasTexture(1024, 1024, g => {
    g.fillStyle = '#8d9499';
    g.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        const v = Math.round(random(165, 118));
        g.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
        g.fillRect(x * 256 + 3, y * 256 + 3, 250, 250);
        for (let i = 0; i < 26; i++) {
          g.fillStyle = `rgba(${i % 2 ? '20,24,28' : '220,225,230'},${random(0.07, 0.01)})`;
          g.beginPath();
          g.ellipse(x * 256 + random(240, 16), y * 256 + random(240, 16), random(46, 6), random(18, 3), random(3), 0, 7);
          g.fill();
        }
      }
    g.strokeStyle = 'rgba(255,255,255,.16)';
    g.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(0, i * 256 + 5);
      g.lineTo(1024, i * 256 + 5);
      g.stroke();
    }
  });

export function addArenaFloor(stage) {
  const map = slabs();
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(14, 6);
  map.anisotropy = 8;
  const floor = addMesh(
    new T.PlaneGeometry(84, 36).rotateX(-Math.PI / 2),
    metal('#3b474c', 0.3, 0.42, { map, bumpMap: map, bumpScale: 0.012, envMapIntensity: 0.5 }),
    /* Пол вне группы зала: у зала тени отключены */
    stage.scene,
    [0, 0, 0],
  );
  floor.receiveShadow = true;
  for (const x of [-15, 0, 15]) {
    const m = new T.MeshBasicMaterial({ map: circle, transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
      disc = addMesh(new T.CircleGeometry(x ? 3.4 : 4.6, 72).rotateX(-Math.PI / 2), m, stage.hall, [x, 0.008, 0]);
    tinted(stage, m, x ? 0.3 : 0.45, 0.1);
    if (!stage.calm) stage.ticks.add(t => (disc.rotation.y = t * 0.04));
  }
  /* Свет витража на полу */
  const pool = addMesh(
    new T.PlaneGeometry(12, 16).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: soft, transparent: true, opacity: 0.13, blending: T.AdditiveBlending, depthWrite: false }),
    stage.hall,
    [0, 0.01, -7],
  );
  tinted(stage, pool.material, 1);
}
