/**
 * Фон фигуры героя: пустой 3D-зал вкладки «Герой». SITE=http://localhost:5190 node tools/art/hall.mjs
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { open } from './chrome.mjs';

const SITE = process.env.SITE ?? 'http://localhost:5173';
const OUT = process.env.OUT ?? fileURLToPath(new URL('../../img/gear/hall.webp', import.meta.url));

const page = await open(`${SITE}/tools/art/forge/forge.html`);
try {
  await page.ready('window.forgeReady');
  const url = await page.run(`(async () => {
    const { createStage } = await import('/src/stage3d/create.js');
    const box = document.createElement('div'), canvas = document.createElement('canvas');
    box.style.cssText = 'position:relative;width:400px;height:560px';
    box.append(canvas);
    document.body.append(box);
    const stage = createStage(canvas, box);
    await new Promise(r => setTimeout(r, 1500));
    const shot = await stage.room(${process.env.SIZE ?? '900,1288'}, ${process.env.LOOK ?? '{ look: "m4", color: "#e8b45c", q: 6 }'});
    return shot.toDataURL('image/webp', 0.86);
  })()`);
  writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64'));
} finally {
  await page.close();
}
