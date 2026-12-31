/**
 * Две кости до точки: где локоть или колено и как повернуты обе кости. Плюс поворот кисти вокруг рукояти.
 */
import { GRIP, JOINT } from './bones.js';
import { grip } from '../model/body-hands.js';
import { T } from '../kit/three.js';

const v3 = a => new T.Vector3(...(a || [0, 0, 0])),
  M = new T.Matrix4(),
  X = v3(),
  Y = v3(),
  Z = v3();

/* Оси кости: y вдоль нее, z - в сторону сгиба. Поворот между позой покоя и нынешней */
function frame(dir, pole, out) {
  X.crossVectors(dir, pole).normalize();
  Z.crossVectors(X, dir);
  return out.setFromRotationMatrix(M.makeBasis(X, dir, Z));
}

/* Кости покоя: длины и обратные повороты. Номера: 0 и 1 руки, 2 и 3 ноги (правая, левая) */
const REST = [
  ['armR', 'foreR', 'handR'],
  ['armL', 'foreL', 'handL'],
  ['legR', 'shinR', 'footR'],
  ['legL', 'shinL', 'footL'],
].map((names, i) => {
  const [a, b, c] = names.map(n => v3(JOINT[n])),
    u = b.clone().sub(a),
    f = c.clone().sub(b),
    /* Сгиб смотрит от середины отрезка плечо-кисть к локтю; у ног просто вперед */
    pole = i < 2 ? b.clone().sub(a).sub(c.clone().sub(a).multiplyScalar(0.5)) : v3([0, 0, 1]),
    l1 = u.length(),
    l2 = f.length();
  u.normalize();
  f.normalize();
  return { l1, l2, q1: frame(u, pole, new T.Quaternion()).invert(), q2: frame(f, pole, new T.Quaternion()).invert() };
});

const D = v3(),
  P = v3(),
  U = v3();

/* a - плечо или бедро, c - кисть или стопа (подвинется, если далеко), pole - куда смотрит локоть или колено */
export function solveLimb(i, a, c, pole, joint, q1, q2) {
  const { l1, l2, q1: r1, q2: r2 } = REST[i];
  D.subVectors(c, a);
  let d = D.length();
  const most = (l1 + l2) * 0.997,
    least = Math.abs(l1 - l2) + 0.12;
  D.divideScalar(d || 1);
  if (d > most || d < least) {
    d = Math.min(most, Math.max(least, d));
    c.copy(a).addScaledVector(D, d);
  }
  P.copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
  const x = (d * d + l1 * l1 - l2 * l2) / (2 * d),
    h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  joint.copy(a).addScaledVector(D, x).addScaledVector(P, h);
  U.subVectors(joint, a).normalize();
  frame(U, P, q1).multiply(r1);
  U.subVectors(c, joint).normalize();
  frame(U, P, q2).multiply(r2);
}

/* Кулаки класса в покое: где кисть относительно рукояти и куда смотрят верх рукояти и перед кулака.
   У свободной руки мага верх - сторона большого пальца */
export const makeHold = cls =>
  ['r', 'l'].map(s => {
    const at = v3(GRIP[s]),
      up = grip(cls, s)?.up ?? v3([0, 0.74, 0.67]),
      front = v3([0, 0, 1]).addScaledVector(up, -up.z).normalize();
    return { at, up, wrist: v3(JOINT['hand' + s.toUpperCase()]).sub(at), rest: fist(up, front, new T.Quaternion()) };
  });

function fist(up, front, out) {
  X.crossVectors(up, front).normalize();
  Z.crossVectors(X, up);
  return out.setFromRotationMatrix(M.makeBasis(X, up, Z));
}

const F = v3(),
  W = v3(),
  AXIS = v3(),
  half = new T.Quaternion(),
  twist = new T.Quaternion();

/* Рука держит рукоять: кулак обхватывает ось up, перед кулака продолжает предплечье. Место кисти зависит от поворота кулака,
   а поворот - от предплечья, поэтому три прохода */
export function aimHand(i, h, shoulder, grip, up, pole, hand, wrist, elbow, qArm, qFore) {
  elbow.copy(shoulder).lerp(grip, 0.45).addScaledVector(pole, 0.25);
  for (let n = 0; n < 3; n++) {
    F.subVectors(grip, elbow).normalize();
    /* Клинок почти вдоль руки: кулак поворачивается наружу от сгиба локтя */
    F.addScaledVector(pole, -0.25);
    F.addScaledVector(up, -F.dot(up)).normalize();
    fist(up, F, hand).multiply(twist.copy(h.rest).invert());
    wrist.copy(W.copy(h.wrist).applyQuaternion(hand)).add(grip);
    solveLimb(i, shoulder, wrist, pole, elbow, qArm, qFore);
  }
  /* Половина скручивания кисти достается предплечью */
  AXIS.subVectors(wrist, elbow).normalize();
  twist.copy(qFore).invert().premultiply(hand);
  const s = twist.x * AXIS.x + twist.y * AXIS.y + twist.z * AXIS.z;
  half.set(AXIS.x * s, AXIS.y * s, AXIS.z * s, twist.w).normalize();
  if (half.w < 0) half.set(-half.x, -half.y, -half.z, -half.w);
  twist.identity().slerp(half, 0.5);
  qFore.premultiply(twist);
}
