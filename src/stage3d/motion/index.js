/**
 * Подвижный герой для боя: статичная модель из buildHero получает скелет, позы и предметы в руках.
 */
import { ACTIONS, HIT_AT } from './actions.js';
import { makeActor } from './actor.js';
import { NAMES } from './bones.js';
import { makeHands } from './held.js';
import { makeSkeleton, skinFigure } from './skin.js';
import { makeSolver } from './solve.js';
import { T } from '../kit/three.js';

export { ACTIONS, HIT_AT };

const TIP = { w: 1, a: 0, m: 0.88 },
  FLAT = 0.24,
  /* Имя точки -> кость и сдвиг от сустава */
  POINTS = {
    head: ['head', [0, 0.24, 0.02]],
    chest: ['chest', [0, 0.3, 0.12]],
    handR: ['handR', [0.03, -0.11, 0.14]],
    handL: ['handL', [-0.03, -0.11, 0.14]],
  };

/* figure - группа из buildHero, cls - класс. rig.root ставь на сцену, двигай и поворачивай сам.
   Вызывать до сборки шейдеров: сетки становятся SkinnedMesh */
export function rigHero(figure, cls) {
  const groups = [...figure.children],
    skeleton = makeSkeleton(figure),
    bones = Object.fromEntries(NAMES.map((n, i) => [n, skeleton.bones[i]])),
    act = makeActor(cls),
    solve = makeSolver(skeleton, cls),
    hands = makeHands(bones, cls),
    worn = new Map();
  let behind = 0;

  /* Повесить предмет на кость, не сдвигая его в позе покоя */
  function attach(name, o) {
    const bone = bones[name] || bones.chest;
    if (o.matrixAutoUpdate) o.position.sub(REST.copy(bone.userData.home));
    else o.matrix.premultiply(new T.Matrix4().makeTranslation(...bone.userData.home.toArray().map(v => -v)));
    bone.add(o);
  }
  for (const n of NAMES) bones[n].userData.home = new T.Vector3().setFromMatrixPosition(bones[n].matrix);

  for (const { o, kind } of skinFigure(groups, skeleton)) {
    const y = new T.Box3().setFromObject(o).getCenter(new T.Vector3()).y;
    attach(kind === 'pack' ? 'chest' : y > 3.05 ? 'head' : 'chest', o);
  }

  const rig = {
    root: figure,
    cls,
    bones,
    attach,
    hold: hands.hold,
    wear(wings) {
      if (wings && worn.get('wings') === wings) return;
      worn.get('wings')?.removeFromParent();
      worn.set('wings', wings);
      if (!wings) return;
      attach('chest', wings);
      behind = wings.position.z;
    },
    pose(s) {
      const p = act(s);
      solve(p, act.breath);
      hands.update(p, s.fall);
      /* Под лежащим крылья прижаты к спине, иначе они уходят под пол */
      if (worn.get('wings')) worn.get('wings').position.z = behind + FLAT * T.MathUtils.smoothstep(s.fall || 0, 0.4, 0.8);
      figure.matrixWorldNeedsUpdate = true;
    },
    point(name, out) {
      if (name === 'weapon' && hands.along(TIP[cls], out)) return out;
      if (name === 'grip' && hands.along(cls === 'w' ? 0.17 : 0, out)) return out;
      if (name === 'feet') {
        const f = AWAY.setFromMatrixPosition(bones.footL.matrix);
        out.setFromMatrixPosition(bones.footR.matrix).add(f).multiplyScalar(0.5);
        out.y = 0;
        figure.updateWorldMatrix(true, false);
        return figure.localToWorld(out);
      }
      const [bone, shift] = POINTS[name] || POINTS[name === 'weapon' || name === 'grip' ? 'handR' : 'chest'];
      bones[bone].updateWorldMatrix(true, false);
      return bones[bone].localToWorld(out.set(...shift));
    },
    dispose() {
      hands.release();
      skeleton.dispose();
    },
  };
  rig.pose({ t: 0 });
  return rig;
}

const REST = new T.Vector3(),
  AWAY = new T.Vector3();
