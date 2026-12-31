/**
 * Копия сайта для публикации: node tools/pages/pack.mjs
 * Копирует в dist/ страницу, код и стили из src и картинки из img. Документация, тесты и инструменты не копируются.
 */
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { ROOT, listFiles } from '../lib/project.mjs';

const DIST = `${ROOT}/dist`;

function copy(from, to = from) {
  mkdirSync(dirname(`${DIST}/${to}`), { recursive: true });
  copyFileSync(`${ROOT}/${from}`, `${DIST}/${to}`);
}

rmSync(DIST, { recursive: true, force: true });
const code = listFiles('src').filter(path => /\.(js|css)$/.test(path));
const images = listFiles('img');
for (const path of ['index.html', ...code, ...images]) copy(path);
copy('tools/pages/sw.js', 'sw.js');
/* Без этого файла GitHub Pages обрабатывает сайт через Jekyll */
writeFileSync(`${DIST}/.nojekyll`, '');
console.log(`Готово: dist/, файлов кода ${code.length}, картинок ${images.length}`);
