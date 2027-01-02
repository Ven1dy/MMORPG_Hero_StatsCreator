/**
 * Точка входа: собирает бой, задания, интерфейс и сцену, затем ведет общий цикл кадров.
 */
import { spaced } from './core/dom.js';
import { keepFit } from './core/fit.js';
import { startLook } from './core/look.js';
import { readJson, writeJson } from './core/store.js';
import { REWARD } from './data/level.js';
import { createBattle } from './game/battle.js';
import { createLevel } from './game/level.js';
import { needOf } from './game/need.js';
import { setOpening } from './game/opening.js';
import { createQuests } from './game/quests.js';
import { createTravel } from './game/travel.js';
import { createArrange } from './ui/arrange.js';
import { createCastbar } from './ui/castbar.js';
import { createChat } from './ui/chat.js';
import { createDragger } from './ui/dragger.js';
import { createExpBar } from './ui/exp-bar.js';
import { createMenu } from './ui/menu.js';
import { createMinimap } from './ui/minimap.js';
import { createMover } from './ui/mover.js';
import { createPanels } from './ui/panels.js';
import { createPlates } from './ui/plates.js';
import { createTracker } from './ui/tracker.js';
import { createVitals } from './ui/vitals.js';
import { createWindows } from './ui/windows.js';

const MAX_STEP = 60;
const BEAT_UI = 50;
const PINS = 'mmo-hud-pins-v1';
const find = id => document.getElementById(id);

startLook();
const game = createBattle();
const level = createLevel();
const quests = createQuests({ pins: { ...readJson(PINS) } });
const travel = createTravel(key => quests.visit(key));

const castbar = createCastbar(game);
const chat = createChat(game);
const windows = createWindows(quests, travel);
const menu = createMenu({
  open: (id, name) => windows.open(id) || castbar.announce(name, 'Цей екран ще не намальовано'),
  arrange: () => (windows.close(), arrange.start()),
  reset: () => mover.reset(),
});
const minimap = createMinimap(game, quests, travel);
const panels = createPanels(game);
const plates = createPlates(game, find('plates'));
const vitals = createVitals(game);
const tracker = createTracker(quests, travel, { add: () => windows.open('quests'), grow: by => mover.grow('tracker', by) });
const [row1, row2, row3] = panels.rows;
/* Каждая часть двигается и растягивается отдельно, имена - в data/blocks.js */
const parts = {
  ...vitals.parts, ...minimap.parts, tracker: tracker.node, chat: chat.node, cast: castbar.node, news: castbar.news,
  row1, row2, row3, menu: menu.node, exp: createExpBar(level).node, window: windows.node,
};
find('hud').append(...Object.values(parts), panels.tooltip);

/* События боя двигают задания */
game.on('skill', ({ id }) => quests.notify(`cast:${id}`));
game.on('down', () => {
  level.gain(REWARD.kill);
  quests.notify('kill');
});
game.on('combo', ({ id }) => quests.notify(`combo:${id}`));
game.on('item', ({ id, item, on }) => on && quests.notify(`${item.toggle ? 'toggle' : 'item'}:${id}`));

level.on('level', x => {
  Object.assign(game.hero, { level: x.level, hp: game.hero.hpMax, mana: game.hero.manaMax });
  chat.say(`Новий рівень: ${x.level}.`);
  castbar.announce('Новий рівень', String(x.level));
});

const hint = () => panels.hint(new Set(quests.active().flatMap(q => (q.kind === 'main' ? needOf(quests.stepOf(q))?.id ?? [] : []))));
quests.on('got', ({ text }) => chat.say(text));
quests.on('step', ({ quest, step }) => {
  if (quest.kind === 'main') castbar.announce(quest.name, step.text);
  hint();
});
quests.on('done', ({ quest }) => {
  chat.say(`Завдання виконано: ${quest.name}. Досвід: ${spaced(REWARD[quest.kind])}.`);
  castbar.announce('Завдання виконано', quest.name);
  level.gain(REWARD[quest.kind]);
  hint();
});
hint();
quests.on('pin', ({ pins }) => writeJson(PINS, pins));

/* После щелчка мышью фокус снимается: Enter открывает чат, а клавиши не нажимают прошлую кнопку повторно */
addEventListener('click', e => {
  if (e.detail && e.target.closest('button') && !e.target.closest('[role="dialog"], .chat')) document.activeElement.blur();
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') arrange.stop() || menu.close() || windows.close() || game.cancel();
});

let stage = null;
let director = null;
let size = 1;
keepFit(find('hud'), [find('scene'), find('plates')], scale => {
  size = scale;
  stage?.resize(scale);
});

/* Сдвиги считаются от размера экрана, поэтому перемещение включается после подгонки */
const mover = createMover(find('hud'), parts, { map: minimap.resize });
const arrange = createArrange(find('hud'), mover, createDragger(find('hud'), mover));

/* Без WebGL или three.js остается неподвижный кадр, интерфейс работает */
async function startScene() {
  const canvas = find('canvas');
  try {
    const { createStage } = await import('./fx/stage.js');
    const { createDirector } = await import('./fx/director.js');
    stage = await createStage(window.THREE, canvas);
    stage.resize(size);
    director = createDirector(stage, game);
  } catch (error) {
    console.warn('Сцена недоступна, показан неподвижный кадр:', error.message);
    stage = director = null;
  }
}

let last = 0;
let sinceUi = BEAT_UI;
function frame(now) {
  const ms = Math.min(MAX_STEP, now - last);
  last = now;
  sinceUi += ms;
  game.tick(ms);
  travel.tick(ms);
  castbar.update();
  minimap.update();
  windows.update();
  /* Полосы и ячейки обновляются реже кадра сцены */
  if (sinceUi >= BEAT_UI) {
    sinceUi = 0;
    for (const part of [vitals, plates, panels, tracker]) part.update();
  }
  if (director) {
    director.frame(ms / 1000);
    document.body.classList.add('is-live');
  }
  requestAnimationFrame(frame);
}

await startScene();
setOpening(game);
requestAnimationFrame(now => {
  last = now;
  frame(now);
});
