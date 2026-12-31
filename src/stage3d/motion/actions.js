/**
 * Список движений боя: сколько длится каждое и в какой доле приходится удар или выстрел.
 */

/* time - естественная длительность в секундах, hit - доля, в которой клинок касается цели или снаряд улетает */
export const ACTIONS = {
  slash: { time: 0.7, hit: 0.42 },
  slash2: { time: 0.7, hit: 0.42 },
  heavy: { time: 1.2, hit: 0.56 },
  dash: { time: 0.7, hit: 0.62 },
  shot: { time: 0.8, hit: 0.55 },
  aim: { time: 1.4, hit: 0.72 },
  leap: { time: 0.7, hit: 0.5 },
  bolt: { time: 0.8, hit: 0.45 },
  nova: { time: 1, hit: 0.5 },
  blink: { time: 0.6, hit: 0.5 },
  meteor: { time: 1.8, hit: 0.7 },
  parry: { time: 0.5, hit: 0.35 },
  buff: { time: 0.9, hit: 0.5 },
};

export const HIT_AT = Object.fromEntries(Object.entries(ACTIONS).map(([k, x]) => [k, x.hit]));
