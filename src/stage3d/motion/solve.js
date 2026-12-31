/**
 * Поза -> матрицы костей: корпус по углам, руки и ноги по месту кисти и ступни, таз опускается, если ноги не достают.
 */
import { B, JOINT } from './bones.js';
import { AT } from './pose.js';
import { aimHand, makeHold, solveLimb } from './solve-limb.js';
import { T } from '../kit/three.js';

const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  at = Object.fromEntries(Object.entries(JOINT).map(([k, p]) => [k, v3(...p)])),
  gap = (a, b) => at[b].clone().sub(at[a]),
  SPINE = gap('hips', 'spine'),
  CHEST = gap('spine', 'chest'),
  NECK = gap('chest', 'neck'),
  HEAD = gap('neck', 'head'),
  CLOAK = gap('chest', 'cloakTop'),
  LOW = gap('cloakTop', 'cloakLow'),
  EULER = new T.Euler(0, 0, 0, 'YXZ'),
  UNIT = v3(1, 1, 1),
  STILL = new T.Quaternion(),
  smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);

const LIMBS = ['R', 'L'].map(S => ({
  S,
  side: S === 'R' ? -1 : 1,
  shoulder: gap('chest', 'arm' + S),
  hip: gap('hips', 'leg' + S),
  reach: at['leg' + S].distanceTo(at['shin' + S]) + at['shin' + S].distanceTo(at['foot' + S]),
}));

/* Рабочие величины одного героя. Возвращает f(поза, вдох от -1 до 1) */
export function makeSolver(skeleton, cls) {
  const hold = makeHold(cls),
    fist = v3(),
    q = Object.fromEntries(['hips', 'half', 'spine', 'chest', 'neck', 'head', 'arm', 'fore', 'hand', 'foot', 'a', 'b'].map(k => [k, new T.Quaternion()])),
    v = Object.fromEntries(['hips', 'spine', 'chest', 'neck', 'head', 'a', 'b', 'c', 'grip', 'up', 'pole', 'joint', 'end', 'top', 'low'].map(k => [k, v3()])),
    vec = (p, k, out) => out.fromArray(p, k),
    turn = (p, k, m, out) => out.setFromEuler(EULER.set(p[k] * m, p[k + 1] * m, p[k + 2] * m)),
    scale = v3(1, 1, 1),
    put = (name, pos, rot, size = UNIT) => skeleton.bones[B[name]].matrix.compose(pos, rot, size);

  function ground(p) {
    vec(p, AT.hips, v.hips).add(at.hips);
    turn(p, AT.turn, 1, q.hips);
    for (const o of LIMBS) {
      const f = vec(p, AT['foot' + o.S], v.a),
        h = v.b.copy(o.hip).applyQuaternion(q.hips).add(v.hips),
        flat = (h.x - f.x) ** 2 + (h.z - f.z) ** 2,
        most = Math.sqrt(Math.max(0.05, (o.reach * 0.985) ** 2 - flat));
      if (h.y - f.y > most) v.hips.y -= h.y - f.y - most;
    }
  }

  function trunk(p, breath) {
    turn(p, AT.chest, 0.5, q.half);
    q.spine.copy(q.hips).multiply(q.half);
    q.chest.copy(q.spine).multiply(q.half);
    v.spine.copy(SPINE).applyQuaternion(q.hips).add(v.hips);
    v.chest.copy(CHEST).applyQuaternion(q.spine).add(v.spine);
    turn(p, AT.head, 0.4, q.a);
    q.neck.copy(q.chest).multiply(q.a);
    turn(p, AT.head, 0.6, q.a);
    q.head.copy(q.neck).multiply(q.a);
    v.neck.copy(NECK).applyQuaternion(q.chest).add(v.chest);
    v.head.copy(HEAD).applyQuaternion(q.neck).add(v.neck);
    put('hips', v.hips, q.hips);
    put('spine', v.spine, q.spine);
    put('chest', v.chest, q.chest, scale.set(1 + breath * 0.012, 1, 1 + breath * 0.022));
    put('neck', v.neck, q.neck);
    put('head', v.head, q.head);
  }

  function arm(p, o, i) {
    const { S, side } = o,
      more = AT['more' + S],
      grip = vec(p, AT['hand' + S], v.grip).sub(at.chest).applyQuaternion(q.chest).add(v.chest),
      up = vec(p, AT['dir' + S], v.up).normalize().applyQuaternion(q.chest);
    v.a.copy(o.shoulder);
    /* Ключица: плечо тянется за рукой вверх и вперед */
    v.b.fromArray(p, AT['hand' + S]).sub(at['arm' + S]).normalize();
    v.a.y += 0.075 * Math.max(0, v.b.y + 0.55);
    v.a.z += 0.06 * (v.b.z - 0.35);
    v.a.x -= 0.05 * side * Math.max(0, -v.b.x * side);
    v.a.applyQuaternion(q.chest).add(v.chest);
    v.pole.set(side * (0.55 + p[more + 1]), -0.75 + p[more + 1], -0.5).applyQuaternion(q.chest);
    aimHand(i, hold[i], v.a, grip, up, v.pole, q.hand, v.end, v.joint, q.arm, q.fore);
    put('arm' + S, v.a, q.arm);
    put('fore' + S, v.joint, q.fore);
    put('hand' + S, v.end, q.hand);
    put('pad' + S, v.a, q.b.copy(q.chest).slerp(q.arm, 0.42));
    fist.copy(hold[i].wrist).negate().applyQuaternion(q.hand).add(v.end);
  }

  function leg(p, o, i) {
    const { S } = o,
      tilt = AT['tilt' + S],
      foot = vec(p, AT['foot' + S], v.end),
      hip = v.a.copy(o.hip).applyQuaternion(q.hips).add(v.hips);
    q.foot.setFromEuler(EULER.set(p[tilt], p[tilt + 1], 0));
    v.pole.set(0, 0, 1).applyQuaternion(q.foot);
    v.b.set(0, 0, 1).applyQuaternion(q.hips);
    v.pole.lerp(v.b, 0.5);
    v.pole.y += 0.25;
    solveLimb(i, hip, foot, v.pole, v.joint, q.arm, q.fore);
    put('leg' + S, hip, q.arm);
    put('shin' + S, v.joint, q.fore);
    put('foot' + S, foot, q.foot);
    return foot.z;
  }

  function cloth(p, back) {
    /* Полотно висит отвесно, пока герой стоит, и ложится вместе с ним, когда он падает */
    const upright = smooth(0.35, 0.9, v.a.set(0, 1, 0).applyQuaternion(q.chest).y);
    v.b.set(0, 0, 1).applyQuaternion(q.chest);
    EULER.set(0, Math.atan2(v.b.x, v.b.z), 0);
    q.a.copy(q.chest).slerp(q.b.setFromEuler(EULER), 0.75 * upright);
    const fly = Math.max(p[AT.more + 2], back * upright);
    q.b.setFromEuler(EULER.set(fly * 0.42, 0, 0));
    q.a.multiply(q.b);
    v.top.copy(CLOAK).applyQuaternion(q.chest).add(v.chest);
    put('cloakTop', v.top, q.a);
    v.low.copy(LOW).applyQuaternion(q.a).add(v.top);
    q.b.setFromEuler(EULER.set(fly * 0.24, 0, 0));
    put('cloakLow', v.low, q.a.multiply(q.b));
  }

  return (p, breath = 0) => {
    ground(p);
    trunk(p, breath);
    LIMBS.forEach((o, i) => arm(p, o, i));
    const back = Math.min(...LIMBS.map((o, i) => leg(p, o, i + 2)));
    cloth(p, Math.max(0, -back - 0.25) * 0.55);
    /* Щит повернут сам по себе и стоит у левого кулака: fist остался от левой руки */
    v.b.fromArray(p, AT.face).applyQuaternion(q.chest).normalize();
    v.c.set(0, 1, 0).applyQuaternion(q.chest).lerp(v.a.set(0, 1, 0), 0.6);
    faceTo(v.b, v.c, q.a);
    put('shield', fist, q.a);
  };
}

const M = new T.Matrix4(),
  X = v3(),
  Y = v3();

/* Поворот: ось z смотрит вдоль front, ось y ближе всего к up */
function faceTo(front, up, out) {
  X.crossVectors(up, front);
  if (X.lengthSq() < 1e-4) return out.copy(STILL);
  X.normalize();
  Y.crossVectors(front, X);
  return out.setFromRotationMatrix(M.makeBasis(X, Y, front));
}
