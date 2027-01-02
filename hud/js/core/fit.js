/**
 * Подгонка под окно: интерфейс рисуется в единицах кадра 1920x1080 и целиком масштабируется, сцена закрывает окно без полей.
 */
const WIDE = 1920;
const TALL = 1080;

export const fitSize = (w, h) => {
  const scale = Math.min(w / WIDE, h / TALL);
  const width = w / scale;
  const height = h / scale;
  /* Сцена лежит вне интерфейса, поэтому ее масштаб и отступы сразу в пикселях окна */
  const cover = Math.max(w / WIDE, h / TALL);
  return { scale, width, height, cover, left: (w - WIDE * cover) / 2, top: (h - TALL * cover) / 2 };
};

export function keepFit(stage, scenes, changed) {
  const fit = () => {
    const f = fitSize(innerWidth, innerHeight);
    stage.style.width = `${f.width}px`;
    stage.style.height = `${f.height}px`;
    stage.style.transform = `scale(${f.scale})`;
    for (const scene of scenes) scene.style.transform = `translate(${f.left}px, ${f.top}px) scale(${f.cover})`;
    changed(f.cover);
  };
  addEventListener('resize', fit);
  fit();
}
