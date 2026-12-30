/**
 * Закрытая копия сайта: node tools/pages/pack.mjs
 * Шифрует весь сайт паролем и кладет в dist/. Без пароля в dist видна только форма входа.
 * Пароль берется из переменной SITE_PASSWORD или из файла .site-password (в git он не попадает).
 */
import { createCipheriv, createHmac, pbkdf2Sync, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { ROOT, listFiles, read } from '../lib/project.mjs';
import { MIN_PASSWORD, ROUNDS, SALT } from './config.mjs';

const DIST = `${ROOT}/dist`;
const local = `${ROOT}/.site-password`;
const password = (process.env.SITE_PASSWORD || (existsSync(local) ? readFileSync(local, 'utf8') : '')).trim();
if (password.length < MIN_PASSWORD) {
  console.error(`Нужен пароль не короче ${MIN_PASSWORD} знаков: переменная SITE_PASSWORD или файл .site-password`);
  process.exit(1);
}

const key = pbkdf2Sync(password, Buffer.from(SALT, 'hex'), ROUNDS, 32, 'sha256');

/* AES-256-GCM: 12 байт случайного начала, шифр, 16 байт подписи. Такой порядок ждет WebCrypto */
function encrypt(data) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, cipher.update(data), cipher.final(), cipher.getAuthTag()]);
}

/* Имя картинки ничего не говорит о содержимом и меняется вместе с картинкой */
const nameFor = (path, data) => createHmac('sha256', key).update(path).update(data).digest('hex').slice(0, 24);

rmSync(DIST, { recursive: true, force: true });
mkdirSync(`${DIST}/f`, { recursive: true });

const bundle = { texts: {}, images: {} };
bundle.texts['index.html'] = read('index.html');
for (const path of listFiles('src')) if (/\.(js|css)$/.test(path)) bundle.texts[path] = read(path);
for (const path of listFiles('img')) {
  const data = readFileSync(`${ROOT}/${path}`);
  const name = nameFor(path, data);
  bundle.images[path] = name;
  writeFileSync(`${DIST}/f/${name}`, encrypt(data));
}
writeFileSync(`${DIST}/site.bin`, encrypt(gzipSync(JSON.stringify(bundle), { level: 9 })));

const page = read('tools/pages/login.html').replace('{{SALT}}', SALT).replace('{{ROUNDS}}', ROUNDS);
writeFileSync(`${DIST}/index.html`, page);
writeFileSync(`${DIST}/404.html`, page);
writeFileSync(`${DIST}/sw.js`, read('tools/pages/sw.js'));
writeFileSync(`${DIST}/key-store.js`, read('tools/pages/key-store.js'));
writeFileSync(`${DIST}/.nojekyll`, '');
console.log(`Готово: dist/, файлов кода ${Object.keys(bundle.texts).length}, картинок ${Object.keys(bundle.images).length}`);
