/**
 * Автотесты: node tools/test.mjs [--update] [часть пути]
 * Запускает все tests/**\/*.test.js через node:test. С ключом --update перезаписывает контрольные числа tests/snapshots.
 */
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, listFiles } from './lib/project.mjs';

const args = process.argv.slice(2);
const update = args.includes('--update');
const filter = args.find(a => !a.startsWith('--')) ?? '';
/* Список собирается здесь, а не шаблоном: шаблоны node --test понимает только с версии 21 */
const files = listFiles('tests').filter(f => f.endsWith('.test.js') && f.includes(filter));
if (!files.length) {
  console.error(`Нет тестов${filter ? ` с "${filter}" в пути` : ''}`);
  process.exit(1);
}
const started = Date.now();
const { status } = spawnSync(process.execPath, ['--test', `--test-reporter=${pathToFileURL(`${ROOT}/tools/lib/test-reporter.mjs`)}`, ...files], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, UPDATE_SNAPSHOTS: update ? '1' : '' },
});
const seconds = ((Date.now() - started) / 1000).toFixed(1);
if (status) {
  console.error(`Тесты не прошли (${files.length} файлов, ${seconds} с)`);
  process.exitCode = 1;
} else console.log(`Тесты прошли: ${files.length} файлов, ${seconds} с${update ? '. Контрольные числа обновлены, просмотри git diff tests/snapshots' : ''}`);
