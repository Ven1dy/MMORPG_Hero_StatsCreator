/**
 * Шкала характеристики: линия графика, точка героя и числа под делениями.
 */
import { CLASSES } from '../../data/classes.js';
import { MAX_LEVEL } from '../../data/game.js';
import { QUALITY } from '../../data/quality.js';
import { calcHero } from '../calc.js';
import { hero, slotQuality } from '../../state.js';
import { formatNumber } from './format.js';

const SAMPLES = 50;

/* Точек линии на шкале уровней: каждая - полный расчет героя */
const LEVEL_SAMPLES = 25;

/* Копия сборки: на целых вещах, без учета смертей. calcHero ломает вещи только у текущей сборки. cls - класс героя */
export const heroAt = (level, quality, cls = hero.cls) => calcHero(cls, hero.race, level, quality, { ...hero.by[cls] });

/* Герой своего класса на 50 уровне, все вещи Celestial */
export const bestHero = (level = MAX_LEVEL) => heroAt(level, () => QUALITY.length - 1);

/* Круглый шаг, при котором count делений закрывают max */
export function niceStep(max, count) {
  const raw = Math.max(1, max / count),
    ten = 10 ** Math.floor(Math.log10(raw));
  return Math.ceil([1, 2, 2.5, 3, 4, 5, 6, 8, 10].find(k => k * ten >= raw - 1e-9) * ten);
}

/**
 * axis - имя шкалы, деления через step, их count, from - начало линии. now - значение героя, y - высота линии,
 * nowText - подпись героя, floor - низ графика, unit - единица делений, rows - строки под шкалой: [имя, x => текст]
 */
export function makeScale({ axis, step, count, start = 0, from = start, samples = SAMPLES, now, nowText, nowY, y, floor = 0, unit = '', rows, note }) {
  const end = start + step * count,
    xs = Array.from({ length: samples }, (_, i) => from + ((end - from) * i) / (samples - 1)),
    ys = xs.map(y),
    hereX = Math.min(end, Math.max(start, now)),
    hereY = nowY ?? y(hereX),
    top = Math.max(...ys, hereY) - floor || 1,
    part = (x, v) => [(x - start) / (end - start), Math.min(1, Math.max(0, (v - floor) / top))],
    ticks = Array.from({ length: count }, (_, i) => start + step * (i + 1));
  return {
    axis,
    ticks: ticks.map(x => formatNumber(x) + unit),
    rows: rows.map(([name, say]) => [name, ticks.map(say)]),
    line: xs.map((x, i) => part(x, ys[i])),
    dot: part(hereX, hereY),
    now: nowText ?? formatNumber(now) + unit,
    note,
  };
}

/* Рост с уровнем при том же качестве вещей. rows: [имя, герой => текст], valueOf - герой => число, cls - чей рост показать */
export function levelScale(valueOf, nowY, rows, cls = hero.cls) {
  const known = new Map(),
    at = x => {
      const level = Math.max(1, Math.round(x));
      if (!known.has(level)) known.set(level, heroAt(level, slotQuality, cls));
      return known.get(level);
    };
  return makeScale({
    axis: 'Уровень',
    step: MAX_LEVEL / 5,
    count: 5,
    from: 1,
    samples: LEVEL_SAMPLES,
    now: hero.lv,
    nowText: `${hero.lv} уровень`,
    nowY,
    y: x => valueOf(at(x)),
    rows: rows.map(([name, say]) => [name, x => say(at(x))]),
    note: `${CLASSES[cls].n} на каждом уровне с вещами того же качества, что сейчас.`,
  });
}
