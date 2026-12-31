/**
 * Контрольные числа: сравнение расчета с tests/snapshots/<имя>.json и осознанное обновление этих файлов.
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const UPDATE = process.env.UPDATE_SNAPSHOTS === '1';

const SHOWN = 40;
const HOW = 'Так и задумано? Запусти npm run test:update и просмотри изменения tests/snapshots в git diff. Нет - ищи случайную правку формулы или числа.';
const pathOf = name => fileURLToPath(new URL(`../snapshots/${name}.json`, import.meta.url));

/* Последние знаки дробей зависят от версии node, поэтому числа хранятся с шестью знаками */
const tidy = v => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v);

/* Вложенный объект в плоский: { 'Воин 50': { 'Урон': 1 } } -> { 'Воин 50 / Урон': 1 } */
export function flatten(value, prefix = '') {
  const out = {};
  for (const [key, v] of Object.entries(value)) {
    const label = prefix ? `${prefix} / ${key}` : key;
    assert.ok(typeof v !== 'number' || Number.isFinite(v), `${label}: получилось ${v}, а нужно число`);
    if (v && typeof v === 'object') Object.assign(out, flatten(v, label));
    else out[label] = tidy(v);
  }
  return out;
}

/* Строки отличий по-русски, пусто - все совпало */
export function describeChanges(was, now) {
  const lines = [];
  for (const label of new Set([...Object.keys(was), ...Object.keys(now)])) {
    if (!(label in now)) lines.push(`${label}: было ${was[label]}, теперь такого числа нет`);
    else if (!(label in was)) lines.push(`${label}: раньше не было, стало ${now[label]}`);
    else if (was[label] !== now[label]) lines.push(`${label}: было ${was[label]}, стало ${now[label]}`);
  }
  return lines;
}

/* Сравнить объект "подпись - число" (можно вложенный) с сохраненным. Одно имя - один вызов */
export function snapshot(name, value) {
  const path = pathOf(name);
  const now = flatten(value);
  if (UPDATE) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(now, null, 2) + '\n');
    return;
  }
  if (!existsSync(path)) assert.fail(`Нет контрольных чисел tests/snapshots/${name}.json. Создай их: npm run test:update`);
  const lines = describeChanges(JSON.parse(readFileSync(path, 'utf8')), now);
  if (!lines.length) return;
  const rest = lines.length > SHOWN ? `\n  и еще ${lines.length - SHOWN}` : '';
  assert.fail(`Изменились контрольные числа "${name}", отличий ${lines.length}:\n  ${lines.slice(0, SHOWN).join('\n  ')}${rest}\n${HOW}`);
}
