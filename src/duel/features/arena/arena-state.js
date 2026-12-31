/**
 * Состояние показа боя.
 */

export const arena = {
  /* Размер арены на экране */
  width: 0,
  height: 0,
  /* Бойцы текущего боя, null - бой еще не начат */
  fighters: null,
  /* Посчитанный бой: журнал и кадры */
  fight: null,
  /* Сколько секунд боя уже показано */
  time: 0,
  playing: false,
  /* Секунд показано после конца боя, а до боя - в покое. Нужны живым героям */
  idle: 0,
  over: false,
  frameId: 0,
  lastFrameAt: 0,
  /* Вспышки и всплывающие числа */
  effects: [],
  numbers: [],
  shake: 0,
  /* Камера: середина в метрах боя и сколько пикселей в метре */
  cameraX: 10,
  pixelsPerMeter: 30,
  seed: (Math.random() * 1e9) | 0,
  /* Сколько записей журнала уже показано */
  shownEvents: 0,
};

/* Секунда показа: после конца боя она идет дальше */
export const shownTime = () => arena.time + (arena.over ? arena.idle : 0);
