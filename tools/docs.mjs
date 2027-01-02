/**
 * Указатели: node tools/docs.mjs
 * Собирает карту папок docs/INDEX.md и таблицы файлов в README.md каждой папки из первых комментариев файлов.
 * С ключом --check ничего не пишет, только сообщает, что указатель устарел.
 */
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, posix } from 'node:path';
import { ROOT, headerOf, importsOf, listFiles, read } from './lib/project.mjs';

const CHECK = process.argv.includes('--check');
const START = '<!-- index:start -->';
const END = '<!-- index:end -->';

const all = ['src', 'hud', 'tests'].flatMap(listFiles);
const files = all
  .filter(f => /\.(js|css)$/.test(f))
  .map(path => {
    const source = read(path);
    return { path, title: headerOf(source), lines: source.split('\n').length - 1, imports: path.endsWith('.js') ? importsOf(path, source) : [] };
  });
const readmes = all.filter(f => f.endsWith('/README.md'));

/* Папка с README, которой принадлежит файл */
const homes = readmes.map(f => dirname(f)).sort((a, b) => b.length - a.length);
const homeOf = path => homes.find(d => path.startsWith(d + '/'));
const titleOf = home => read(`${home}/README.md`).match(/^# (.+)/)?.[1] ?? home;
const cell = text => text.replace(/\|/g, '\\|');
const link = (from, home) => `[${titleOf(home)}](${posix.relative(from, home)}/README.md)`;

/* Связи между папками считаются по импортам. Тесты не в счет: они берут что-то почти из каждой папки */
const uses = new Map(homes.map(h => [h, new Set()]));
for (const f of files.filter(f => !f.path.startsWith('tests/')))
  for (const i of f.imports) {
    const from = homeOf(f.path);
    const to = homeOf(i.file);
    if (from && to && from !== to) uses.get(from).add(to);
  }

function folderIndex(home) {
  const rows = files.filter(f => homeOf(f.path) === home).map(f => `| [${posix.relative(home, f.path)}](${posix.relative(home, f.path)}) | ${cell(f.title)} | ${f.lines} |`);
  const inside = homes.filter(h => dirname(h) === home || (h.startsWith(home + '/') && homeOf(dirname(h) + '/x') === home)).sort();
  const needs = [...uses.get(home)].filter(h => !inside.includes(h)).sort();
  const neededBy = homes.filter(h => uses.get(h).has(home) && !inside.includes(h)).sort();
  const parts = [];
  if (inside.length) parts.push('## Папки внутри', '', ...inside.map(h => `- ${link(home, h)}`), '');
  if (rows.length) parts.push('## Файлы', '', '| Файл | Что внутри | Строк |', '| --- | --- | ---: |', ...rows, '');
  if (needs.length) parts.push('## Берет из', '', needs.map(h => link(home, h)).join(', '), '');
  if (neededBy.length) parts.push('## Нужна для', '', neededBy.map(h => link(home, h)).join(', '), '');
  return ['', ...parts].join('\n');
}

/* Первое предложение README: зачем папка. Ссылки убираются, их адреса верны только внутри самой папки */
const purposeOf = home => {
  const text = read(`${home}/README.md`).match(/^# .+\n+([^\n#<][^\n]*(?:\n[^\n#<][^\n]*)*)/)?.[1] ?? '';
  return text.replace(/\n/g, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').split(/(?<=[.!?])\s(?![а-яa-z])/)[0];
};

/* Карта папок. Списки файлов живут только в README папок, здесь они не повторяются */
function wholeIndex() {
  const out = ['# Карта папок', '', 'Собирается командой `npm run docs` из README папок. Руками не правится. Список файлов с пояснениями лежит в README нужной папки.', ''];
  const depth = h => homes.filter(p => h.startsWith(p + '/')).length;
  /* Подпапка идет сразу за своей папкой: сравниваем по частям пути */
  const sorted = [...homes].sort((a, b) => (a + '/' < b + '/' ? -1 : 1));
  out.push(...sorted.map(h => `${'  '.repeat(depth(h))}- [${titleOf(h)}](../${h}/README.md) \`${h}\`: ${purposeOf(h)}`), '');
  const loose = files.filter(f => !homeOf(f.path));
  if (loose.length) out.push('## Файлы в корне src', '', '| Файл | Что внутри |', '| --- | --- |', ...loose.map(f => `| [${posix.basename(f.path)}](../${f.path}) | ${cell(f.title)} |`), '');
  return out.join('\n');
}

const stale = [];
function save(path, text) {
  if (existsSync(`${ROOT}/${path}`) && read(path) === text) return;
  stale.push(path);
  if (!CHECK) writeFileSync(`${ROOT}/${path}`, text);
}

for (const path of readmes) {
  const text = read(path);
  const [before, rest] = text.split(START);
  if (rest === undefined) throw new Error(`В ${path} нет метки ${START}`);
  save(path, before + START + '\n' + folderIndex(dirname(path)) + END + rest.split(END)[1]);
}
save('docs/INDEX.md', wholeIndex());

if (!stale.length) console.log(`Указатели в порядке, файлов: ${files.length}`);
else if (CHECK) {
  console.error(`Устарели: ${stale.join(', ')}. Запусти npm run docs`);
  process.exitCode = 1;
} else console.log(`Обновлено: ${stale.length}, файлов в указателе: ${files.length}`);
