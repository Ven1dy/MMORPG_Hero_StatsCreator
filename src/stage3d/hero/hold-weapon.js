/**
 * Оружие и щит в руках.
 */
import { fistPoints, imageToScene } from './fist-points.js';

/* Оружие в правую руку, щит и лук - в левую */
export function placeWeapon(stage) {
  const w = stage.parts.weapon,
    f = fistPoints(stage.figureLook || stage.look.look);
  if (w) holdWeapon(stage, w, f);
  const s = stage.parts.shield;
  if (s) {
    const [x, y] = imageToScene(...f[1]);
    s.position.set(x + 0.2, y + 0.12, 0.72);
    s.rotation.set(0.02, 0.34, -0.06);
    s.scale.setScalar(0.86);
  }
}

export function holdWeapon(stage, w, f) {
  const c = stage.look.cls,
    [x, y] = imageToScene(...f[c === 'a' ? 1 : 0]);
  w.position.set(x, y, c === 'm' ? 0.56 : 0.5);
  w.rotation.set(c === 'w' ? -0.05 : 0, 0, 0);
  if (c === 'w') {
    w.rotation.z = 0.28;
    w.rotation.y = 0.25;
  } else if (c === 'm') {
    w.rotation.z = 0.05;
    const k = (y + 0.03) / 1.9;
    w.scale.setScalar(k);
  } else {
    w.rotation.z = -0.05;
    w.rotation.y = -0.2;
  }
}
