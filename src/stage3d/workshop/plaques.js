/**
 * Шедевры на задней стене: рисунок вещи на щитке с рамкой цвета редкости.
 */
import { glowing } from '../kit/materials.js';
import { addMesh, extrude } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { box, group } from './parts.js';
import { WALL_Z } from './room.js';

const loader = new T.TextureLoader();

const SHAPE = [[-0.4, 0.42], [0.4, 0.42], [0.44, 0.1], [0.4, -0.26], [0, -0.52], [-0.4, -0.26], [-0.44, 0.1]];

/* Рисунок грузится сам, done сообщает комнате о конце загрузки */
const picture = (src, done) => {
  const map = loader.load(src, done, undefined, done);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
};

/* pieces - пять мест по ступеням: { src - рисунок, color - цвет редкости } или null */
export function addPlaques(room, pieces) {
  const { look } = room;
  pieces.forEach((it, i) => {
    const g = group(room.group, [(i - (pieces.length - 1) / 2) * 1.06, 3.78, WALL_Z + 0.1]);
    if (!it) {
      /* пустое место: только гвоздь для будущего шедевра */
      box(g, look.iron, [0.05, 0.05, 0.14], [0, 0.3, 0.02], 0.01);
      return;
    }
    const frame = extrude(SHAPE.map(([x, y]) => [x * 1.13, y * 1.12]), 0.05, 0.03, 2);
    addMesh(frame, look.trim, g);
    addMesh(extrude(SHAPE, 0.05, 0.015, 1), look.wood, g, [0, 0, 0.045]);
    addMesh(new T.TorusGeometry(0.05, 0.02, 8, 16), glowing(it.color, 1.6), g, [0, -0.5, 0.09]);
    const p = addMesh(new T.PlaneGeometry(0.72, 0.72), picture(it.src, room.late()), g, [0, 0, 0.12]);
    p.userData.fx = 1;
    p.userData.map = p.material.map;
  });
}
