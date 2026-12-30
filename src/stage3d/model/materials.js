/**
 * Материалы доспеха по качеству вещи. Каждый проявляется снизу вверх и ловит контровой свет цвета класса.
 * Рисунок поверхности накладывается по трем осям, поэтому координаты UV у деталей могут быть любыми.
 */
import { FRAGMENT_HEAD, LIGHT, SHADE, SURFACE, VERTEX_BODY, VERTEX_HEAD } from './materials-shader.js';
import { SURFACES, surfaceTexture } from './textures.js';
import { TIERS } from './tiers.js';
import { color } from '../kit/math.js';
import { T } from '../kit/three.js';

/* Обычный материал получает проявление и поверхность kind из SURFACES. u - общие для героя uD, uS, uR, uC, uB.
   over меняет числа поверхности: { repeat, slope, rough, tone, edge }. clone() сохраняет все это */
export function wearable(m, u, kind = 'smooth', over) {
  const s = { ...SURFACES[kind], ...over },
    own = {
      uMap: { value: surfaceTexture(s.map || kind) },
      uRepeat: { value: s.repeat },
      uSkin: { value: new T.Vector4(s.slope, s.rough, s.tone, s.edge) },
    };
  m.onBeforeCompile = x => {
    Object.assign(x.uniforms, u, own);
    x.vertexShader = VERTEX_HEAD + x.vertexShader.replace('#include <project_vertex>', VERTEX_BODY);
    x.fragmentShader =
      FRAGMENT_HEAD +
      x.fragmentShader
        .replace('#include <normal_fragment_maps>', SURFACE)
        .replace('#include <emissivemap_fragment>', LIGHT)
        .replace('#include <aomap_fragment>', SHADE);
  };
  m.customProgramCacheKey = () => 'wearable';
  m.userData.u = u;
  m.clone = () => wearable(new T.MeshStandardMaterial().copy(m), u, kind, over);
  return m;
}

/* Сила контрового света по качеству */
export const rimPower = q => 0.05 + q * 0.012;

/* Общие величины проявления: одни на все детали героя */
export const revealUniforms = (c, q, shown = true) => ({
  uD: { value: shown ? 1 : 0 },
  uS: { value: 1 },
  uR: { value: rimPower(q) },
  uC: { value: color(c) },
  uB: { value: 0 },
});

/* Одна вещь одного качества и цвета берет один набор: детали потом сливаются в одну */
const suits = new WeakMap();

/* Забыть наборы героя перед новой постройкой */
export const forgetSuits = u => suits.delete(u);

/* Набор материалов вещи качества q. accent - свой цвет ткани и камней (сет, босс), иначе цвет качества.
   plate, trim, etch (чеканный кант) - металл; mail - кольчуга; leather, strap (темная кожа), fur, wood;
   cloth, lining (изнанка, темнее); dark - нутро шлема; gem, rune - светятся; tier - строка TIERS.
   Набор общий: нужен свой цвет - m.plate.clone() */
export function suit(q, u, accent) {
  if (!suits.has(u)) suits.set(u, new Map());
  const had = suits.get(u),
    key = q + '|' + (accent || '');
  if (!had.has(key)) had.set(key, makeSuit(q, u, accent));
  return had.get(key);
}

function makeSuit(q, u, accent) {
  const t = TIERS[q],
    std = (kind, c, metalness, roughness, o, over) =>
      wearable(new T.MeshStandardMaterial({ color: c, metalness, roughness, side: T.DoubleSide, ...o }), u, kind, over),
    cloth = accent ? color(t.cloth).lerp(color(accent), 0.55).multiplyScalar(0.7) : color(t.cloth),
    gem = accent || t.gem,
    bright = Math.max(0.16, t.rough - 0.08),
    worn = { slope: 0.16 + t.rough * 0.5, tone: 0.3 + t.rough * 0.8 };
  return {
    tier: t,
    plate: std('plate', t.plate, 0.95, t.rough, {}, worn),
    trim: std('polish', t.trim, 1, bright),
    etch: std('etch', t.trim, 1, bright + 0.05),
    mail: std('mail', color(t.plate).lerp(color('#7d858c'), 0.5), 0.9, 0.42),
    leather: std('leather', t.leather, 0.05, 0.62),
    strap: std('leather', color(t.leather).multiplyScalar(0.55), 0.05, 0.55),
    cloth: std('cloth', cloth, 0, 0.88),
    lining: std('cloth', cloth.clone().multiplyScalar(0.4), 0, 0.92),
    fur: std('fur', color(t.leather).lerp(color('#b9a68e'), 0.45), 0, 0.95),
    wood: std('wood', '#5a3d25', 0, 0.6),
    dark: std('smooth', '#0b0d10', 0.4, 0.6),
    gem: std('smooth', color(gem).multiplyScalar(0.55), 0.15, 0.1, { emissive: gem, emissiveIntensity: 0.12 + t.glow * 0.95 }),
    rune: std('smooth', '#000', 0, 1, { emissive: gem, emissiveIntensity: t.glow * 2.2 }),
  };
}
