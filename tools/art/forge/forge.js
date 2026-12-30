/**
 * Съемка вещи на прозрачном фоне. Свет, камера и поза общие для всех видов.
 */
import * as blades from './blades.js';
import * as guns from './guns.js';
import * as magic from './magic.js';
import { NAMED, named } from './named.js';
import * as ranged from './ranged.js';
import * as shields from './shields.js';
import { T } from './parts.js';
import { TIERS, tier } from './tiers.js';
import { dispose } from '../../../src/stage3d/kit/dispose.js';
import { makeFilm, photograph } from '../../../src/stage3d/photo/film.js';
import { makeQuad } from '../../../src/stage3d/render/post.js';
import { boundsOf } from '../../../src/stage3d/photo/thumbs.js';
import { buildWings } from '../../../src/stage3d/wings/index.js';

const renderer = new T.WebGLRenderer({ canvas: document.getElementById('gl'), alpha: false });
renderer.autoClear = false;
const stage = { renderer, pmrem: new T.PMREMGenerator(renderer) };
stage.quad = makeQuad();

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

const MODELS = { ...blades, ...ranged, ...magic, ...guns, ...shields };
const FRONT = new Set(Object.keys(shields).concat('discs'));
/* Крылья: [постройка, цвет] для высоких качеств */
const WINGS = { 6: 4, 7: 1, 8: 3, 9: 2, 10: 3 };
export const KINDS = Object.keys(MODELS);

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

window.forge = (kind, q, w = 320, h = w) => {
  const k = tier(q),
    s = new T.Scene(),
    r = new T.Group();
  s.environment = room(q);
  light(s, k.c);
  let g = new T.Group();
  if (kind === 'wings') g = buildWings({ t: { value: 3 } }, WINGS[q] ?? 0, q);
  else if (NAMED[kind]?.[q]) g = named(kind, k);
  else MODELS[kind](g, k);
  g.traverse(x => {
    if (x.userData.fx || x.isPoints || x.isSprite) x.visible = false;
  });
  (g.userData.tick || []).forEach(f => f(3));
  r.add(g);
  if (kind !== 'wings') {
    r.rotation.y = FRONT.has(kind) ? -0.28 : 0;
    r.rotation.x = FRONT.has(kind) ? 0.1 : 0;
    if (!FRONT.has(kind)) {
      g.rotation.z -= Math.PI / 4;
      g.rotation.y = 0.35;
      g.rotation.order = 'ZYX';
    }
  }
  s.add(r);
  r.updateMatrixWorld(true);
  const bb = boundsOf(r, g, false),
    m = bb.getCenter(new T.Vector3()),
    z = bb.getSize(new T.Vector3()),
    c = new T.PerspectiveCamera(16, w / h, 0.1, 80),
    half = Math.max(z.y, (z.x * h) / w) * 0.525,
    d = half / Math.tan((8 * Math.PI) / 180) + z.z / 2;
  c.position.set(m.x, m.y, m.z + d);
  c.lookAt(m);
  c.updateMatrixWorld();
  const film = makeFilm(w * 2, h * 2, 0.95),
    big = photograph(stage, film, s, c, '#000', 0),
    out = document.createElement('canvas');
  film.dispose();
  out.width = w;
  out.height = h;
  const x = out.getContext('2d');
  x.imageSmoothingQuality = 'high';
  // темный контур и контраст: вещь читается на фоне любого цвета
  x.filter = `contrast(1.16) saturate(1.12) drop-shadow(0 0 ${w / 260}px #05080a) drop-shadow(0 0 ${w / 260}px #05080a)`;
  x.drawImage(big, 0, 0, w, h);
  const o = new T.Vector3().applyMatrix4(g.matrixWorld).project(c);
  dispose(r);
  return { url: out.toDataURL('image/webp', 0.86), grip: [(o.x + 1) / 2, (1 - o.y) / 2], unit: h / (half * 2) / w };
};
/* Лист проб: виды по строкам, качества по столбцам */
window.sheet = async (kinds, qs, c = 130) => {
  const o = document.createElement('canvas'),
    x = o.getContext('2d');
  o.width = qs.length * c;
  o.height = kinds.length * c;
  x.fillStyle = '#162a2e';
  x.fillRect(0, 0, o.width, o.height);
  for (const [j, k] of kinds.entries())
    for (const [i, q] of qs.entries()) {
      const im = new Image();
      im.src = window.forge(k, q, c - 6).url;
      await im.decode();
      x.drawImage(im, i * c + 3, j * c + 3);
    }
  return o.toDataURL('image/png');
};
window.KINDS = KINDS;
window.forgeReady = true;
