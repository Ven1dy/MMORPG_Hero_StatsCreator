/**
 * Предметы в руках: рукоять в кулаке, щит на предплечье, посох не проходит сквозь пол, оружие упавшего ложится рядом с ним.
 */
import { AT } from './pose.js';
import { bendString, dropString, findString } from './bow-string.js';
import { makeHold } from './solve-limb.js';
import { placeArms } from '../hero/hold-weapon.js';
import { T } from '../kit/three.js';

const P = new T.Vector3(),
  Q = new T.Quaternion(),
  Y = new T.Vector3(0, 1, 0),
  M = new T.Matrix4(),
  BACK = new T.Matrix4(),
  SIZE = new T.Vector3(),
  ONE = new T.Vector3(1, 1, 1),
  BOX = new T.Box3();

/* Габариты оружия в своих осях без бликов и частиц */
function bounds(w) {
  const box = new T.Box3().makeEmpty();
  w.updateMatrixWorld(true);
  const home = w.matrixWorld.clone().invert();
  w.traverse(o => {
    if (!o.isMesh || o.material.transparent) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    box.union(BOX.copy(o.geometry.boundingBox).applyMatrix4(new T.Matrix4().multiplyMatrices(home, o.matrixWorld)));
  });
  return box.isEmpty() ? new T.Box3(P.set(0, 0, 0), P) : box.clone();
}

/* Где лежит оружие упавшего: место рукояти, куда смотрит верх, какой стороной вверх */
const FLOOR = { w: [-1.3, -0.45, -0.5, 1], a: [1.35, -0.2, 0.22, -1], m: [-1.3, -0.25, -0.28, 1] };

/* bones - кости по именам. Возвращает { hold, update, tip, grip } */
export function makeHands(bones, cls) {
  const fists = makeHold(cls),
    main = cls === 'a' ? 1 : 0,
    pivot = new T.Group(),
    turn = new T.Quaternion(),
    [floorX, floorZ, slant, face] = FLOOR[cls],
    lying = new T.Quaternion().setFromRotationMatrix(
      M.makeBasis(P.set(-face, 0, face * slant).normalize(), new T.Vector3(slant, 0, 1).normalize(), new T.Vector3(0, face, 0)),
    );
  bones[main ? 'handL' : 'handR'].add(pivot);
  let weapon = null,
    shield = null,
    base = 0,
    top = 0,
    low = 0,
    thick = 0,
    string = null;
  pivot.position.copy(fists[main].wrist).negate();

  function release() {
    if (string) dropString(string);
    weapon?.removeFromParent();
    shield?.removeFromParent();
    weapon = shield = string = null;
  }

  /* Упавший выпускает оружие: рукоять уходит из кулака на пол */
  function letGo(k) {
    const hand = bones[main ? 'handL' : 'handR'].matrix;
    M.compose(pivot.position, pivot.quaternion, ONE).premultiply(hand).decompose(P, Q, SIZE);
    P.lerp(SIZE.set(floorX, thick, floorZ), k);
    Q.slerp(lying, k);
    M.compose(P, Q, ONE).premultiply(BACK.copy(hand).invert()).decompose(pivot.position, pivot.quaternion, SIZE);
  }

  return {
    hold(w, s, look = {}) {
      release();
      placeArms({ parts: { weapon: w, shield: s }, look: { weapon: look }, figureCls: cls });
      if (s) {
        s.position.sub(fists[1].at);
        bones.shield.add((shield = s));
      }
      if (!w) return;
      weapon = w;
      const box = bounds(w);
      top = box.max.y;
      low = box.min.y;
      thick = Math.min(0.2, face > 0 ? -box.min.z : box.max.z);
      base = P.copy(w.position).sub(fists[main].at).dot(fists[main].up);
      w.position.set(0, base, 0);
      /* Именное оружие стоит точно по кулаку, у вещей кузницы остается свой наклон (стволы опущены вперед) */
      if (look.kind) w.quaternion.premultiply(Q.copy(fists[main].rest).invert());
      else w.quaternion.identity();
      pivot.add(w);
      string = findString(w);
    },
    /* p - поза, кости уже на местах, fall - доля падения */
    update(p, fall = 0) {
      if (!weapon) return;
      turn.setFromAxisAngle(Y, p[AT[main ? 'moreL' : 'moreR']]);
      pivot.quaternion.copy(fists[main].rest).multiply(turn);
      pivot.position.copy(fists[main].wrist).negate();
      if (cls === 'm') {
        const m = bones.handR.matrix;
        P.copy(Y).applyQuaternion(pivot.quaternion).transformDirection(m);
        const up = P.y,
          y = P.copy(pivot.position).applyMatrix4(m).y + up * (base + low * weapon.scale.y);
        weapon.position.y = base + (up > 0.15 ? Math.min(1.1, Math.max(0, (0.03 - y) / up)) : 0);
      }
      if (string) {
        P.copy(fists[0].wrist).negate().applyMatrix4(bones.handR.matrix);
        pivot.updateMatrix();
        weapon.updateMatrix();
        P.applyMatrix4(M.multiplyMatrices(bones.handL.matrix, pivot.matrix).multiply(weapon.matrix).invert());
        bendString(string, P, p[AT.more], p[AT.more + 1] > 0.5 && !(fall > 0.3));
      }
      if (fall > 0.4) letGo(T.MathUtils.smoothstep(fall, 0.4, 0.74));
    },
    /* Мировая точка на оружии: доля высоты от рукояти до верха */
    along(part, out) {
      if (!weapon) return false;
      weapon.updateWorldMatrix(true, false);
      weapon.localToWorld(out.set(0, part * top, 0));
      return true;
    },
    release,
  };
}
