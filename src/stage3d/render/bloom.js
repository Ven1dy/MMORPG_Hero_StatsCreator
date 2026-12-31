/**
 * Свечение и сборка кадра.
 */

/* Материал m на весь текущий холст */
export const drawQuad = (stage, m) => {
  stage.quad.mesh.material = m;
  stage.renderer.render(stage.quad.scene, stage.quad.camera);
};

/* Проход: материал m рисуется в to, null - на экран */
export const drawPass = (stage, m, to) => {
  stage.renderer.setRenderTarget(to);
  drawQuad(stage, m);
};

/* Один шаг размытия: из from в to, x и y - сдвиг */
export const blurPass = (stage, from, to, x, y) => {
  const u = stage.post.blur.uniforms;
  u.a.value = from.texture;
  u.p.value.set(x, y);
  drawPass(stage, stage.post.blur, to);
};

/* Свечение: яркое вырезается, трижды уменьшается и размывается, потом складывается с кадром */
export function applyBloom(stage) {
  const A = stage.post.target,
    B = stage.post.blurs,
    ex = stage.post.extract;
  ex.uniforms.a.value = A.texture;
  ex.uniforms.p.value.set(1 / A.width, 1 / A.height);
  drawPass(stage, ex, B[0][0]);
  for (let i = 0; i < 3; i++) {
    const [p, q] = B[i];
    if (i) blurPass(stage, B[i - 1][0], p, 0.6 / p.width, 0.6 / p.height);
    for (let n = 0; n < 2; n++) {
      const s = 1 + n * 0.9;
      blurPass(stage, p, q, s / p.width, 0);
      blurPass(stage, q, p, 0, s / p.height);
    }
  }
  stage.post.final.uniforms.k.value = stage.glowStrength * 0.62;
  drawPass(stage, stage.post.final, null);
}
