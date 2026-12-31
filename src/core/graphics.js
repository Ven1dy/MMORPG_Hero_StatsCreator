/**
 * Качество графики: выбор игрока для всех 3D-сцен, запись в браузер и оповещение сцен.
 */
import { readJson, writeJson } from './storage.js';

const KEY = 'mmo-view-v1';

/* best и worst - ступени четкости из stage3d/render/size.js, между ними ступень выбирает render/pace.js.
   effects - ступень эффектов: 0 - самые дешевые, 1 - обычные, 2 - все, включая тени от огня */
export const GRAPHICS = {
  auto: { name: 'Авто', best: 0, worst: 3, effects: 1 },
  low: { name: 'Низкая', best: 3, worst: 3, effects: 0 },
  medium: { name: 'Средняя', best: 1, worst: 3, effects: 1 },
  high: { name: 'Высокая', best: 0, worst: 1, effects: 2 },
};

const valid = mode => (Object.hasOwn(GRAPHICS, mode ?? '') ? mode : 'auto');
const listeners = new Set();
let mode = valid(readJson(KEY)?.graphics),
  strong = false;

/* Действующие настройки: { mode, best, worst, effects }. На мощной видеокарте режим "Авто" включает все эффекты */
export const graphics = () => ({ mode, ...GRAPHICS[mode], ...(mode === 'auto' && strong && { effects: 2 }) });

/* f(настройки) вызывается после каждой смены. Возвращает функцию отписки */
export function onGraphics(f) {
  listeners.add(f);
  return () => listeners.delete(f);
}

const tell = () => listeners.forEach(f => f(graphics()));

export function setGraphics(next) {
  if (valid(next) === mode) return;
  mode = valid(next);
  writeJson(KEY, { ...readJson(KEY), graphics: mode });
  tell();
}

/* Отдельная видеокарта по названию из WebGL. Встроенные Intel, AMD Vega и мобильные сюда не входят */
export const isStrongCard = name => /NVIDIA|GeForce|RTX|Radeon (RX|PRO)|Arc\(TM\)|Apple M\d/i.test(name) && !/SwiftShader|Basic Render/i.test(name);

/* Сцена сообщает название видеокарты, когда создан ее холст */
export function reportCard(name) {
  if (strong || !isStrongCard(name)) return;
  strong = true;
  if (mode === 'auto') tell();
}
