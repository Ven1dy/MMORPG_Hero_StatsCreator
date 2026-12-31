/**
 * Манекен бронной: полный доспех нужного класса и качества на деревянной стойке.
 */
import { buildHero } from '../model/index.js';
import { revealUniforms } from '../model/materials.js';
import { addGlow } from '../kit/glow.js';
import { dispose, setLayer } from '../kit/dispose.js';
import { addMesh, lathe } from '../kit/shapes.js';
import { castShadows } from '../render/shadow.js';
import { box, cylinder, group, hoop } from './parts.js';

/* Части доспеха без рюкзака: он закрывает плащ */
const SLOTS = ['head', 'shoulders', 'chest', 'bracers', 'hands', 'belt', 'legs', 'feet', 'cloak'];

/* Модель героя уменьшается под размер комнаты */
const SCALE = 0.77;

/* Доспех собирается несколько секунд, до этого на стойке видна болванка. */
export function mannequin(room, { cls, q }, p) {
  const { look, shared } = room,
    { step } = look,
    g = group(room.group, p),
    done = room.late(),
    dummy = group(g, [0, 0.24, 0]);
  cylinder(g, step > 1 ? look.wall : look.wood, 0.95, 0.16, [0, 0, 0], 0.9, 40);
  hoop(g, look.trim, 0.93, 0.035, [0, 0.13, 0]);
  if (step > 2) hoop(g, look.lit, 0.8, 0.014, [0, 0.175, 0]);
  addMesh(lathe([[0, 1], [0.2, 1], [0.24, 1.2], [0.2, 1.4], [0.3, 1.8], [0.27, 2], [0.09, 2.08], [0.08, 2.2], [0.15, 2.32], [0.14, 2.5], [0, 2.58]]), look.wood, dummy).scale.z = 0.7;
  cylinder(dummy, look.wood, 0.05, 1.1, [0, 0, 0]);
  const arm = box(dummy, look.wood, [1, 0.09, 0.09], [0, 1.82, 0]);
  arm.castShadow = false;
  if (step > 1) addGlow(look.craft, [3.2, 4.4], 0.1 + step * 0.03, [0, 1.6, -0.6], g);
  const u = revealUniforms(look.craft, q);
  buildHero({
    cls,
    gear: Object.fromEntries(SLOTS.map(s => [s, { q, accent: null }])),
    u,
    uniforms: shared,
    renderer: room.renderer,
    gone: () => room.gone,
  })
    .then(async hero => {
      if (room.gone) return dispose(hero);
      /* первым в группе лежит тело, на стойке нужен один доспех */
      dispose(hero.children[0]);
      setLayer(hero, 0);
      castShadows(hero);
      /* шейдеры доспеха собираются в фоне, пока видна болванка */
      await room.prepare(hero);
      if (room.gone) return dispose(hero);
      hero.scale.setScalar(SCALE);
      hero.position.y = 0.16;
      hero.rotation.y = -0.25;
      dispose(dummy);
      g.add(hero);
      hero.userData.tick.forEach(f => room.ticks.push(t => f(t, 0.016)));
      if (!room.calm) room.ticks.push(t => (hero.rotation.y = -0.25 + Math.sin(t * 0.35) * 0.35));
    })
    .catch(e => console.warn(e))
    .finally(done);
}
