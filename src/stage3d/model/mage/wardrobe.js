/**
 * Материалы мага: два тона ткани, металл, кожа, камни, шитье и светящиеся руны.
 */
import { color } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { suit, wearable } from '../materials.js';
import { inkTexture, laceTexture } from './patterns.js';

/* Второй тон ткани по качеству: подкладка, лента, верхний слой */
const SECOND = [
  '#332d26',
  '#3a352c',
  '#43351f',
  '#101a38',
  '#38180f',
  '#1f0f45',
  '#3a0f0d',
  '#1d060c',
  '#06303f',
  '#33244e',
  '#210f36',
];

/* Копия материала, которая читает цвет вершин */
const derive = (m, change = {}) => Object.assign(m.clone(), { vertexColors: true, side: T.DoubleSide }, change);

/* Изнанка ткани темнее лица: второй слой сетки для нее не нужен */
function shadeInside(m) {
  const base = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    base(s);
    s.fragmentShader = s.fragmentShader.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb*=.34;',
    );
  };
  m.customProgramCacheKey = () => 'wearable-inside';
  return m;
}

/* Материалы вещи { q, accent }: cloth и lining - два тона ткани, lace - шитье, ink - руны, float - парящие кристаллы */
export function wardrobe({ q, accent }, u) {
  const s = suit(q, u, accent),
    t = s.tier,
    m = {},
    cloth = s.cloth.color.clone().multiplyScalar([1.1, 0.95, 0.8, 0.8, 0.75, 1, 0.95, 1.1, 0.95, 0.8, 0.8][q]),
    std = (kind, c, over, o) =>
      wearable(
        new T.MeshStandardMaterial({ color: c, roughness: 0.86, metalness: 0, vertexColors: true, side: T.DoubleSide, ...o }),
        u,
        kind,
        over,
      ),
    fabric = c => shadeInside(std('cloth', c, { repeat: 3.6, slope: 0.26 })),
    flat = o =>
      wearable(
        new T.MeshStandardMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexColors: true, ...o }),
        u,
      );
  for (const k of ['plate', 'trim', 'dark']) m[k] = derive(s[k]);
  m.cloth = fabric(cloth);
  m.lining = fabric(accent ? cloth.clone().multiplyScalar(0.3) : color(SECOND[q]));
  m.leather = std('leather', s.leather.color, { repeat: 5, slope: 0.3 }, { roughness: 0.62, metalness: 0.05 });
  m.paper = std('smooth', '#b9a578');
  m.gem = derive(s.gem, { flatShading: true, emissiveIntensity: 0.05 + t.glow * 0.24 });
  if (q === 9 && !accent) ((m.gem.color = color('#b8740c')), (m.gem.emissive = color('#ff9d1e')));
  m.float = derive(m.gem, { emissiveIntensity: 0.1 + t.glow * 0.5 });
  m.eyes = derive(s.rune, { emissiveIntensity: 1.1 + t.glow * 1.6 });
  if (q < 2) m.eyes.emissive = color('#9fb4c4');
  m.lace = flat({ color: t.trim, metalness: q > 3 ? 0.85 : 0.2, roughness: 0.38, alphaMap: laceTexture });
  m.ink = flat({
    color: '#000',
    roughness: 1,
    emissive: m.gem.emissive,
    emissiveIntensity: 0.25 + t.glow * 2.2,
    alphaMap: inkTexture,
  });
  return m;
}
