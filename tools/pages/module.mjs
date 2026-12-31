/**
 * Модуль JavaScript -> функция для общего файла. Имена в коде не меняются: у каждого модуля своя область видимости,
 * импорты становятся ее переменными, экспорты - свойствами с чтением текущего значения.
 */
import { Script } from 'node:vm';
import { resolveImport } from '../lib/project.mjs';

/* Комментарии, занимающие строки целиком. Такие же строки внутри шаблонов - комментарии GLSL, CSS и HTML, они тоже не нужны */
export const stripComments = source => source.replace(/^[ \t]*\/\*(?:(?!\*\/)[\s\S])*\*\/[ \t]*\n/gm, '');

const IMPORT = /^import\s+(?:(\{[^}]*\}|\* as [\w$]+)\s*from\s*)?'([^']+)';?[ \t]*\n?/gm;
const REEXPORT = /^export\s*\{([^}]*)\}\s*from\s*'([^']+)';?[ \t]*\n?/gm;
const LIST = /^export\s*\{([^}]*)\};?[ \t]*\n?/gm;
const LIVE = /^export let ([\w$]+)( =|;)/gm;

/* 'a, b as c' -> [['a', 'a'], ['b', 'c']] */
const pairs = text =>
  text
    .replace(/[{}]/g, '')
    .split(',')
    .map(x => x.trim())
    .filter(Boolean)
    .map(x => x.split(/\s+as\s+/))
    .map(([a, b = a]) => [a, b]);

/* Имена, которым модуль присваивает новые значения после загрузки: export let */
export function liveNames(file, source) {
  const names = [...source.matchAll(LIVE)].map(m => m[1]);
  if (names.length !== [...source.matchAll(/^export let\b/gm)].length || /^export let [^;{([]*,$/m.test(source))
    throw new Error(`${file}: объяви каждую export let отдельной строкой, иначе упаковщик ее не распознает`);
  return names;
}

/* Разрешен ли await на верхнем уровне, определяет сам движок: тело не подходит обычному генератору */
function kindOf(file, body) {
  for (const kind of ['function*', 'async function*'])
    try {
      new Script(`'use strict';(${kind}(__init){${body}\n})`);
      return kind;
    } catch (e) {
      if (kind !== 'function*') throw new Error(`${file}: не собирается. ${e.message}`);
    }
}

/* Текст вызова __def для общего файла. idOf: файл -> номер модуля. live: Map имя -> файл, где объявлена export let. workerUrl: файл потока -> имя файла сборки */
export function wrapModule(file, original, { deps, names }, { idOf, live, workerUrl }) {
  const locals = [],
    links = [],
    exported = new Map(names.map(n => [n, n])),
    seen = new Set();
  const take = to => {
    const from = resolveImport(file, to);
    seen.add(from);
    return `(${idOf(from)})`;
  };
  let code = stripComments(original).replace(LIVE, (_, name, rest) => (rest === ';' ? '' : `${name} =`));

  code = code.replace(IMPORT, (_, what, to) => {
    const from = take(to);
    if (what?.startsWith('*')) {
      locals.push(what.slice(5));
      links.push(`${what.slice(5)} = __ns${from};`);
    } else if (what) {
      /* export let видна из общей области файла, копия устарела бы */
      const copied = pairs(what).filter(([a, b]) => {
        if (live.get(a) !== resolveImport(file, to)) return true;
        if (a !== b) throw new Error(`${file}: export let ${a} импортируется без нового имени`);
      });
      locals.push(...copied.map(x => x[1]));
      if (copied.length) links.push(`({ ${copied.map(([a, b]) => (a === b ? a : `${a}: ${b}`)).join(', ')} } = __from${from});`);
    }
    return '';
  });
  code = code.replace(REEXPORT, (_, what, to) => {
    take(to);
    for (const [a, b] of pairs(what)) exported.set(b, `__ns(${idOf(resolveImport(file, to))}).${a}`);
    return '';
  });
  code = code.replace(LIST, (_, what) => {
    for (const [a, b] of pairs(what)) exported.set(b, a);
    return '';
  });
  code = code.replace(/^export (?=(?:async )?(?:const|function|class)\b)/gm, '');
  if (seen.size !== new Set(deps).size || deps.some(d => !seen.has(d)) || /^export\b/m.test(code)) throw new Error(`${file}: незнакомый вид import или export`);

  code = code
    .replace(/\bimport\('([^']+)'\)/g, (_, to) => `__load(${idOf(resolveImport(file, to))})`)
    .replace(/new URL\('([^']+)', import\.meta\.url\)/g, (_, to) => `new URL(${JSON.stringify(workerUrl(resolveImport(file, to)))}, import.meta.url)`);
  if (/\bimport\(|\bimport\.meta\b(?!\.url\))/.test(code)) throw new Error(`${file}: незнакомый вид import() или import.meta`);
  const getters = [...exported].map(([name, value]) => `get ${name}() { return ${value}; }`).join(', ');
  const body = `${locals.length ? `let ${locals.join(', ')};\n` : ''}__init({ __proto__: null, ${getters} }, () => { ${links.join(' ')} });\nyield;\n${code}`;
  /* import.meta есть только у модулей, для проверки синтаксиса он заменен */
  const kind = kindOf(file, body.replaceAll('import.meta.url', "''"));
  return { waits: kind !== 'function*', text: `/* ${file} */\n__def(${idOf(file)}, [${deps.map(idOf)}], ${kind} (__init) {\n${body}});\n` };
}
