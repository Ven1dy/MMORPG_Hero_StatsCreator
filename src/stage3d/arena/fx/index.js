/**
 * Эффекты живого 3D-боя. Кадр каждый раз собирается заново из времени боя и журнала, поэтому пауза и скорость работают сами.
 */
import { makeActor, readActor, settleActor } from './actors.js';
import { drawCharge } from './charge.js';
import { drawEvents } from './events.js';
import { drawHidden, drawShells } from './guard.js';
import { drawMarks } from './marks.js';
import { makePaths } from './path.js';
import { makeShells } from './shells.js';
import { drawShots } from './shots.js';
import { makeSolids } from './solids.js';
import { makeSprites } from './sprites.js';
import { drawBurning, drawFrozen, drawPoison, drawRoots, drawStars } from './status.js';
import { makeTrail } from './trail.js';
import { T } from '../../kit/three.js';

/* Слой эффектов и скачок времени, после которого прошлое бойцов забывается */
const LAYER = 2,
  JUMP = 0.5;

const NONE = [];

/* Стереть найденное в прошлом кадре */
const forget = f => Object.assign(f, { immune: 0, poison: 0, burn: 0, ground: 0, roots: 0, trail: 0, charge: 0, busy: 0, kind: null, since: 9 });

/* scene - куда добавить эффекты. Возвращает update, reset, materials, dispose и корень root */
export function makeFx(scene) {
  const time = { value: 0 },
    sprites = makeSprites(time),
    solids = makeSolids(),
    shells = makeShells(time),
    trail = makeTrail(),
    batches = [solids.arrow, solids.ice, solids.rock, shells, sprites, trail],
    root = new T.Group(),
    w = { time: 0, calm: false, act: [makeActor(0), makeActor(1)], sprites, solids, shells, trail, paths: makePaths() };
  let last = null;
  for (const b of batches) {
    b.mesh.layers.set(LAYER);
    root.add(b.mesh);
  }
  scene.add(root);

  /* Забыть прошлые места бойцов и выстрелы: новый бой, перемотка, смена героя */
  function reset() {
    last = null;
    w.paths.clear();
    w.act.forEach(a => a.history.clear());
    batches.forEach(b => (b.begin(), b.end()));
  }

  /* Кадр: сначала rig.pose и места бойцов, потом update. time -1 - бой не начат, рисуются только состояния */
  function update({ time: now, log = NONE, shots = NONE, marks = NONE, markPower, actors, calm = false }) {
    const dt = last === null ? 0 : now - last,
      snap = last === null || dt < 0 || dt > JUMP;
    if (snap) reset();
    last = w.time = now;
    w.calm = calm;
    sprites.setCalm(calm);
    time.value = now;
    batches.forEach(b => b.begin());
    w.act.forEach((a, i) => (forget(a.found), readActor(a, actors[i], now)));
    w.act[0].dir = w.act[0].x <= w.act[1].x ? 1 : -1;
    w.act[1].dir = -w.act[0].dir;
    if (now >= 0) {
      drawMarks(w, marks, markPower);
      drawEvents(w, log);
      drawShots(w, shots);
    }
    w.act.forEach((a, i) => (settleActor(a, actors[i].state, dt, snap), drawActor(a)));
    batches.forEach(b => b.end());
  }

  /* Все, что держится на бойце */
  function drawActor(a) {
    const { level: l, found } = a;
    if (a.cls === 'w') trail.draw(a.i, a.history, w.time, a.weapon, found.trail);
    else drawCharge(w, a, found.charge || (found.busy ? 0 : l.cast * 0.35), found.kind);
    drawShells(w, a, l, found.since);
    drawFrozen(w, a, l.ice);
    drawStars(w, a, l.stun);
    drawPoison(w, a, l.poison);
    drawBurning(w, a, l.burn, found.ground);
    drawRoots(w, a, l.roots);
    drawHidden(w, a, l.hidden);
  }

  return {
    root,
    /* бойцы для ламп: точки тела и силы состояний на этот кадр */
    actors: w.act,
    update,
    reset,
    materials: () => [...new Set(batches.map(b => b.mesh.material))],
    /* сколько экземпляров в каждом пакете: для проверок */
    counts: () => batches.map(b => b.count?.() ?? +b.mesh.visible),
    dispose() {
      batches.forEach(b => b.dispose());
      root.removeFromParent();
    },
  };
}
