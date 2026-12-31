/**
 * Граф модулей для упаковки. Импорты и имена экспортов сообщает сам движок JavaScript (vm.SourceTextModule): код только
 * связывается, но не выполняется, поэтому импорт несуществующего имени обнаруживается здесь же.
 */
import { spawnSync } from 'node:child_process';
import { resolveImport } from '../lib/project.mjs';

/* SourceTextModule доступен только с ключом, поэтому разбор идет в дочернем процессе */
const LINK = `
  import { readFileSync } from 'node:fs';
  import { posix } from 'node:path';
  import { SourceTextModule } from 'node:vm';
  const files = new Map(JSON.parse(readFileSync(0, 'utf8')));
  const modules = new Map();
  for (const [file, source] of files) modules.set(file, new SourceTextModule(source, { identifier: file }));
  const target = (from, to) => posix.join(posix.dirname(from), to);
  for (const m of modules.values())
    if (m.status === 'unlinked')
      await m.link((to, from) => {
        const found = modules.get(target(from.identifier, to));
        if (!found) throw new Error(from.identifier + ': нет модуля ' + to);
        return found;
      });
  const out = {};
  for (const [file, m] of modules)
    out[file] = {
      deps: (m.moduleRequests?.map(x => x.specifier) ?? m.dependencySpecifiers).map(to => target(file, to)),
      names: Reflect.ownKeys(m.namespace).filter(x => typeof x === 'string'),
    };
  console.log(JSON.stringify(out));
`;

/* sources: Map файл -> текст. Ответ: { файл: { deps: файлы по порядку импорта, names: имена экспортов } } */
export function linkModules(sources) {
  const args = ['--experimental-vm-modules', '--no-warnings', '--input-type=module', '-e', LINK];
  const { stdout, stderr, status } = spawnSync(process.execPath, args, { input: JSON.stringify([...sources]), encoding: 'utf8', maxBuffer: 1e8 });
  if (status) throw new Error(`Модули не связались: ${stderr.trim()}`);
  return JSON.parse(stdout);
}

const targets = (file, source, pattern) => [...source.matchAll(pattern)].map(m => resolveImport(file, m[1]));

/* Файлы из import() и файлы потоков new Worker(new URL('...', import.meta.url)) */
export const loadsOf = (file, source) => targets(file, source, /\bimport\('([^']+)'\)/g);
export const workersOf = (file, source) => targets(file, source, /new URL\('([^']+)', import\.meta\.url\)/g);

/* Все, что нужно модулю entry по обычным импортам, вместе с ним */
export function reach(links, entry) {
  const found = new Set();
  const visit = file => {
    if (found.has(file)) return;
    found.add(file);
    links[file].deps.forEach(visit);
  };
  visit(entry);
  return found;
}

/* То же вместе с модулями, которые загрузит import(): из них собираются файлы сайта */
export function findEntries(links, sources, start) {
  const entries = new Set(),
    seen = new Set();
  const visit = entry => {
    for (const file of reach(links, entry)) {
      if (seen.has(file)) continue;
      seen.add(file);
      for (const next of loadsOf(file, sources.get(file))) {
        if (!links[next]) throw new Error(`${file}: import() несуществующего файла ${next}`);
        entries.add(next);
        visit(next);
      }
    }
  };
  visit(start);
  return { entries: [...entries], files: [...seen] };
}
