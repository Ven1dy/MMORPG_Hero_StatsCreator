/**
 * Сборка текстом: строка для человека и строка #MMOBUILD для обратной вставки.
 */
import { cleanBuild, cleanName, limitSame } from './clean.js';
import { CLASSES } from '../../data/classes.js';
import { QUALITY } from '../../data/quality.js';

export function buildToText({ id, name, ...b }) {
  return `Сборка: ${name}. ${CLASSES[b.cls].n}, ${b.lv} уровень, ${QUALITY[b.q][0]}\n#MMOBUILD${JSON.stringify({ name, ...b })}`;
}

/* Все сборки из текста: [{ name, build }]. Строки с ошибками пропускаются */
export function textToBuilds(text) {
  const out = [];
  for (const [, json] of String(text).matchAll(/#MMOBUILD(\{.*\})/g)) {
    try {
      const raw = JSON.parse(json),
        build = cleanBuild(raw);
      if (build) out.push({ name: cleanName(raw.name), build: limitSame(build) });
    } catch (e) {
      /* строка обрезана или исправлена вручную */
    }
  }
  return out;
}
