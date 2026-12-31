/**
 * Рисунки вещей и портреты из 3D-моделей: node tools/art/render.mjs [виды через запятую] [качества через запятую]
 * Виды: имена рисунков, cards - карточки оружия и крыльев, portraits - герои, faces - их уменьшенные копии для кнопок класса, workshops - мастерские, bosses - мировые боссы. Без аргументов снимается все.
 * Нужны Chrome и запущенный npm start. Адрес сервера можно сменить: SITE=http://localhost:5190
 * Лист проб вместо файлов: SHEET=путь.png, одна вещь со всех сторон: YAW=0,90,180,270, размер клетки: CELL=300
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOSSES } from '../../src/planner/data/bosses.js';
import { open } from './chrome.mjs';

const ROOT = fileURLToPath(new URL('../../img', import.meta.url));
const SITE = process.env.SITE ?? 'http://localhost:5173';
const { SHEET, CELL = 130, YAW } = process.env;

const page = await open(`${SITE}/tools/art/forge/forge.html`);
const save = async (name, code) => {
  const file = name.includes(':') ? name : join(ROOT, name + '.webp');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from((await page.run(code)).split(',')[1], 'base64'));
};
try {
  await page.ready('window.forgeReady');
  const kinds = process.argv[2]?.split(',') ?? [...(await page.run('KINDS')), 'cards', 'portraits', 'faces', 'workshops', 'bosses'];
  const qs = process.argv[3]?.split(',').map(Number) ?? [...Array(11).keys()];
  if (SHEET) await save(SHEET, `sheet(${JSON.stringify(kinds)},${JSON.stringify(qs)},${CELL},${YAW ? `[${YAW}]` : null})`);
  else
    for (const kind of kinds) {
      if (kind === 'cards') {
        for (const k of ['w', 'a', 'm', 'wings'])
          for (let i = 0; i < 5; i++) await save(`hero/${k === 'wings' ? 'wings-' : 'weapon-' + k}${i}`, `card('${k}',${i})`);
      } else if (kind === 'portraits') {
        for (const c of 'wam')
          for (let i = 0; i < 5; i++) await save(`hero/${c}${i + 1}`, `portrait('${c}',${i})`);
      } else if (kind === 'faces') {
        for (const c of 'wam') await save(`hero/${c}3-face`, `face('${c}3')`);
      } else if (kind === 'workshops') {
        for (let k = 0; k < 3; k++)
          for (let i = 0; i < 5; i++) await save(`workshop/${k}-${i}`, `workshop(${k},${i})`);
      } else if (kind === 'bosses') {
        for (const { id } of BOSSES) await save(`bosses/${id}`, `boss('${id}')`);
      } else for (const q of qs) await save(`gear/icon/${kind}-${q}`, `forge('${kind}',${q})`);
    }
} finally {
  await page.close();
}
