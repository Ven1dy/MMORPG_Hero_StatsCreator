/**
 * Чтение проекта для инструментов: список файлов, заголовки, импорты и экспорты.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../..', import.meta.url)).replace(/\\/g, '/').replace(/\/$/, '');

/* Все файлы папки, пути от корня проекта через прямую черту */
export function listFiles(dir) {
  return readdirSync(`${ROOT}/${dir}`, { withFileTypes: true })
    .flatMap(e => (e.isDirectory() ? listFiles(`${dir}/${e.name}`) : [`${dir}/${e.name}`]))
    .sort();
}

export const read = path => readFileSync(`${ROOT}/${path}`, 'utf8').replace(/\r\n/g, '\n');

/* Первый комментарий файла: из него строится указатель. У Python это строка в тройных кавычках */
export function headerOf(source) {
  const m = source.match(/^\/\*\*?\s*([\s\S]*?)\*\//) ?? source.match(/^"""([\s\S]*?)"""/);
  if (!m) return '';
  return m[1]
    .split('\n')
    .map(l => l.replace(/^\s*\*\s?/, '').trim())
    .filter(Boolean)
    .join(' ');
}

/* Адрес импорта относительно корня проекта. Путь с черты в начале отсчитывается от корня сайта */
export const resolveImport = (from, to) => (to.startsWith('/') ? posix.normalize(to.slice(1)) : posix.normalize(posix.join(dirname(from), to)));

/* Импорты файла: [{ file, names }]. names пуст у динамического import() и у импорта без имен. Модули самого Node (node:fs) пропускаются */
export function importsOf(path, source) {
  const out = [];
  for (const m of source.matchAll(/^import\s*\{([^}]*)\}\s*from\s*'(?!node:)([^']+)'/gm))
    out.push({
      file: resolveImport(path, m[2]),
      names: m[1].split(',').map(x => x.trim().split(/\s+as\s+/)[0]).filter(Boolean),
    });
  for (const m of source.matchAll(/^import\s+'(?!node:)([^']+)'/gm)) out.push({ file: resolveImport(path, m[1]), names: [] });
  for (const m of source.matchAll(/\bimport\('([^']+)'\)/g)) out.push({ file: resolveImport(path, m[1]), names: [] });
  return out;
}

export function exportsOf(source) {
  const names = new Set();
  for (const m of source.matchAll(/^export\s+(?:async\s+)?(?:const|let|function\*?|class)\s+([\w$]+)/gm)) names.add(m[1]);
  /* несколько имен в одном объявлении: export const a = 1,\n  b = 2; */
  for (const [text] of source.matchAll(/^export\s+(?:const|let)\s+[\w$]+ = [^;]*;/gm)) for (const m of text.matchAll(/,\s+([\w$]+) = /g)) names.add(m[1]);
  /* export { a, b } */
  for (const m of source.matchAll(/^export\s*\{([^}]*)\}/gm))
    for (const x of m[1].split(',')) if (x.trim()) names.add(x.trim().split(/\s+as\s+/).pop());
  return names;
}
