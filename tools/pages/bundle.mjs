/**
 * Упаковка JavaScript: сотни модулей -> main.js, stage.js, по файлу на отдельную часть и по файлу на поток.
 * Модули делятся так: main.js - все, что нужно сразу; stage.js - общее для нескольких import(); остальное лежит у своего import().
 */
import { ROOT } from '../lib/project.mjs';
import { readFileSync } from 'node:fs';
import { findEntries, linkModules, reach, workersOf } from './graph.mjs';
import { liveNames, stripComments, wrapModule } from './module.mjs';

const part = name => stripComments(readFileSync(`${ROOT}/tools/pages/${name}`, 'utf8').replace(/\r\n/g, '\n')).trim();

/* Функции runtime.js и loader.js, которые вызывает код модулей */
const TOOLS = ['__def', '__from', '__ns', '__load'];

/* Имя файла сборки: src/stage3d/arena/index.js -> stage3d-arena.js, src/stage3d/model/worker.js -> stage3d-model-worker.js */
const fileName = path => path.replace(/^src\//, '').replace(/(\/index)?\.js$/, '').replaceAll('/', '-') + '.js';

/* Модуль -> файл сборки. early: части, чьи общие модули лежат в main.js: они нужны на первом экране и не должны ждать stage.js */
function divide(links, start, entries, early) {
  const home = new Map([...reach(links, start)].map(f => [f, 'main.js']));
  const users = new Map();
  for (const entry of entries)
    for (const file of reach(links, entry)) if (!home.has(file)) users.set(file, [...(users.get(file) ?? []), entry]);
  for (const [file, list] of users) home.set(file, list.length === 1 ? fileName(list[0]) : list.some(x => early.includes(x)) ? 'main.js' : 'stage.js');
  return home;
}

/* sources: Map файл -> текст. Ответ: Map имя файла -> текст */
export function bundle(sources, { start = 'src/main.js', early = [] } = {}) {
  const links = linkModules(sources);
  const { entries, files } = findEntries(links, sources, start);
  const home = divide(links, start, entries, early);

  const live = new Map();
  for (const file of files)
    for (const name of liveNames(file, sources.get(file))) {
      if (live.has(name)) throw new Error(`export let ${name} есть и в ${live.get(name)}, и в ${file}: переименуй одну из них`);
      live.set(name, file);
    }

  /* Номера вместо путей: путь к исходнику остается комментарием над модулем */
  const ids = new Map(Object.keys(links).map((file, i) => [file, i])),
    idOf = file => ids.get(file);
  const out = new Map(),
    wrapped = new Map();
  const wrap = file => {
    if (!wrapped.has(file)) wrapped.set(file, wrapModule(file, sources.get(file), links[file], { idOf, live, workerUrl: fileName }));
    return wrapped.get(file);
  };
  /* Вызов __run: await нужен, только если он есть у самих модулей */
  const run = entry => `${[...reach(links, entry)].some(f => wrap(f).waits) ? 'await ' : ''}__run(${idOf(entry)});\n`;
  const declare = list => (list.length ? `let ${list.join(', ')};\n` : '');

  /* export let одного файла сборки видны в другом через обычный импорт: он сам следит за новыми значениями */
  const chunk = name => {
    const own = files.filter(f => home.get(f) === name);
    const mine = [...live].filter(([, f]) => own.includes(f)).map(x => x[0]);
    const borrowed = new Map([['main.js', new Set(name === 'main.js' ? [] : TOOLS)]]);
    for (const file of own)
      for (const dep of links[file].deps)
        for (const [variable, owner] of live)
          if (owner === dep && home.get(dep) !== name) borrowed.set(home.get(dep), (borrowed.get(home.get(dep)) ?? new Set()).add(variable));
    const imports = [...borrowed].filter(x => x[1].size).map(([from, names]) => `import { ${[...names].join(', ')} } from './${from}';\n`);
    return { own, mine, head: imports.join('') + declare(mine) };
  };

  for (const name of new Set(['main.js', ...home.values()])) {
    const { own, mine, head } = chunk(name);
    const body = own.map(f => wrap(f).text).join('');
    if (name !== 'main.js') {
      out.set(name, head + body + (mine.length ? `export { ${mine.join(', ')} };\n` : ''));
      continue;
    }
    const table = entries.map(e => [idOf(e), [...new Set([...reach(links, e)].map(f => home.get(f)))].filter(f => f !== name).map(f => './' + f)]);
    const tools = `${part('runtime.js')}\nconst __FILES = ${JSON.stringify(Object.fromEntries(table))};\n${part('loader.js')}\n`;
    out.set(name, `${head}${tools}${body}export { ${[...TOOLS, ...mine].join(', ')} };\nawait __run(${idOf(start)}, true);\n`);
  }

  /* Поток не видит модули страницы, поэтому его файл содержит все нужное сам */
  for (const worker of new Set(files.flatMap(f => workersOf(f, sources.get(f))))) {
    if (!links[worker]) throw new Error(`нет файла потока ${worker}`);
    const own = [...reach(links, worker)];
    const mine = own.flatMap(f => liveNames(f, sources.get(f)));
    out.set(fileName(worker), `${declare(mine)}${part('runtime.js')}\n${own.map(f => wrap(f).text).join('')}${run(worker)}`);
  }
  return out;
}
