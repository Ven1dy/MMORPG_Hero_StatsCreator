/**
 * Синтаксис всех файлов JavaScript одним процессом node: файлы разбираются как модули, код не выполняется.
 * Отдельный запуск node --check на каждый файл дает тот же ответ, но на сотнях файлов занимает намного больше времени.
 */
import { spawnSync } from 'node:child_process';
import { ROOT } from './project.mjs';

const node = (args, input) => spawnSync(process.execPath, args, { cwd: ROOT, input, encoding: 'utf8', maxBuffer: 1e8 });

/* SourceTextModule доступен только с ключом, поэтому разбор идет в дочернем процессе */
const PARSE = `
  import { readFileSync } from 'node:fs';
  import { SourceTextModule } from 'node:vm';
  const bad = JSON.parse(readFileSync(0, 'utf8')).filter(([, source]) => {
    try {
      new SourceTextModule(source);
    } catch (e) {
      return true;
    }
  });
  console.log(JSON.stringify(bad.map(x => x[0])));
`;

/* sources: [[файл, текст], ...]. Ответ: [[файл, описание с номером строки], ...] */
export function syntaxErrors(sources) {
  const { stdout, stderr, status } = node(['--experimental-vm-modules', '--no-warnings', '--input-type=module', '-e', PARSE], JSON.stringify(sources));
  if (status) throw new Error(`Проверка синтаксиса не запустилась: ${stderr}`);
  /* Номер строки сообщает только node --check, он нужен лишь для файлов с ошибкой */
  return JSON.parse(stdout).map(file => [file, node(['--check', file]).stderr.split('\n').slice(0, 5).join(' ') || 'не разбирается как модуль']);
}
