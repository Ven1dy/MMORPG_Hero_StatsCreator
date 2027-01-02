/**
 * Расчеты мини-карты: наименьший масштаб и место метки, которая не помещается в вид.
 */
const WIDE = 750;
const TALL = 480;

/* Наименьший масштаб, при котором карта закрывает весь вид */
export const leastZoom = ({ width, height }) => Math.max(width / WIDE, height / TALL);

/* x, y - смещение от середины вида. Дальняя метка ставится на границу: по кругу или по прямоугольнику с отступом pad */
export function toRim(x, y, { width, height, pad, box }) {
  const kx = x / (width / 2 - pad);
  const ky = y / (height / 2 - pad);
  const far = box ? Math.max(Math.abs(kx), Math.abs(ky)) : Math.hypot(kx, ky);
  return far > 1 ? { x: x / far, y: y / far, out: true } : { x, y, out: false };
}
