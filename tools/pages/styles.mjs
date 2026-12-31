/**
 * Упаковка стилей: файлы из списка @import в src/styles.css -> один текст в том же порядке.
 */
import { resolveImport } from '../lib/project.mjs';
import { stripComments } from './module.mjs';

/* Адреса в url() отсчитываются от файла стилей, а он теперь лежит в папке сборки, на уровень ниже корня сайта */
const moveUrls = (file, source) =>
  source.replace(/url\(\s*(["']?)(?!["']?(?:[a-z][\w+.-]*:|\/|#))([^"')]+)\1\s*\)/gi, (_, quote, to) => `url("../${resolveImport(file, to)}")`);

export function joinStyles(read, start = 'src/styles.css') {
  const list = stripComments(read(start) + '\n');
  const files = [...list.matchAll(/^@import "([^"]+)";$/gm)].map(m => resolveImport(start, m[1]));
  if (list.replace(/^@import "[^"]+";$/gm, '').trim()) throw new Error(`${start}: кроме строк @import "файл"; здесь ничего быть не должно`);
  return files
    .map(file => {
      const source = read(file);
      if (/^\s*@(import|charset)/m.test(source)) throw new Error(`${file}: @import и @charset допустимы только в ${start}`);
      return moveUrls(file, stripComments(source + '\n')).trim() + '\n';
    })
    .join('');
}
