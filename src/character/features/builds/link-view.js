/**
 * Полоса «Сборка по ссылке» над первым экраном: что прислали, главные числа, кнопки и сравнение со своим героем.
 */
import { compareTable, escapeHtml } from './compare-view.js';
import { onBuildLink } from './link-catch.js';
import { isLinkOpen, link, openLink, restoreLink } from './link-state.js';
import { builds, defaultName, plain } from './store.js';
import { numbersLine, whoLine } from './summary.js';
import { calcBuild, currentBuild } from '../../rules/compare.js';
import { $ } from '../../../core/dom.js';

export const linkTemplate = `<div class="bll" id="bllbar" role="region" aria-label="Сборка по ссылке" tabindex="-1" hidden>
    <div id="bllinfo"></div>
    <p class="bllmsg" id="bllmsg" role="status"></p>
    <div class="bllact" id="bllact"></div>
    <div class="bldwrap bllcmp" id="bllcmp" tabindex="0" role="region" aria-label="Сравнение сборки по ссылке с моим героем" hidden></div>
  </div>`;

const button = (cmd, text, more = '', x = '') =>
  `<button class="btn${more}" type="button" data-c="bll:${cmd}" ${x}>${text}</button>`;

/* Герой игрока: до ссылки, если он запомнен, иначе нынешний */
function mine() {
  const h = link.before,
    b = h ? { ...h, by: h.by[h.cls] } : currentBuild();
  return { b, name: h ? 'Мой прежний герой' : 'Мой герой', R: calcBuild(b) };
}

function buttons() {
  const back = link.before ? button('back', 'Вернуть прежнего героя', link.worn ? ' main' : '') : '';
  if (!link.build) return back + button('close', 'Закрыть');
  const saved = builds.some(x => plain(x) === plain(link.build));
  return [
    link.worn ? '' : button('wear', 'Надеть', ' main'),
    back,
    saved ? '<span class="bllhas">Есть в моих сборках</span>' : button('save', 'Сохранить в мои сборки'),
    button('compare', 'Сравнить с моим', '', `aria-expanded="${link.cmp}" aria-controls="bllcmp"`),
    button('close', link.worn ? 'Оставить и закрыть' : 'Закрыть'),
  ].join('');
}

/* Имя пришло от другого человека: в разметку только через escapeHtml */
const info = (name, R) =>
  link.build
    ? `<h2>Сборка по ссылке: <b>${escapeHtml(name)}</b></h2>
    <p>${whoLine(link.build)}</p>
    ${numbersLine(R)}
    ${link.dropped ? '<p class="bllwarn">Часть вещей или характеристик из ссылки в игре не найдена, вместо них стоят обычные.</p>' : ''}`
    : `<h2>Ссылка не открылась</h2><p>${link.error}</p>`;

export function renderLinkBar() {
  const open = isLinkOpen(),
    { build, cmp } = link;
  $('bllbar').hidden = !open;
  if ($('bllmsg').textContent !== link.msg) $('bllmsg').textContent = link.msg;
  if (!open) return;
  const name = build ? link.name || defaultName(build) : '',
    R = build && calcBuild(build);
  $('bllinfo').innerHTML = info(name, R);
  $('bllact').innerHTML = buttons();
  $('bllcmp').hidden = !(build && cmp);
  $('bllcmp').innerHTML = build && cmp ? compareTable(mine(), { b: build, name, R }) : '';
}

/* Вызывается до первой отрисовки: ссылка из адреса, открытого вместе со страницей, приходит сразу */
export function bindLinkBar() {
  restoreLink();
  onBuildLink(code => {
    openLink(code);
    renderLinkBar();
    /* вкладка героя показывается позже, до этого фокус поставить нельзя */
    setTimeout(() => $('bllbar').focus({ preventScroll: true }));
  });
}
