/**
 * Очередь отправки шейдеров видеокарте. Пока она разбирает отправленное, любой вопрос к ней останавливает страницу,
 * поэтому следующий шейдер уходит, только когда почти все прошлые уже приняты.
 */
import { pause } from './breather.js';
import { watchWork } from '../../core/webgl.js';

/* Сколько шейдеров может ждать приема */
const DEPTH = 2;

/* Контекст WebGL -> метки отправленных шейдеров, которые видеокарта еще не прошла */
const marks = new WeakMap();

const listOf = gl => marks.get(gl) ?? marks.set(gl, []).get(gl);

/* Сколько программ видеокарта собирает одновременно. Больше - сборка занимает все ядра процессора,
   и даже короткая работа страницы растягивается на сотни миллисекунд */
export const TOGETHER = Math.max(2, Math.min(6, Math.floor((globalThis.navigator?.hardwareConcurrency ?? 8) / 3)));

/* Контекст WebGL -> программы, которые еще собираются */
const building = new Map();

/* Сколько программ еще собирается. Готовые убираются из списка */
function countBuilding(gl) {
  const list = building.get(gl);
  if (!list) return 0;
  const done = gl.isContextLost() ? 0 : gl.getExtension('KHR_parallel_shader_compile').COMPLETION_STATUS_KHR,
    left = done ? list.filter(p => gl.getProgramParameter(p, done) === false) : [];
  if (left.length) building.set(gl, left);
  else building.delete(gl);
  return left.length;
}

watchWork(() => [...building.keys()].some(countBuilding));

/* Контекст WebGL -> сколько вопросов ждет ответа: новые шейдеры в это время не отправляются */
const asking = new WeakMap();

const step = (gl, n) => asking.set(gl, (asking.get(gl) ?? 0) + n);

/* Дождаться, пока непринятых шейдеров станет меньше depth. Дольше 5 с не ждем: вкладка могла уйти в фон.
   Флаг SYNC_FLUSH_COMMANDS_BIT не ставить: с ним опрос в Firefox останавливает страницу до конца сборки.
   Отправку делает gl.flush() в markSent, предупреждение Firefox об этом флаге неважно */
async function drain(gl, depth, free) {
  const list = listOf(gl);
  for (let i = 0; i < 1200 && (list.length >= depth || !free()); i++) {
    if (gl.isContextLost()) return;
    if (!list.length || gl.clientWaitSync(list[0], 0, 0) === gl.TIMEOUT_EXPIRED) await pause(4);
    else gl.deleteSync(list.shift());
  }
}

/* Дождаться своей очереди на отправку */
export const waitTurn = gl => drain(gl, DEPTH, () => !asking.get(gl) && countBuilding(gl) < TOGETHER);

/* То же для отрисовки готовыми программами: сборка других программ ей не мешает */
export const waitDrawn = gl => drain(gl, DEPTH, () => !asking.get(gl));

/* Выполнить f, когда видеокарта приняла все отправленное: f спрашивает ее о чем-то, и раньше вопрос остановил бы страницу */
export async function askWhenIdle(gl, f) {
  step(gl, 1);
  try {
    await drain(gl, 1, () => true);
    return f();
  } finally {
    step(gl, -1);
  }
}

/* Отметить, что шейдер отправлен. programs - программы WebGL, сборка которых началась */
export function markSent(gl, programs = []) {
  /* Без расширения число сборок узнать нельзя, остается глубина очереди */
  if (programs.length && gl.getExtension('KHR_parallel_shader_compile')) building.set(gl, [...(building.get(gl) ?? []), ...programs]);
  listOf(gl).push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0));
  gl.flush();
}
