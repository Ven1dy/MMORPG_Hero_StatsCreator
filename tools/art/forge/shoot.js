/**
 * Студия: свет, камера и съемка одной вещи на прозрачном фоне.
 */
import { boundsOf } from './bounds.js';
import { TIERS } from '../../../src/stage3d/forge/tiers.js';
import { dispose } from '../../../src/stage3d/kit/dispose.js';
import { T } from '../../../src/stage3d/kit/three.js';
import { makeFilm, photograph } from '../../../src/stage3d/photo/film.js';
import { makeQuad } from '../../../src/stage3d/render/post.js';

const renderer = new T.WebGLRenderer({ canvas: document.getElementById('gl'), alpha: false });
renderer.autoClear = false;
export const stage = { renderer, pmrem: new T.PMREMGenerator(renderer), quad: makeQuad() };

/* Что отражается в металле: светлая студия с цветной подсветкой снизу. Считается один раз на качество */
const rooms = {};
function room(q) {
  if (rooms[q]) return rooms[q];
  const s = new T.Scene(),
    panel = (w, h, c, k, p) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
  s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: '#59636b', side: T.BackSide })));
  panel(14, 18, '#fff0d8', 3.2, [-14, 9, 10]);
  panel(4, 22, '#d5eaff', 4, [15, 3, 8]);
  panel(24, 6, '#ffffff', 2.4, [0, 17, 4]);
  panel(10, 24, '#0b0e12', 1, [6, 0, 20]);
  panel(26, 8, TIERS[q][3], 0.8, [0, -13, 6]);
  return (rooms[q] = stage.pmrem.fromScene(s, 0.03).texture);
}

function light(s, c) {
  for (const [p, i, cl] of [
    [[-5, 7, 8], 1.5, '#fff0d8'],
    [[7, 0, 5], 0.45, '#a9d0ff'],
    [[4, 6, -7], 2.2, c],
    [[-6, -3, -5], 1.2, c],
  ]) {
    const l = new T.DirectionalLight(cl, i);
    l.position.set(...p);
    s.add(l);
  }
}

/* Снять группу r с вещью g внутри. staff - нижняя часть древка не в счет. Ответ - адрес webp */
export function shoot(r, g, { q, w, h, staff = false, quality = 0.86 }) {
  const s = new T.Scene();
  s.environment = room(q);
  light(s, TIERS[q][3]);
  g.traverse(x => {
    if (x.userData.fx || x.isPoints || x.isSprite) x.visible = false;
  });
  (g.userData.tick || []).forEach(f => f(3, 0));
  r.add(g);
  s.add(r);
  r.updateMatrixWorld(true);
  const bb = boundsOf(r, g, staff),
    m = bb.getCenter(new T.Vector3()),
    z = bb.getSize(new T.Vector3()),
    c = new T.PerspectiveCamera(16, w / h, 0.1, 80),
    half = Math.max(z.y, (z.x * h) / w) * 0.525,
    d = half / Math.tan((8 * Math.PI) / 180) + z.z / 2;
  c.position.set(m.x, m.y, m.z + d);
  c.lookAt(m);
  c.updateMatrixWorld();
  c.layers.enableAll();
  const film = makeFilm(w * 2, h * 2, 0.95),
    big = photograph(stage, film, s, c, '#000', 0),
    out = document.createElement('canvas');
  film.dispose();
  out.width = w;
  out.height = h;
  const x = out.getContext('2d');
  x.imageSmoothingQuality = 'high';
  // темный контур и контраст: вещь читается на фоне любого цвета
  const line = Math.min(w, h) / 260;
  x.filter = `contrast(1.16) saturate(1.12) drop-shadow(0 0 ${line}px #05080a) drop-shadow(0 0 ${line}px #05080a)`;
  x.drawImage(big, 0, 0, w, h);
  dispose(r);
  return out.toDataURL('image/webp', quality);
}
