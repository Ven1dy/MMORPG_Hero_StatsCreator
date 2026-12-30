/**
 * Размер холста и место героя.
 */
import { renderOnce } from './loop.js';

/* Высота кадра в единицах сцены: модель стоит крупнее картинки, рога и навершие посоха остаются в кадре */
const framed = stage => (stage.look?.armor ? 4.4 : 4.95);

/* Размер холста. Герой стоит там, где на странице блок box */
export function resize(stage) {
  const a = stage.host.getBoundingClientRect(),
    c = stage.canvas.getBoundingClientRect(),
    b = stage.box.getBoundingClientRect();
  stage.width = c.width || a.width;
  stage.height = c.height || a.height;
  if (stage.width < 2 || stage.height < 2 || b.height < 2) return;
  const d = Math.min(devicePixelRatio || 1, stage.width < 700 ? 1.25 : 1.75);
  stage.renderer.setPixelRatio(d);
  stage.renderer.setSize(stage.width, stage.height, false);
  const w = Math.round(stage.width * d),
    h = Math.round(stage.height * d);
  stage.post.target.setSize(w, h);
  stage.post.blurs.forEach((p, i) =>
    p.forEach(r => r.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2)))),
  );
  const bx = b.left - c.left + b.width / 2,
    by = b.top - c.top + b.height / 2,
    bh = Math.min(b.height, b.width * 1.16);
  stage.distance = (framed(stage) * stage.height) / bh / (2 * Math.tan((14 * Math.PI) / 180));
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
  stage.camera.far = stage.distance + 60;
  stage.camera.updateProjectionMatrix();
  stage.uniforms.px.value = h / (2 * Math.tan((14 * Math.PI) / 180));
  stage.post.final.uniforms.mid.value = bx / stage.width;
  stage.post.final.uniforms.wide.value = stage.width > 900 ? 1 : 0;
  renderOnce(stage);
}
