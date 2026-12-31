/**
 * Размер холста и место героя.
 */
import { renderOnce } from './loop.js';

/* Ступени четкости: [доля точек экрана по стороне, сглаживание краев]. Ступень выбирает pace.js */
export const DETAIL = [
  [1, 4],
  [1, 2],
  [0.85, 2],
  [0.7, 2],
];

/* Высота кадра в единицах сцены: рога шлема и навершие посоха остаются в кадре */
const FRAMED = 4.4;

/* Размер холста. Герой стоит там, где на странице блок box */
export function resize(stage) {
  const a = stage.host.getBoundingClientRect(),
    c = stage.canvas.getBoundingClientRect(),
    b = stage.box.getBoundingClientRect();
  stage.width = c.width || a.width;
  stage.height = c.height || a.height;
  if (stage.width < 2 || stage.height < 2 || b.height < 2) return;
  const [detail, samples] = DETAIL[stage.detail],
    d = Math.min(devicePixelRatio || 1, a.width < 700 ? 1.25 : 1.75) * detail;
  stage.renderer.setPixelRatio(d);
  stage.renderer.setSize(stage.width, stage.height, false);
  const w = Math.round(stage.width * d),
    h = Math.round(stage.height * d);
  for (const t of [stage.post.target, stage.post.back]) {
    if (t.samples !== samples) t.dispose();
    t.samples = samples;
    t.setSize(w, h);
  }
  stage.post.mirror.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
  stage.post.copy.uniforms.p.value.set(2 / w, 2 / h);
  stage.post.blurs.forEach((p, i) =>
    p.forEach(r => r.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2)))),
  );
  const bx = b.left - c.left + b.width / 2,
    by = b.top - c.top + b.height / 2,
    bh = Math.min(b.height, b.width * 1.16);
  stage.distance = (FRAMED * stage.height) / bh / (2 * Math.tan((14 * Math.PI) / 180));
  stage.camera.aspect = stage.width / stage.height;
  stage.camera.setViewOffset(
    stage.width,
    stage.height,
    stage.width / 2 - bx,
    stage.height / 2 - by,
    stage.width,
    stage.height,
  );
  stage.scene.fog.near = stage.distance + 1.5;
  stage.scene.fog.far = stage.distance + 30;
  /* Чем дальше ближняя граница, тем точнее глубина: у пола не мерцают близкие плоскости */
  stage.camera.near = Math.max(0.5, stage.distance * 0.5);
  stage.camera.far = stage.distance + 60;
  stage.camera.updateProjectionMatrix();
  stage.uniforms.px.value = h / (2 * Math.tan((14 * Math.PI) / 180));
  stage.post.final.uniforms.mid.value = bx / stage.width;
  /* Холст бывает уже страницы: затемнение по бокам считается от ширины страницы */
  stage.post.final.uniforms.wide.value = a.width > 900 ? 1 : 0;
  stage.post.final.uniforms.span.value = stage.width / a.width;
  stage.fresh = true;
  renderOnce(stage);
}
