/**
 * Переносит места слоев и точки хвата в код сайта: node tools/art/layout.mjs
 * Берет layers.json (armor.py) и grips.json (render.mjs), пишет src/planner/data/hero-layers.js.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const at = p => new URL(p, import.meta.url);
const layers = JSON.parse(readFileSync(at('layers.json'), 'utf8'));
const grips = JSON.parse(readFileSync(at('grips.json'), 'utf8'));
const row = (k, v) => `  ${/^\w+$/.test(k) ? k : `'${k}'`}: ${JSON.stringify(v).replaceAll(',', ', ')},`;
const slots = [...new Set(Object.keys(layers).filter(k => /-\d+$/.test(k)).map(k => k.replace(/-\d+$/, '')))];
const bare = Object.keys(layers).filter(k => !/-\d+$/.test(k));

writeFileSync(
  at('../../src/planner/data/hero-layers.js'),
  `/**
 * Места слоев героя и точки хвата оружия. Файл пишет tools/art/layout.mjs, руками не править.
 */

/* Тело без вещей: [слева, сверху, ширина] в процентах холста 768x1152 */
export const BARE_LAYERS = {
${bare.map(k => row(k, layers[k])).join('\n')}
};

/* То же для брони: номер в списке - качество */
export const ARMOR_LAYERS = {
${slots.map(s => row(s, Array.from({ length: 11 }, (_, q) => layers[`${s}-${q}`]))).join('\n')}
};

/* Оружие: [x хвата, y хвата, масштаб] в долях рисунка, номер в списке - качество */
export const WEAPON_GRIPS = {
${Object.keys(grips).map(k => row(k, grips[k])).join('\n')}
};
`,
);
