/**
 * Невидимые заслонки. Неподвижный зал приходит в кадр готовой картинкой без глубины, поэтому помост и колонны рисуются
 * еще раз без цвета: они закрывают огонь, туман и все, что опустилось ниже помоста.
 */
import { addInstances } from './columns.js';
import { FLOOR_Y, STEP, STEP_Y, TOP } from './podium.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { DEPTH } from '../render/layers.js';

export function addOccluders(stage) {
  const m = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide }),
    g = new T.Group();
  for (const [r0, r1, y] of [
    [0, TOP, 0],
    [TOP, STEP, STEP_Y],
    [STEP, 34, FLOOR_Y],
  ])
    addMesh(new T.RingGeometry(r0, r1, 64).rotateX(-Math.PI / 2), m, g, [0, y, 0]);
  /* addInstances добавляет сетку в stage.hall, здесь вместо него группа заслонок */
  addInstances({ hall: g }, new T.CylinderGeometry(0.6, 0.62, 7.4, 20, 1, true), m, 3.1);
  g.traverse(x => {
    x.renderOrder = -20;
    x.layers.set(DEPTH);
  });
  stage.scene.add(g);
}
