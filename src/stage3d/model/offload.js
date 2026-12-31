/**
 * Отправка заданий jobs.js в отдельный поток. Потока нет или он сломался - страница выполняет их сама, по одному.
 */
import { JOBS } from './jobs.js';

const waiting = new Map();
let worker = null,
  broken = !globalThis.Worker || !globalThis.OffscreenCanvas,
  count = 0,
  line = Promise.resolve();

/* Выполнить на странице, когда закончатся прежние задания. Между заданиями браузер рисует кадр */
const here = ({ kind, what }) =>
  (line = line
    .catch(() => {})
    .then(() => new Promise(r => setTimeout(r, 0)))
    .then(() => JOBS[kind](what)));

/* Поток не запустился или остановился с ошибкой: все, что он не сделал, выполняет страница */
function giveUp() {
  broken = true;
  worker?.terminate();
  worker = null;
  for (const job of waiting.values()) job.done(here(job));
  waiting.clear();
}

function start() {
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data: { id, out } }) => {
    waiting.get(id)?.done(out);
    waiting.delete(id);
  };
  worker.onerror = worker.onmessageerror = giveUp;
}

/* Выполнить задание: kind - вид из JOBS, what - его описание. Возвращает обещание с ответом */
export function offload(kind, what) {
  if (!broken && !worker)
    try {
      start();
    } catch {
      broken = true;
    }
  if (broken) return here({ kind, what });
  return new Promise(done => {
    waiting.set(++count, { kind, what, done });
    worker.postMessage({ id: count, kind, what });
  });
}
