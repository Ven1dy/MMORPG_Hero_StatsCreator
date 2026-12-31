/**
 * Портреты героев: 3D-модель каждого облика в полный рост из сцены сайта.
 */
import { CLASSES } from '../../../src/character/data/classes.js';
import { QUALITY } from '../../../src/character/data/quality.js';
import { SETS } from '../../../src/character/data/sets.js';
import { SET_SLOTS } from '../../../src/character/data/slots.js';
import { WEAPONS } from '../../../src/character/data/weapons.js';
import { ARMOR_SLOTS } from '../../../src/character/ui/hero-look.js';
import { createStage } from '../../../src/stage3d/create.js';

/* Качество вещей по номеру облика: простой, хороший, три сета */
const QUALITIES = [1, 4, 7, 7, 7];

let scene;
function studio() {
  if (scene) return scene;
  const box = document.createElement('div'),
    canvas = document.createElement('canvas');
  box.style.cssText = 'position:relative;width:400px;height:600px';
  box.append(canvas);
  document.body.append(box);
  scene = createStage(canvas, box);
  scene.pause(true);
  return scene;
}

/* Набор облика: cls - класс, i - номер в CLASSES[cls].looks */
function lookOf(cls, i) {
  const q = QUALITIES[i],
    set = SETS[cls][i - 2],
    color = set?.[3] ?? CLASSES[cls].c,
    arm = set ? WEAPONS[cls][i - 2] : null;
  return {
    cls,
    armor: Object.fromEntries(ARMOR_SLOTS.map(s => [s, { q, accent: set && SET_SLOTS.includes(s) ? color : null }])),
    weapon: { i: arm ? i - 2 : 0, c: arm?.[1] ?? QUALITY[q][1], q },
    shield: cls === 'w' ? { c: set ? color : QUALITY[q][1], q } : null,
    color,
    q,
  };
}

/* Снимок в полный рост. Кнопки и полоски здоровья берут из него голову */
export async function portrait(cls, i) {
  const { body } = await studio().snap(lookOf(cls, i), 0.22, { w: 720, h: 1080, tall: 4.55, y: 2.05 });
  return body.toDataURL('image/webp', 0.88);
}

/* Уменьшенная копия готового портрета name для кнопок выбора класса: там она шириной до 115 пикселей */
export async function face(name) {
  const im = new Image();
  im.src = `/img/hero/${name}.webp?${Date.now()}`;
  await im.decode();
  const c = document.createElement('canvas');
  c.width = 230;
  c.height = Math.round((230 * im.naturalHeight) / im.naturalWidth);
  const pen = c.getContext('2d');
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(im, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', 0.86);
}
