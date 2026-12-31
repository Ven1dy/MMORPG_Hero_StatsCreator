/**
 * Съемка сцены на обычный холст.
 */
import { T } from '../kit/three.js';
import { drawPass } from '../render/bloom.js';
import { screenMaterial } from '../render/post.js';
import { TONE_SHADER } from '../render/shaders.js';

/* Холст для съемки: a - кадр, o - готовая картинка, tone - перевод в обычные цвета */
export function makeFilm(w, h, gain) {
  const a = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 }),
    o = new T.WebGLRenderTarget(w, h),
    tone = screenMaterial(TONE_SHADER, { a: { value: a.texture }, gain: { value: gain } });
  tone.blending = T.NoBlending;
  return {
    w,
    h,
    a,
    o,
    tone,
    dispose() {
      a.dispose();
      o.dispose();
      tone.dispose();
    },
  };
}

/* Снять сцену s камерой c на обычный холст */
export function photograph(stage, { w, h, a, o, tone }, s, c, color, alpha) {
  stage.renderer.setClearColor(color, alpha);
  stage.renderer.setRenderTarget(a);
  stage.renderer.clear();
  if (stage.shadow) stage.renderer.shadowMap.needsUpdate = true;
  stage.renderer.render(s, c);
  drawPass(stage, tone, o);
  const buf = new Uint8Array(w * h * 4);
  stage.renderer.readRenderTargetPixels(o, 0, 0, w, h, buf);
  stage.renderer.setRenderTarget(null);
  stage.renderer.setClearColor('#020608', 1);
  const cn = document.createElement('canvas');
  cn.width = w;
  cn.height = h;
  const x = cn.getContext('2d'),
    im = x.createImageData(w, h);
  for (let y = 0; y < h; y++) im.data.set(buf.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
  x.putImageData(im, 0, 0);
  return cn;
}

/* Задания идут по одному: сцена общая. При ошибке ответ - fallback */
export const enqueue = (stage, job, fallback) =>
  (stage.queue = stage.queue.then(job).catch(e => {
    console.warn(e);
    return fallback();
  }));
