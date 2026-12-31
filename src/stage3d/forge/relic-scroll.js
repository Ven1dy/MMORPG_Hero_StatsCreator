/**
 * Реликвия: свиток в узорном тубусе. Край пергамента выходит из прорези и закручивается.
 */
import { canvasTexture } from '../kit/canvas-texture.js';
import { glowing } from '../kit/materials.js';
import { drawRune } from '../kit/rune-textures.js';
import { T, TAU, addMesh, shardGeometry, vec3 } from './parts.js';
import { jewel } from './relic-gems.js';
import { ease, enamel, fuse, hoop, mix, shaded, sheet, sweep, turned } from './relic-parts.js';

/* Письмена: строки рун на старой бумаге */
const page = canvasTexture(512, 512, (g, w, h) => {
  g.fillStyle = '#ead7a8';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * w,
      y = Math.random() * h,
      r = 20 + Math.random() * 60,
      f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, 'rgba(120,76,30,.16)');
    f.addColorStop(1, 'rgba(120,76,30,0)');
    g.fillStyle = f;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.strokeStyle = '#4a2410';
  g.lineCap = g.lineJoin = 'round';
  g.lineWidth = 5;
  g.strokeRect(34, 26, w - 68, h - 52);
  for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) drawRune(g, x * 5 + y * 3, 86 + x * 57, 92 + y * 82, 5.6, 7);
}, true);

const CAP = [[0.3, -0.02], [0.38, 0], [0.4, 0.04], [0.37, 0.08], [0.355, 0.2], [0.37, 0.26], [0.41, 0.3], [0.41, 0.36], [0.35, 0.4], [0.26, 0.42], [0.2, 0.47], [0.13, 0.49], [0.13, 0.55], [0.08, 0.6], [0, 0.61]];

export function relicScroll(g, k) {
  fuse(g, to => {
    const t = new T.Group();
    t.rotation.set(0.12, 0, -0.62);
    to.add(t);
    const body = k.g ? enamel(k, 0.34, { emissiveIntensity: 0.02 + k.glow * 0.02 }) : enamel(k, 1, { color: k.q ? '#7a4a2c' : '#6b4a30', metalness: 0, roughness: 0.75, emissiveIntensity: 0 });
    // тубус: ромбы на эмали, между ними борозды
    addMesh(sheet((u, v) => {
      const a = v * TAU,
        y = u * 1.3 - 0.65,
        d = Math.abs(Math.sin(a * 3 + y * 7)) * Math.abs(Math.sin(a * 3 - y * 7)),
        r = 0.3 + (k.g ? 0.02 * ease(0, 0.35, d) : 0.004 * Math.sin(y * 40 + a));
      return [Math.sin(a) * r, y, Math.cos(a) * r, k.g ? mix(0.3, 1.15, ease(0, 0.6, d)) : mix(0.7, 1, Math.sin(y * 40 + a * 2) * 0.5 + 0.5)];
    }, 38, 60, true), body, t);
    if (k.g) lattice(t, k);
    for (const s of [1, -1]) end(t, k, s);
    parchment(t, k);
    if (k.g > 1) seal(t, k);
  });
}

/* Сетка из тонких жгутов по спирали в обе стороны */
function lattice(to, k) {
  for (const s of [1, -1])
    for (let i = 0; i < 3; i++) {
      const path = t => {
        const y = t * 1.3 - 0.65,
          a = s * ((y * 7) / 3) + (i * TAU) / 3;
        return vec3(Math.sin(a) * 0.316, y, Math.cos(a) * 0.316);
      };
      addMesh(sweep(path, () => [0.016, 0.012], () => vec3(0, 1, 0), 26, 4), k.trim, to);
    }
}

/* Крышка: ступени, рубчатый пояс, камень на торце */
function end(to, k, s) {
  const o = new T.Group();
  o.position.y = s * 0.56;
  if (s < 0) o.rotation.x = Math.PI;
  to.add(o);
  addMesh(turned(CAP, (a, y) => (k.g && y > 0.09 && y < 0.25 ? -0.03 * (1 - Math.abs(Math.sin(a * 8)) ** 0.4) : 0), 64, 26), shaded(k, k.q ? k.trim : k.wood), o);
  for (const [r, y, w] of [[0.395, 0.04, 0.022], [0.41, 0.33, 0.026]]) hoop(o, k.edge, r, y, w);
  if (k.g) for (let i = 0; i < 6; i++) jewel(o, k, 0.055, [Math.sin((i / 6) * TAU) * 0.37, 0.165, Math.cos((i / 6) * TAU) * 0.37], (i / 6) * TAU);
  if (k.g > 1) jewel(o, k, 0.1, [0, 0.6, 0], 0, { lean: -Math.PI / 2 });
  if (k.g > 2)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU,
        c = new T.CatmullRomCurve3([[0.36, 0.36], [0.44, 0.5], [0.3, 0.68 + k.g * 0.03]].map(([r, y]) => vec3(Math.sin(a) * r, y, Math.cos(a) * r)));
      addMesh(sweep(t => c.getPoint(t), t => [0.08 * (1 - t) + 0.003, 0.03 * (1 - t) + 0.002], () => vec3(Math.cos(a), 0, -Math.sin(a)), 8, 6), k.trim, o);
    }
  if (k.g > 3) addMesh(shardGeometry(0.075, 0.3, 6), k.gem, o, [0, 0.6, 0]);
}

/* Пергамент: выходит из прорези, провисает и закручивается на конце */
function parchment(to, k) {
  const m = new T.MeshStandardMaterial({ map: page, color: k.q ? '#fff4dc' : '#b59a72', roughness: 0.85, metalness: 0, vertexColors: true, side: T.DoubleSide }),
    turn = s => (s < 0.62 ? 1.35 - s * 1.5 : 0.42 - (s - 0.62) * 19),
    line = [[0.2, 0.26]];
  for (let i = 0; i < 80; i++) {
    const a = turn(i / 80);
    line.push([line[i][0] + Math.sin(a) * 0.0165, line[i][1] + Math.cos(a) * 0.0165]);
  }
  addMesh(sheet((u, v) => {
    const [x, z] = line[Math.round(u * 80)],
      torn = 0.012 * Math.sin(u * 37) + 0.008 * Math.sin(u * 91);
    return [x, (v - 0.5) * (1.02 + torn * 2) + torn, z + 0.01 * Math.sin(v * 9 + u * 4), mix(0.55, 1, ease(0, 0.2, u))];
  }, 40, 12), m, to);
  for (const y of [0.55, -0.55]) addMesh(new T.BoxGeometry(0.09, 0.035, 0.1), k.trim, to, [0.24, y, 0.24]).rotation.y = 0.75;
}

/* Ремень с печатью поперек тубуса */
function seal(to, k) {
  for (const y of [0.09, -0.09]) hoop(to, k.edge, 0.325, y, 0.018);
  addMesh(turned([[0.322, -0.08], [0.334, -0.03], [0.334, 0.03], [0.322, 0.08]], undefined, 40, 3), k.g > 2 ? glowing(k.c, 0.8 + k.glow * 0.15) : k.trim, to);
  jewel(to, k, 0.15, [-0.12, 0, 0.33], -0.35, { sides: 10 });
}
