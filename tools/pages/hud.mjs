/**
 * Страница игрового экрана для публикации: копия hud, где код и стили лежат в папке с хешем содержимого.
 */
import { createHash } from 'node:crypto';
import { listFiles, read } from '../lib/project.mjs';

/* Путь от dist -> текст. Модули остаются отдельными файлами, предзагрузка убирает ожидание цепочки импортов */
export function hudFiles() {
  const code = listFiles('hud').filter(path => /\.(js|css)$/.test(path)).map(path => [path.slice('hud/'.length), read(path)]);
  const hash = createHash('sha256');
  for (const [name, text] of code) hash.update(name).update(text);
  const folder = `build-${hash.digest('hex').slice(0, 10)}`;

  const preload = code.filter(([name]) => name.endsWith('.js')).map(([name]) => `  <link rel="modulepreload" href="${folder}/${name}">`);
  const page = read('hud/index.html')
    .replace(/(href|src)="((?:css|js)\/[^"]+)"/g, `$1="${folder}/$2"`)
    .replace('</head>', `${preload.join('\n')}\n</head>`);
  return new Map([['hud/index.html', page], ...code.map(([name, text]) => [`hud/${folder}/${name}`, text])]);
}
