/**
 * Раздел «Мои сборки»: список сохраненных сборок с кнопками.
 */
import { NAME_LENGTH, cleanBuild } from './clean.js';
import { escapeHtml, renderBuildCompare } from './compare-view.js';
import { renderLinkBar } from './link-view.js';
import { builds, plain, ui } from './store.js';
import { numbersLine, whoLine } from './summary.js';
import { CLASSES } from '../../data/classes.js';
import { calcBuild, currentBuild } from '../../rules/compare.js';
import { $ } from '../../../core/dom.js';

const button = (cmd, id, text, name, x = '', group = 'bld') =>
  `<button type="button" data-c="${group}:${cmd}:${id}" aria-label="${text}: ${name}" ${x}>${text}</button>`;

const nameField = b => `<div class="bldren">
    <input id="bldren" type="text" maxlength="${NAME_LENGTH}" autocomplete="off" aria-label="Новое имя сборки" value="${escapeHtml(ui.rename.text)}">
    ${button('named', b.id, 'Готово', escapeHtml(b.name))}${button('keep', b.id, 'Не менять', escapeHtml(b.name))}
  </div>`;

function buildCard(b, now) {
  const R = calcBuild(b),
    X = CLASSES[b.cls],
    n = escapeHtml(b.name),
    on = plain(b) === now;
  return `<li class="bldcard${on ? ' bldon' : ''}" style="--c:${X.c}">
      ${ui.rename?.id === b.id ? nameField(b) : `<h3>${n}</h3>`}
      <p class="bldwho">${whoLine(b)}</p>
      ${numbersLine(R)}
      <div class="bldact">
        ${on ? '<span class="bldnow">Надета сейчас</span>' : button('wear', b.id, 'Надеть', n, 'class="bldwear"')}
        ${on ? '' : button('update', b.id, 'Заменить надетым', n)}
        ${button('rename', b.id, 'Переименовать', n)}
        ${button('copy', b.id, 'Копия', n)}
        ${button('send', b.id, 'Ссылка', n, '', 'bll')}
        ${button('share', b.id, 'Текстом', n)}
        ${button('remove', b.id, 'Удалить', n)}
      </div>
    </li>`;
}

export function renderBuilds() {
  const now = plain(cleanBuild(currentBuild()));
  $('bldmsg').textContent = ui.msg;
  $('bldundo').hidden = !ui.undo;
  $('bldundo').textContent = ui.undo ? `Вернуть как было: ${ui.undo.was.name}` : '';
  $('bldbox').hidden = !ui.box;
  $('bldtal').textContent = ui.box === 'link' ? 'Ссылка на сборку' : 'Текст сборки';
  $('bldapply').hidden = ui.box !== 'paste';
  $('bldlist').innerHTML = builds.length
    ? builds.map(b => buildCard(b, now)).join('')
    : '<li class="bldnone">Сборок пока нет. Одень героя на первом экране, впиши имя и сохрани. После этого здесь появится и сравнение.</li>';
  renderBuildCompare(builds);
  renderLinkBar();
}
