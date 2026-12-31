/**
 * Сохраненные сборки: список в памяти браузера, добавить, изменить, удалить, отменить.
 */
import { cleanBuild, cleanName } from './clean.js';
import { CLASSES } from '../../data/classes.js';
import { readJson, writeJson } from '../../../core/storage.js';

export const BUILDS_KEY = 'mmo-builds-v1';

/* Больше сборок не хранится: список и память браузера не бесконечны */
export const MAX_BUILDS = 60;

export const FULL = `Сохранено уже ${MAX_BUILDS} сборок, больше не помещается. Удали ненужную.`;

/* Что сейчас в разделе, но не сохраняется.
   rename: { id, text } - имя в правке; undo: { was, at } - сборка до удаления или замены; a и b - что сравнивается */
export const ui = { msg: '', rename: null, undo: null, box: '', a: 'now', b: '' };

/* Испорченные записи пропускаются, остальные остаются */
function load() {
  const raw = readJson(BUILDS_KEY),
    seen = new Set(),
    list = [];
  for (const x of Array.isArray(raw) ? raw : []) {
    const b = cleanBuild(x);
    if (!b || list.length >= MAX_BUILDS) continue;
    const id = typeof x.id === 'string' && /^[a-z0-9]{1,20}$/.test(x.id) && !seen.has(x.id) ? x.id : newId(seen);
    seen.add(id);
    list.push({ id, name: cleanName(x.name) || defaultName(b), ...b });
  }
  return list;
}

function newId(taken) {
  let n = Date.now();
  while (taken.has(n.toString(36))) n++;
  return n.toString(36);
}

export const defaultName = b => `${CLASSES[b.cls].n}, ${b.lv} уровень`;

export const builds = load();

/* Содержимое сборки строкой: одинаковые сборки дают одинаковую строку, имя не учитывается */
export const plain = ({ id, name, ...b }) => JSON.stringify(b);

export const buildById = id => builds.find(x => x.id === id);

/* Записать список. false - браузер не дал сохранить */
export function saveBuilds() {
  writeJson(BUILDS_KEY, builds);
  return JSON.stringify(readJson(BUILDS_KEY)) === JSON.stringify(builds);
}

/* Свободное имя: «Танк», потом «Танк 2» */
export function freeName(name, exceptId) {
  const used = new Set(builds.filter(x => x.id !== exceptId).map(x => x.name));
  let out = name;
  for (let n = 2; used.has(out); n++) out = `${cleanName(name).slice(0, 36)} ${n}`;
  return out;
}

/* Добавить сборку после after или в конец. null - места нет */
export function addBuild(name, build, after) {
  if (builds.length >= MAX_BUILDS) return null;
  const b = {
      id: newId(new Set(builds.map(x => x.id))),
      name: freeName(cleanName(name) || defaultName(build)),
      ...structuredClone(build),
    },
    at = after ? builds.findIndex(x => x.id === after) + 1 : builds.length;
  builds.splice(at, 0, b);
  return b;
}

export function replaceBuild(id, build) {
  const at = builds.findIndex(x => x.id === id);
  ui.undo = { was: builds[at], at };
  builds[at] = { id, name: builds[at].name, ...structuredClone(build) };
}

export function removeBuild(id) {
  const at = builds.findIndex(x => x.id === id);
  ui.undo = { was: builds[at], at };
  builds.splice(at, 1);
}

/* Вернуть сборку, какой она была до удаления или замены */
export function undoLast() {
  const { was, at } = ui.undo,
    i = builds.findIndex(x => x.id === was.id);
  if (i >= 0) builds[i] = { ...was, name: builds[i].name };
  else builds.splice(at, 0, { ...was, name: freeName(was.name) });
  ui.undo = null;
  return was;
}
