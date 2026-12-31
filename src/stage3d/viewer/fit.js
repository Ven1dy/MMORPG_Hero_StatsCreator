/**
 * Размер помоста под модель и расстояние до камеры, с которого модель видна целиком. Только числа, без сцены.
 */

/* Радиус помоста: шире опоры, но не шире раскинутых крыльев */
export const podiumRadius = ({ height, radius, foot: [x, z, a, b] }) =>
  Math.max((Math.hypot(x, z) + Math.hypot(a, b)) * 1.18, height * 0.3, radius * 0.62);

/* Кадр: size - { height, radius, podium }, pitch - наклон камеры, aspect - ширина к высоте, tan - половина угла обзора.
   Возвращает { distance, y - высота точки, куда смотрит камера } */
export function frameOf({ height, radius, podium }, pitch, aspect, tan) {
  const c = Math.cos(pitch),
    s = Math.abs(Math.sin(pitch)),
    up = (height / 2) * c + radius * 0.6 * s,
    down = (height / 2 + podium * 0.2) * c + podium * s,
    half = ((up + down) / 2) * 1.07,
    wide = Math.max(radius, podium * 1.1) * 1.05;
  return {
    distance: Math.max(half / tan, wide / (tan * aspect)) + Math.max(radius, podium) * 0.55,
    y: height / 2 + (up - down) / 2 / Math.max(0.4, c),
  };
}
