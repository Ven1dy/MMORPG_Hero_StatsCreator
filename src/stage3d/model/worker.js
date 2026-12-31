/**
 * Отдельный поток для заданий jobs.js: страница в это время не останавливается.
 */
import { JOBS } from './jobs.js';

/* Сообщение - { id, kind, what }, ответ - { id, out }. Массивы передаются без копирования */
onmessage = ({ data: { id, kind, what } }) => {
  const out = JOBS[kind](what),
    arrays = ArrayBuffer.isView(out) ? [out] : Object.values(out);
  postMessage({ id, out }, arrays.map(a => a.buffer));
};
