/**
 * Зал: порядок сборки.
 */
import { addFog } from './air.js';
import { addBanners } from './banners.js';
import { addBraziers } from './braziers.js';
import { addArches, addColumns } from './columns.js';
import { addFloor } from './floor.js';
import { addRays } from './rays.js';
import { addWindows } from './windows.js';

/* Весь зал */
export function addHall(stage) {
  stage.scene.add(stage.hall);
  addFloor(stage);
  addColumns(stage);
  addArches(stage);
  addWindows(stage);
  addRays(stage);
  addBanners(stage);
  addBraziers(stage);
  addFog(stage);
}
