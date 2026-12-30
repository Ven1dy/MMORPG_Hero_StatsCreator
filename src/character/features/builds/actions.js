/**
 * Действия раздела «Мои сборки». Кнопка записана как data-c="bld:команда:id сборки".
 */
import { cleanBuild, cleanName } from './clean.js';
import { buildToText, textToBuilds } from './share.js';
import {
  MAX_BUILDS,
  addBuild,
  buildById,
  freeName,
  removeBuild,
  replaceBuild,
  saveBuilds,
  ui,
  undoLast,
} from './store.js';
import { copyText } from './copy.js';
import { currentBuild } from '../../rules/compare.js';
import { hero } from '../../state.js';
import { $ } from '../../../core/dom.js';

const FULL = `Сохранено уже ${MAX_BUILDS} сборок, больше не помещается. Удали ненужную.`;

/* После нажатия экран перерисовывается, поэтому фокус ставится чуть позже */
const focusLater = (find, select) =>
  setTimeout(() => {
    find()?.focus({ preventScroll: true });
    if (select) find()?.select();
  });

/* Сохранить список и сказать, что получилось */
const done = text => {
  ui.msg = saveBuilds() ? text : `${text} Но браузер не дал записать список: после закрытия страницы он пропадет.`;
};

const commands = {
  save() {
    const b = addBuild($('bldname').value, cleanBuild(currentBuild()));
    if (!b) return void (ui.msg = FULL);
    $('bldname').value = '';
    done(`Сохранено: ${b.name}.`);
  },
  wear(b) {
    const { cls, race, lv, q, qs, by } = structuredClone(b);
    Object.assign(hero, { cls, race, lv, q, qs });
    hero.by[cls] = by;
    if (hero.sel === 'off' && cls !== 'w') hero.sel = 'weapon';
    ui.msg = `Надето: ${b.name}.`;
  },
  update(b) {
    replaceBuild(b.id, cleanBuild(currentBuild()));
    done(`Сборка «${b.name}» заменена тем, что надето сейчас.`);
    focusLater(() => $('bldundo'));
  },
  copy(b) {
    const { id, name, ...build } = b,
      made = addBuild(name, build, id);
    if (!made) return void (ui.msg = FULL);
    done(`Готова копия: ${made.name}.`);
  },
  rename(b) {
    ui.rename = { id: b.id, text: b.name };
    focusLater(() => $('bldren'), 1);
  },
  named(b) {
    const name = cleanName(ui.rename?.text);
    if (!name) {
      ui.msg = 'Имя не может быть пустым.';
      return focusLater(() => $('bldren'));
    }
    b.name = freeName(name, b.id);
    commands.keep(b);
    done(`Новое имя: ${b.name}.`);
  },
  keep(b) {
    ui.rename = null;
    focusLater(() => document.querySelector(`[data-c="bld:rename:${b.id}"]`));
  },
  remove(b) {
    removeBuild(b.id);
    done(`Удалено: ${b.name}.`);
    focusLater(() => $('bldundo'));
  },
  undo() {
    if (!ui.undo) return;
    const b = undoLast();
    done(`Возвращено: ${b.name}.`);
    focusLater(() => document.querySelector(`[data-c="bld:wear:${b.id}"]`));
  },
  share(b) {
    ui.box = 'copy';
    copyText(buildToText(b));
  },
  paste() {
    ui.box = 'paste';
    ui.msg = 'Вставь сюда текст сборки целиком, вместе со строкой #MMOBUILD.';
    $('bldta').value = '';
    focusLater(() => $('bldta'));
  },
  apply() {
    const found = textToBuilds($('bldta').value),
      made = found.map(x => addBuild(x.name, x.build)).filter(Boolean);
    if (!found.length) {
      ui.msg = 'Сборка в тексте не нашлась. Нужна вся строка, которая начинается с #MMOBUILD.';
      return focusLater(() => $('bldta'));
    }
    if (!made.length) return void (ui.msg = FULL);
    ui.box = '';
    done(`Добавлено: ${made.map(x => x.name).join(', ')}.${made.length < found.length ? ' ' + FULL : ''}`);
    focusLater(() => document.querySelector(`[data-c="bld:wear:${made[0].id}"]`));
  },
  close() {
    ui.box = '';
    ui.msg = '';
    focusLater(() => $('bldname'));
  },
};

/* Команды, которым нужна сборка: с устаревшим id они ничего не делают */
const WITH_BUILD = ['wear', 'update', 'copy', 'rename', 'named', 'keep', 'remove', 'share'];

export const buildsActions = {
  bld(name, id) {
    if (!Object.hasOwn(commands, name)) return;
    const b = buildById(id);
    if (WITH_BUILD.includes(name)) {
      if (b) commands[name](b);
    } else commands[name]();
  },
};
