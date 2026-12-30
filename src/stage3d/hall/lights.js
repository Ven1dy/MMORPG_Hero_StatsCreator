/**
 * Свет.
 */
import { T } from '../kit/three.js';

/* Свет должен действовать на все слои */
export const addLight = (stage, l) => {
  l.layers.enableAll();
  stage.scene.add(l);
  return l;
};

/* Ключевой, заполняющий, два контровых и нижний */
export function addLights(stage) {
  addLight(stage, new T.HemisphereLight('#a9c8d2', '#1a120a', 0.32));
  const key = addLight(stage, new T.DirectionalLight('#ffe9c8', 1.35));
  key.position.set(-4, 6, 8);
  const fill = addLight(stage, new T.DirectionalLight('#8fb8d0', 0.35));
  fill.position.set(6, 2, 6);
  stage.rimLights.forEach((l, i) => {
    addLight(stage, l);
    l.position.set(i ? -3.5 : 3.5, 3.3, 0.3);
  });
  addLight(stage, stage.underLight);
  stage.underLight.position.set(0, 0.35, 1.6);
}
