/**
 * Иконки оружия и щитов, драконьи крылья: node tools/art/render.mjs [виды через запятую] [качества через запятую]
 * Нужны Chrome и запущенный npm start. Адрес сервера можно сменить: SITE=http://localhost:5190
 * Лист проб вместо файлов: SHEET=путь.png
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { open } from './chrome.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const OUT = join(ROOT, 'img/gear/icon');
const SITE = process.env.SITE ?? 'http://localhost:5173';
/* Держат в руке: рисунок крупнее, место хвата записывается */
const HELD = 'sword,dagger,saber,rapier,axe,greataxe,hammer,mace,scythe,spear,glaive,javelin,bow,crossbow,staff,wand,sling,discs,pistol,musket,bombard'.split(',');
const FLAT = 'tower,buckler,ward,reflector'.split(',');

const kinds = process.argv[2] ? process.argv[2].split(',') : [...HELD, ...FLAT];
const qs = process.argv[3] ? process.argv[3].split(',').map(Number) : [...Array(11).keys()];
const page = await open(`${SITE}/tools/art/forge/forge.html`);
try {
  await page.ready('window.forgeReady');
  const bytes = url => Buffer.from(url.split(',')[1], 'base64');
  if (process.env.SHEET) writeFileSync(process.env.SHEET, bytes(await page.run(`sheet(${JSON.stringify(kinds)},${JSON.stringify(qs)},${process.env.CELL ?? 130})`)));
  else {
    mkdirSync(OUT, { recursive: true });
    const list = join(ROOT, 'tools/art/grips.json');
    const grips = {};
    for (const kind of kinds)
      for (const q of qs) {
        const size = HELD.includes(kind) ? '320' : kind === 'wings' ? '760,620' : '192';
        const r = await page.run(`forge('${kind}',${q},${size})`);
        writeFileSync(kind === 'wings' ? join(ROOT, `img/gear/body/wings-${q}.webp`) : join(OUT, `${kind}-${q}.webp`), bytes(r.url));
        if (HELD.includes(kind)) (grips[kind] ??= {})[q] = [...r.grip, r.unit].map(v => +v.toFixed(3));
      }
    // файл общий для параллельных запусков: читаем перед самой записью и меняем только свое
    const all = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {};
    for (const kind in grips) all[kind] = Object.assign(all[kind] ?? [], grips[kind]);
    writeFileSync(list, JSON.stringify(all));
  }
} finally {
  await page.close();
}
