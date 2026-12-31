/**
 * Сборка и смена комнаты: детали, шейдеры в фоне, свет, удаление прежней комнаты.
 */
import { makeEnvironment } from '../hall/environment.js';
import { dispose } from '../kit/dispose.js';
import { T } from '../kit/three.js';
import { compileAhead } from '../render/compile.js';
import { castShadows } from '../render/shadow.js';
import { warmPost, warmShadow } from '../render/warm.js';
import { buildArmory } from './armory.js';
import { buildJeweler } from './jeweler.js';
import { makeLook } from './looks.js';
import { addPlaques } from './plaques.js';
import { buildRoom } from './room.js';
import { buildSmithy } from './smithy.js';
import { drawFrame } from './view.js';

const SHOPS = [buildSmithy, buildArmory, buildJeweler];

/* Огонь есть в каждой комнате: горн, фонарь, свеча. Число источников света одно, поэтому шейдеры у комнат общие.
   [место, сила]. Горн меняет силу сам */
const FIRES = [
  [[-4, 1.7, -0.3], 5],
  [[3.1, 2.4, -1.4], 2.2],
  [[1.3, 1.9, 0.9], 2],
];

/* Убрать комнату. Общие рисунки из textures.js остаются, картинки табличек свои у каждой комнаты */
function clear(room) {
  room.gone = true;
  room.group.traverse(x => x.userData.map?.dispose());
  dispose(room.group);
  Object.values(room.look).forEach(m => m?.isMaterial && m.dispose());
  room.env.dispose();
}

function light(view, room, look) {
  const [at, power] = FIRES[look.shop];
  view.scene.environment = room.env.texture;
  view.key.intensity = 1.35 * room.look.light;
  view.sky.intensity = 0.42 * room.look.light;
  view.rim.color.set(look.c);
  view.rim.intensity = 2 + look.step * 0.8;
  view.fire.color.set(room.look.fire);
  view.fire.intensity = power;
  view.fire.position.set(...at);
  view.glowStrength = look.step > 3 ? 0.7 : 0.85;
}

/* Описание комнаты: shop - номер ремесла, step - звание, c - цвет ремесла, q - качество обстановки,
   item - { kind, q } последний шедевр, cls - класс доспеха, colors - цвета камней, pieces - шедевры на стене.
   redraw - перерисовать неподвижную сцену, stale() - выбрана уже другая комната. Возвращает true, если комната на сцене */
export async function changeRoom(view, look, redraw, stale) {
  const old = view.room,
    room = {
      group: new T.Group(),
      look: makeLook(look.step, look.c),
      shared: view.shared,
      renderer: view.renderer,
      calm: view.calm,
      fire: view.fire,
      prepare: o => compileAhead(view, o),
      ticks: [],
      env: makeEnvironment(view, look.c),
      gone: false,
      /* сколько частей и картинок еще готовится */ waits: 0,
    };
  /* часть комнаты готова позже: показать ее и в неподвижной сцене */
  room.late = () => {
    room.waits++;
    return () => {
      room.waits--;
      redraw();
    };
  };
  buildRoom(room);
  addPlaques(room, look.pieces);
  SHOPS[look.shop](room, look);
  castShadows(room.group);
  view.scene.environment ??= room.env.texture;
  await Promise.all([room.prepare(room.group), (view.warmed ??= Promise.all([...warmPost(view), warmShadow(view)]))]);
  if (stale()) {
    clear(room);
    return false;
  }
  light(view, room, look);
  view.scene.add(room.group);
  view.room = room;
  /* прежняя комната удаляется после кадра с новой: общие шейдеры не собираются второй раз */
  old?.group.removeFromParent();
  drawFrame(view, 0);
  if (old) clear(old);
  return true;
}
