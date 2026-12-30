/**
 * Сабатоны воина: сегменты вдоль стопы, пятка, подошва, манжета у щиколотки.
 */
import { clamp, lerp } from '../../../core/math.js';
import { vec3 } from '../../kit/math.js';
import { extrude } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { LIMB, RIG, SIDES } from '../rig.js';
import { blade, horn, leaf } from './blades.js';
import { arch, part, surface } from './surfaces.js';
import { dent } from './wear.js';

/* Стопа строится в своих осях: z вперед к носку, начало под щиколоткой */
const footSpace = side => {
  const a = RIG.ankle[side],
    b = RIG.toe[side],
    z = vec3(b[0] - a[0], 0, b[2] - a[2]).normalize();
  return new T.Matrix4().makeBasis(vec3(0, 1, 0).cross(z), vec3(0, 1, 0), z).setPosition(a[0], 0, a[2]);
};

const WIDE = [0.088, 0.098, 0.108, 0.106, 0.084, 0.03];

export function buildBoots(bag, { q, rich }) {
  for (const [side, x] of SIDES) bag.within(footSpace(side), () => boot(bag, x, q, rich));
}

function boot(bag, x, q, rich) {
  const metal = rich ? 'trim' : 'plate',
    worn = q === 0 ? dent(3 + x, 0.01) : null,
    tip = q === 7 ? 0.06 : 0.012 * rich;
  /* Верх стопы одной дугой, сегменты берут от нее куски */
  const foot = arch([[0, 0.27, 0.075], [0, 0.215, 0.15], [0, 0.155, 0.25], [0, 0.118, 0.345], [0, 0.09, 0.42], [0, 0.04, 0.475 + tip]], {
    side: [1, 0, 0],
    flip: true,
    half: t => {
      const i = Math.min(4, Math.floor(t * 5));
      return lerp(WIDE[i], WIDE[i + 1], t * 5 - i);
    },
    sag: t => Math.max(0.02, lerp(0.25, 0.02, t) + 0.03 * Math.sin(t * 3.1)),
    box: 0.72,
  });
  const cuts = [0, 0.22, 0.4, 0.57, 0.74, 1];
  for (let i = 4; i >= 0; i--) {
    const at = part(foot, [-1, 1], [cuts[i], s => Math.min(1, cuts[i + 1] + 0.05 + 0.03 * (1 - s * s))], (s, t) => 0.006 + 0.012 * t * (i < 4 ? 1 : 0) + 0.002 * (4 - i));
    bag.plate(at, {
      nu: 14,
      nv: i === 4 ? 7 : 4,
      thick: 0.011,
      creaseS: [0],
      lift: (s, t) => 0.012 * Math.max(0, 1 - Math.abs(s) * 4) + (worn ? worn(s, t) : 0),
      rim: { on: i === 4 ? 'rbl' : 'b', w: 0.009, h: 0.008, mat: metal },
    });
    if (i && i < 4) bag.rivets(at, [[-0.72, 0.6], [0.72, 0.6]], 0.009, 'trim');
  }
  /* Пятка и манжета вокруг щиколотки */
  const ring = (y0, y1, half, rad, mid = Math.PI) =>
    surface(
      (s, t) => {
        const a = mid + s * half,
          y = lerp(y0(s), y1, t),
          r = rad(y, t);
        return vec3(Math.sin(a) * r, y, Math.cos(a) * r * (Math.cos(a) < 0 ? 1.15 + 0.35 * clamp(1.2 - y * 7, 0, 1) : 1.15) + 0.008);
      },
      [0, 0.15, 0],
    );
  bag.plate(ring(() => 0.24, 0.012, 2.1, y => 0.1 + 0.012 * Math.sin(y * 9) + 0.01 * clamp(1 - y * 9, 0, 1)), {
    nu: 16,
    nv: 6,
    lift: worn,
    rim: { on: 'rl', w: 0.009, h: 0.008, mat: metal },
  });
  const cuff = ring(s => 0.32 + 0.07 * Math.max(0, 1 - Math.abs(Math.abs(s) - 0) * 3.4) + rich * 0.01, 0.19, Math.PI, (y, t) => LIMB.ankle + 0.045 + 0.028 * (1 - t) ** 1.6, 0);
  bag.plate(cuff, { loop: 1, nu: 24, nv: 6, creaseS: [0], lift: worn, rim: { on: 't', w: 0.011, h: 0.01, mat: metal } });
  /* Подошва */
  const sole = [[-0.07, -0.1], [-0.088, 0.02], [-0.108, 0.24], [-0.1, 0.36], [-0.05, 0.46], [0, 0.485 + tip], [0.05, 0.46], [0.1, 0.36], [0.108, 0.24], [0.088, 0.02], [0.07, -0.1], [0, -0.115]];
  bag.add('strap', extrude(sole.map(([a, b]) => [a, -b]), 0.018, 0.006, 1).rotateX(-Math.PI / 2).translate(0, 0.014, 0));
  spurs(bag, x, q);
}

/* Крылышки и шипы у пятки на старших качествах */
function spurs(bag, x, q) {
  if (q === 7) bag.add('trim', horn([[0, 0.17, -0.09], [0, 0.18, -0.16], [0, 0.24, -0.22]], 0.026, { n: 12, seg: 7, rings: 4 }));
  if (q < 8) return;
  for (let i = 0; i < 3; i++)
    bag.add(
      q === 8 ? 'crystal' : 'trim',
      blade([[x * 0.1, 0.2 + i * 0.03, -0.03], [x * 0.14, 0.27 + i * 0.05, -0.09], [x * 0.15, 0.33 + i * 0.07, -0.19 + i * 0.03]], [1, 0, 0.2], leaf(0.026, 0.5), 0.009, 7),
    );
}
