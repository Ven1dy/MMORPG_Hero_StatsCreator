/**
 * Привязка героя к скелету: веса каждой сетки и замена обычных сеток на SkinnedMesh.
 */
import { JOINT, NAMES } from './bones.js';
import { findPieces } from './pieces.js';
import { sortPiece } from './sort-pieces.js';
import { T } from '../kit/three.js';

const SAMPLES = 40,
  /* Кости точки и их доли: точку двигают не больше восьми */
  who = new Uint8Array(32),
  share = new Float64Array(32);
let used = 0;

const add = (bone, w) => {
  if (w < 1e-4) return;
  for (let k = 0; k < used; k++)
    if (who[k] === bone) {
      share[k] += w;
      return;
    }
  who[used] = bone;
  share[used++] = w;
};

/* Четыре самые сильные кости точки: пишет номера и веса начиная с o */
function strongest(ix, wt, o) {
  let total = 0;
  for (let k = 0; k < 4 && k < used; k++) {
    let best = 0;
    for (let b = 1; b < used; b++) if (share[b] > share[best]) best = b;
    ix[o + k] = who[best];
    wt[o + k] = share[best];
    total += share[best];
    share[best] = 0;
  }
  used = 0;
  for (let k = 0; k < 4; k++) wt[o + k] /= total || 1;
}

function weigh(geometry, kind, hard) {
  const p = geometry.attributes.position.array,
    n = p.length / 3,
    { of, list } = findPieces(geometry),
    ix = new Uint8Array(n * 4),
    wt = new Float32Array(n * 4),
    done = new Int32Array(list.length).fill(-1);
  for (const s of list) {
    s.points = [];
    s.step = Math.max(1, Math.floor(s.count / SAMPLES));
    s.seen = 0;
  }
  for (let i = 0; i < n; i++) {
    const s = list[of[i]];
    if (s.seen++ % s.step === 0) s.points.push([p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]);
  }
  for (const s of list) Object.assign(s, sortPiece(s, s.points, kind, hard));
  for (let i = 0; i < n; i++) {
    const s = list[of[i]],
      o = i * 4;
    if (!s.rigid) s.fn(add, p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
    else if (done[of[i]] < 0) {
      s.fn(add, ...s.mid);
      done[of[i]] = o;
    } else {
      const q = done[of[i]];
      for (let k = 0; k < 4; k++) ((ix[o + k] = ix[q + k]), (wt[o + k] = wt[q + k]));
      continue;
    }
    strongest(ix, wt, o);
  }
  geometry.setAttribute('skinIndex', new T.BufferAttribute(ix, 4));
  geometry.setAttribute('skinWeight', new T.BufferAttribute(wt, 4));
}

/* Части героя в порядке из model/index.js */
const KINDS = ['body', 'armor', 'cloak', 'pack'],
  STILL = new T.Matrix4();

/* Все кости лежат прямо в figure: их матрицы целиком считает solve.js */
export function makeSkeleton(figure) {
  const bones = NAMES.map(name => {
    const b = new T.Bone();
    b.name = name;
    b.matrixAutoUpdate = false;
    b.matrix.makeTranslation(...JOINT[name]);
    figure.add(b);
    return b;
  });
  return new T.Skeleton(bones, NAMES.map(n => new T.Matrix4().makeTranslation(...JOINT[n].map(v => -v))));
}

/* Разложить группу: сетки на своих местах гнутся вместе с телом, остальное (блики, парящие кристаллы, нимб)
   подвешивается к костям. Обертки без сдвига из model/merge.js раскрываются */
function sortParts(group, skin, loose) {
  for (const o of [...group.children]) {
    const moved = o.matrixAutoUpdate ? (o.updateMatrix(), !o.matrix.equals(STILL)) : !o.matrix.equals(STILL);
    if (moved || o.userData.apart || o.isInstancedMesh || !(o.isMesh || o.isGroup)) loose.push(o);
    else if (o.isMesh) skin.push(o);
    else {
      const left = [];
      sortParts(o, skin, left);
      loose.push(...left);
    }
  }
}

function skinMesh(o, kind, skeleton) {
  const g = o.geometry;
  if (!g.attributes.skinIndex) weigh(g, kind, o.material.metalness > 0.6 && !o.material.transparent);
  const s = new T.SkinnedMesh(g, o.material);
  s.name = o.name;
  s.layers.mask = o.layers.mask;
  for (const k of ['castShadow', 'receiveShadow', 'renderOrder', 'userData', 'customDepthMaterial']) s[k] = o[k];
  s.frustumCulled = false;
  s.bind(skeleton, STILL);
  return s;
}

/* Заменить сетки героя. Возвращает отдельные детали [{ o, kind }]: их надо подвесить к костям */
export function skinFigure(groups, skeleton) {
  const all = [];
  groups.forEach((group, i) => {
    const skin = [],
      loose = [];
    sortParts(group, skin, loose);
    for (const o of skin) {
      group.add(skinMesh(o, KINDS[i], skeleton));
      o.removeFromParent();
    }
    all.push(...loose.map(o => ({ o, kind: KINDS[i] })));
  });
  return all;
}
