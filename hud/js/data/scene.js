/**
 * Места на кадре 1920x1080: манекены, навершие посоха, кисть героини, прямоугольники слоев и стартовые значения.
 */
/* x, feet - точка між ступнями, tall - зріст у пікселях, plate - верх підпису, far - відстань до героїні */
export const DUMMIES = [
  { name: 'Манекен', x: 445, feet: 578, tall: 156, plate: 388, hp: 71, far: '21,7 м' },
  { name: 'Манекен', x: 737, feet: 521, tall: 113, plate: 374, hp: 83, far: '27,3 м' },
  { name: 'Тренувальний манекен', x: 912, feet: 610, tall: 180, plate: 394, hp: 46, far: '18,4 м' },
  { name: 'Манекен', x: 1131, feet: 503, tall: 98, plate: 370, hp: 78, far: '29,6 м' },
  { name: 'Манекен', x: 1357, feet: 571, tall: 150, plate: 386, hp: 66, far: '22,5 м' },
];
export const START_TARGET = 2;

/* Слой: x, y, ширина, высота */
export const LAYERS = {
  'hero-cast': [830, 487, 482, 539],
  'hero-idle': [878, 546, 329, 469],
  'dummy-0': [421, 421, 94, 173],
  'dummy-1': [719, 408, 77, 120],
  'dummy-2': [878, 428, 70, 191],
  'dummy-3': [1111, 404, 84, 105],
  'dummy-4': [1320, 420, 123, 160],
  'magic': [318, 75, 1180, 719],
};

export const TIP_IDLE = { x: 894, y: 577 };
export const TIP_CAST = { x: 849, y: 522 };
export const HAND = { x: 1021, y: 506 };
export const HERO = { x: 962, y: 790, feet: 1000 };

/* Перспектива пола: точка схода и масштаб. Единица длины - радиус магического круга */
export const FLOOR = { vx: 884, vy: 374, depth: 2.841, drop: 668.4, wide: 1560, shift: 0.042 };
