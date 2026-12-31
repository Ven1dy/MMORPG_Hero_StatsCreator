/**
 * Зал: порядок сборки.
 */
import { addDust, addFog } from './air.js';
import { addBanners } from './banners.js';
import { addBraziers } from './braziers.js';
import { addArches, addColumns } from './columns.js';
import { addFloor } from './floor.js';
import { addFloorLight } from './floor-light.js';
import { addOccluders } from './occluders.js';
import { addRays } from './rays.js';
import { addWindows } from './windows.js';
import { LIVE } from '../render/layers.js';

/* Движущееся рисуется каждый кадр: все прозрачное и полотна знамен. Остальное - раз, пока не сдвинется камера */
const isLive = x => x.material && (x.material.transparent || x.geometry.type === 'PlaneGeometry');

function addLive(stage, ...adders) {
  const { children } = stage.hall,
    from = children.length;
  adders.forEach(add => add(stage));
  children.slice(from).forEach(o => o.traverse(x => isLive(x) && x.layers.set(LIVE)));
}

/* Весь зал */
export function addHall(stage) {
  stage.scene.add(stage.hall);
  addFloor(stage);
  addColumns(stage);
  addArches(stage);
  addWindows(stage);
  addLive(stage, addRays, addBanners, addBraziers, addFog, addDust);
  addOccluders(stage);
  addFloorLight(stage);
}
