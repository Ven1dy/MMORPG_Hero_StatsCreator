/**
 * Кнопки полосы «Сборка по ссылке» и копирование ссылок. Кнопка записана как data-c="bll:команда:значение".
 */
import { cleanBuild, cleanName } from './clean.js';
import { copyText } from './copy.js';
import { buildLink } from './link-code.js';
import { closeLink, isLinkOpen, link, returnHero, wearLink } from './link-state.js';
import { FULL, addBuild, buildById, builds, defaultName, plain, saveBuilds, ui } from './store.js';
import { currentBuild } from '../../rules/compare.js';
import { $ } from '../../../core/dom.js';

/* Полоса перерисовывается после нажатия, нажатой кнопки в ней может уже не быть */
const focusBar = () => setTimeout(() => (isLinkOpen() ? $('bllbar') : $('bllhere')).focus({ preventScroll: true }));

/* Имя надетой сборки: из поля, иначе у такой же сохраненной */
const currentName = b =>
  cleanName($('bldname').value) || builds.find(x => plain(x) === plain(b))?.name || defaultName(b);

/* Имя по умолчанию в ссылку не пишется: получатель составит такое же сам */
function copyLink(name, b, quiet) {
  if (!quiet) ui.box = 'link';
  return copyText(buildLink(name === defaultName(b) ? '' : name, b), {
    kind: 'link',
    quiet,
    ok: `Ссылка на сборку «${name}» скопирована. Кто ее откроет, увидит сборку и сам решит, надевать ли ее.`,
  });
}

/* Кнопка под именем героя сама показывает, что ссылка скопирована: список сборок в это время далеко внизу */
async function copyFromTop(name, b) {
  if (!(await copyLink(name, b, true))) return;
  const text = $('bllhere').firstElementChild;
  $('bllnote').textContent = text.textContent = 'Ссылка скопирована';
  setTimeout(() => {
    text.textContent = 'Скопировать ссылку';
    $('bllnote').textContent = '';
  }, 3000);
}

const commands = {
  send(id) {
    const b = buildById(id);
    if (b) copyLink(b.name, b);
  },
  here(place) {
    const b = cleanBuild(currentBuild()),
      name = currentName(b);
    if (place === 'top') copyFromTop(name, b);
    else copyLink(name, b);
  },
  wear() {
    wearLink();
    link.msg = 'Сборка надета. Прежнего героя можно вернуть, пока открыта эта полоса.';
    focusBar();
  },
  back() {
    returnHero();
    link.msg = 'Прежний герой вернулся.';
    focusBar();
  },
  save() {
    const made = link.build && addBuild(link.name, link.build);
    if (!made) return void (link.msg = FULL);
    link.msg = saveBuilds()
      ? `Сохранено в «Мои сборки»: ${made.name}.`
      : 'Браузер не дал записать список: после закрытия страницы сборка пропадет.';
    focusBar();
  },
  compare() {
    link.cmp = !link.cmp;
  },
  close() {
    closeLink();
    focusBar();
  },
};

export const linkActions = {
  bll(name, value) {
    if (Object.hasOwn(commands, name)) commands[name](value);
  },
};
