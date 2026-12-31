/**
 * Смена арены: новая строится рядом с паузами, прежняя стоит на экране до готовности и удаляется после замены.
 */
import { applyFloor } from './floor.js';
import { applyLight } from './lights.js';
import { makeMirror } from './mirror.js';
import { tuneArena } from './quality.js';
import { rehearse } from './rehearse.js';
import { buildRoom, clearRoom } from './themes/build.js';
import { themeOf } from './themes/index.js';
import { T } from '../kit/three.js';
import { breather } from '../render/breather.js';
import { compileAhead, uploadTextures } from '../render/compile.js';
import { skipShadow } from '../render/shadow.js';

/* Свет, туман и отражения темы. Нужны до сборки шейдеров героев: вид материала зависит от окружения и тумана */
export function paintRoom(stage, theme) {
  const [c, near, far] = theme.fog,
    old = stage.environment;
  stage.theme = theme;
  stage.glowStrength = theme.glow;
  stage.scene.fog ??= new T.Fog(c);
  stage.scene.fog.color.set(c);
  stage.fogAt = [near, far];
  stage.renderer.setClearColor(c, 1);
  applyLight(stage, theme);
  stage.environment = makeMirror(stage, theme.mirror);
  stage.scene.environment = stage.environment.texture;
  old?.dispose();
}

/* Показать арену id. Обещание: true - арена на экране, false - за это время выбрали другую */
export async function openRoom(stage, id) {
  const theme = themeOf(id),
    gone = () => stage.dead || stage.wanted !== theme;
  stage.wanted = theme;
  if (stage.room?.theme === theme) return true;
  const room = await buildRoom(stage, theme, breather(), gone);
  if (!room) return false;
  skipShadow(room.hall);
  await compileAhead(stage, room.hall);
  if (!gone()) await uploadTextures(stage, room.hall);
  if (!gone()) await rehearse(stage, room.hall, breather());
  if (gone()) {
    room.map.dispose();
    clearRoom(room);
    return false;
  }
  stage.renderer.initTexture(room.map);
  if (stage.theme !== theme) paintRoom(stage, theme);
  applyFloor(stage, theme, room.map);
  if (stage.room) clearRoom(stage.room);
  stage.room = { ...room, theme };
  stage.scene.add(room.hall);
  tuneArena(stage);
  return true;
}
