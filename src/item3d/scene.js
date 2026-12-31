/**
 * 3D-часть окна вещи. Загружается при первом открытии окна.
 */
import { buildModel } from './build.js';
import { viewOf } from './kinds.js';
import { modelAt } from './match.js';
import { QUALITY } from '../character/data/quality.js';
import { createViewer } from '../stage3d/viewer/index.js';

/* { set(вещь, качество) - обещание true, когда модель на холсте, show(видно) }, null без WebGL 2 */
export function createItemScene(canvas, host) {
  const viewer = createViewer(canvas, host);
  if (!viewer) return null;
  return {
    show: viewer.show,
    set(item, q) {
      const { build } = modelAt(item, q);
      return viewer.set({
        key: JSON.stringify(build),
        /* качества одной вещи удобно сравнивать с одного места */
        group: item.kind,
        color: build.accent ?? build.c ?? QUALITY[q][1],
        view: viewOf(item.kind),
        build: ctx => buildModel(build, ctx),
      });
    },
  };
}
