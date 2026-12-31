/**
 * Вывод автотестов: точка за каждую проверку, в конце упавшие проверки с файлом и причиной, без дампов объектов.
 * Проверка с пометкой { todo: 'причина' } описывает известную ошибку: она не считается непройденной.
 */
import { relative } from 'node:path';
import { ROOT } from './project.mjs';

const LINES = 60;

/* Причина без цветов: у ошибок assert текст уже содержит отличия, у остальных нужен стек */
function reasonOf(error) {
  const cause = error?.cause ?? error;
  const text = cause?.code === 'ERR_ASSERTION' ? cause.message : (cause?.stack ?? cause?.message ?? String(cause));
  const lines = text.replace(/\x1b\[\d+m/g, '').split('\n');
  return lines.length > LINES ? [...lines.slice(0, LINES), `... еще строк: ${lines.length - LINES}`] : lines;
}

export default async function* report(events) {
  const failed = [],
    known = [];
  let passed = 0;
  for await (const { type, data } of events) {
    if (type === 'test:stderr' || type === 'test:stdout') yield data.message;
    if (type !== 'test:pass' && type !== 'test:fail') continue;
    const ok = type === 'test:pass';
    /* Группа падает из-за проверок внутри нее, о них уже сказано */
    if (!ok && data.details.error?.failureType === 'subtestsFailed') continue;
    if (data.todo !== undefined) known.push(ok ? `Исправлено, убери пометку todo: ${data.name}` : `Известная ошибка: ${data.name} (${data.todo})`);
    else if (ok) passed++;
    else failed.push(data);
    yield ok ? '.' : data.todo !== undefined ? '?' : 'X';
  }
  yield '\n';
  if (known.length) yield `\n${known.join('\n')}\n`;
  for (const { name, file, line, details } of failed) {
    const place = file ? `${relative(ROOT, file).replace(/\\/g, '/')}:${line}` : '';
    yield `\nНе прошло: ${name}\n  ${place}\n  ${reasonOf(details.error).join('\n  ')}\n`;
  }
  yield `\nПроверок пройдено: ${passed}, не пройдено: ${failed.length}${known.length ? `, известных ошибок: ${known.length}` : ''}\n`;
}
