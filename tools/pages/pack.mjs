/**
 * Копия сайта для публикации: node tools/pages/pack.mjs
 * Собирает в dist/ страницу, картинки и папку с кодом: модули упакованы в несколько файлов, стили - в один.
 * Папка названа по содержимому (build-...), поэтому браузер не смешает файлы разных версий. Исходники работают и без упаковки.
 */
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { ROOT, listFiles, read } from '../lib/project.mjs';
import { bundle } from './bundle.mjs';
import { hudFiles } from './hud.mjs';
import { joinStyles } from './styles.mjs';

const DIST = `${ROOT}/dist`;

/* 3D-предмет первого экрана планировщика: его модули не должны ждать файл со сценой героя */
const EARLY = ['src/planner/features/hero/scene3d/create.js'];

const write = (to, text) => {
  mkdirSync(dirname(`${DIST}/${to}`), { recursive: true });
  writeFileSync(`${DIST}/${to}`, text);
};

function copy(from, to = from) {
  mkdirSync(dirname(`${DIST}/${to}`), { recursive: true });
  copyFileSync(`${ROOT}/${from}`, `${DIST}/${to}`);
}

/* Страница ссылается на исходники, в копии - на файлы сборки */
function pageFor(folder) {
  let page = read('index.html');
  for (const [from, to] of [['href="src/styles.css"', `href="${folder}/style.css"`], ['src="src/main.js"', `src="${folder}/main.js"`]]) {
    if (page.split(from).length !== 2) throw new Error(`index.html: ожидалась одна строка с ${from}`);
    page = page.replace(from, to);
  }
  return page;
}

const code = listFiles('src').filter(path => path.endsWith('.js'));
const files = bundle(new Map(code.map(path => [path, read(path)])), { early: EARLY });
files.set('style.css', joinStyles(read));

const hash = createHash('sha256');
for (const [name, text] of files) hash.update(name).update(text);
const folder = `build-${hash.digest('hex').slice(0, 10)}`;

rmSync(DIST, { recursive: true, force: true });
for (const [name, text] of files) write(`${folder}/${name}`, text);
write('index.html', pageFor(folder));
const hud = hudFiles();
for (const [path, text] of hud) write(path, text);
const images = listFiles('img');
for (const path of images) copy(path);
copy('tools/pages/sw.js', 'sw.js');
/* Без этого файла GitHub Pages обрабатывает сайт через Jekyll */
write('.nojekyll', '');
const size = [...files].map(([name, text]) => `  ${name} ${Math.round(Buffer.byteLength(text) / 1024)} КБ`).join('\n');
console.log(`Готово: dist/${folder}\n${size}\nМодулей ${code.length}, картинок ${images.length}, файлов игрового экрана ${hud.size}`);
