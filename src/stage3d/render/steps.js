/**
 * Рисование в сглаженный холст в несколько проходов.
 */

/* После каждого render() three сводит сглаженный холст в обычную картинку вместе с глубиной. На встроенной видеокарте
   это 2-3 мс за раз, а нужна только картинка после последнего прохода. Поэтому холст сводится один раз и без глубины.
   Карту теней внутри проходов обновлять нельзя: three вернулся бы не в тот холст, для нее есть drawShadowMap() */
export function drawSteps(renderer, target, steps) {
  const { samples } = target;
  renderer.setRenderTarget(target);
  if (samples) flatResolve(renderer, target);
  renderer.clear();
  try {
    steps.forEach((draw, i) => {
      target.samples = i < steps.length - 1 ? 0 : samples;
      draw();
    });
  } finally {
    target.samples = samples;
  }
}

/* Не сводить глубину холста. Годится, если после последнего render() в кадре глубина не нужна. Вызывать в каждом кадре:
   после смены размера холста three забывает отметку */
export const flatResolve = (renderer, target) => (renderer.properties.get(target).__ignoreDepthValues = true);
