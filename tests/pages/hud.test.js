/**
 * Сборка страницы игрового экрана: все адреса ведут на собранные файлы и картинки.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { posix } from 'node:path';
import test from 'node:test';
import { ROOT, importsOf } from '../../tools/lib/project.mjs';
import { hudFiles } from '../../tools/pages/hud.mjs';

const files = hudFiles();

test('ссылки страницы ведут на файлы сборки или картинки', () => {
  const links = [...files.get('hud/index.html').matchAll(/(?:href|src)="(?!https?:)([^"]+)"/g)].map(m => posix.join('hud', m[1]));
  assert.ok(links.length > 20);
  for (const path of links) assert.ok(files.has(path) || existsSync(`${ROOT}/${path}`), path);
});

test('импорты модулей остаются внутри сборки', () => {
  for (const [path, text] of files) if (path.endsWith('.js')) for (const { file } of importsOf(path, text)) assert.ok(files.has(file), `${path} -> ${file}`);
});
