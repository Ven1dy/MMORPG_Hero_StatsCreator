/**
 * Очередь отправки шейдеров видеокарте. Пока она разбирает отправленное, любой вопрос к ней останавливает страницу,
 * поэтому следующий шейдер уходит, только когда почти все прошлые уже приняты.
 */
import { pause } from './breather.js';

/* Сколько шейдеров может ждать приема */
const DEPTH = 2;

/* Контекст WebGL -> метки отправленных шейдеров, которые видеокарта еще не прошла */
const marks = new WeakMap();

const listOf = gl => marks.get(gl) ?? marks.set(gl, []).get(gl);

/* Дождаться своей очереди. Дольше 5 с не ждем: вкладка могла уйти в фон */
export async function waitTurn(gl) {
  const list = listOf(gl);
  for (let i = 0; i < 1200 && list.length >= DEPTH; i++) {
    if (gl.isContextLost()) return;
    if (gl.clientWaitSync(list[0], 0, 0) === gl.TIMEOUT_EXPIRED) await pause(4);
    else gl.deleteSync(list.shift());
  }
}

/* Отметить, что шейдер отправлен */
export function markSent(gl) {
  listOf(gl).push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0));
  gl.flush();
}
