/**
 * Полный набор: прирост, список замен по слотам и «было - стало».
 */
import { changeText, signed, slotTitle, tone } from './labels.js';
import { adviceCell, imageOf } from './images.js';
import { blindHtml, wordsHtml } from './rows.js';
import { changesOf } from '../../rules/best/choice.js';
import { GOALS } from '../../rules/best/model.js';
import { diffHeroes } from '../../rules/compare.js';
import { formatNumber, plural } from '../../../core/text.js';

const tile = (name, v, on) =>
  `<div class="bi-tile${on ? ' bi-main' : ''}"><span>${name}</span><b class="${tone(v)}">${signed(v)}</b></div>`;

const diffRow = r => `<li data-tip="stat:${r.id}" tabindex="0">
    <span>${r.name}</span><i>${formatNumber(r.from)} → ${formatNumber(r.to)}${r.unit}</i>
  </li>`;

/* Замены одного слота. Строки характеристик - двумя списками: порядок мест на оценку не влияет */
function slotRow(slot, list, value) {
  const lines = list.filter(x => x.type === 'p'),
    { model, A, B, choice } = value,
    open = (x, side) => model.active(slot, side).includes(x.place),
    names = (key, side) => lines.filter(x => open(x, side)).map(x => changeText(x, A, B)[key]),
    off = names(0, model.start),
    on = names(1, choice),
    shut = lines.length && !off.length && !on.length;
  return `<li class="bi-s">
      ${adviceCell(model, slot, imageOf(model, slot, choice), `set:${slot}`)}
      <div>
        <h4>${slotTitle(slot)}</h4>
        ${list
          .filter(x => x.type !== 'p')
          .map(x => changeText(x, A, B))
          .map(([a, b]) => `<p><s>${a}</s> → <b>${b}</b></p>`)
          .join('')}
        ${off.length ? `<p class="bi-off">Снять: ${off.join(', ')}</p>` : ''}
        ${on.length ? `<p class="bi-on">Поставить: ${on.join(', ')}</p>` : ''}
        ${shut ? '<p class="bi-off">Меняется закрытая строка: она занимала место в пределе одинаковых характеристик</p>' : ''}
      </div>
    </li>`;
}

export function setHtml(value) {
  const { model, A, B, gain, words, choice, better } = value;
  if (!better)
    return `<p class="bi-none">Лучшего набора для этой цели не нашлось: надетое уже лучшее из того, что доступно на твоем уровне и качестве.</p>${blindHtml(value)}`;
  const changes = changesOf(model.start, choice),
    slots = model.slots.filter(s => changes.some(x => x.slot === s)),
    rows = diffHeroes(A, B),
    n = slots.length;
  return `<div class="bi-tiles">
      ${Object.keys(GOALS)
        .map(k => tile(GOALS[k].n, gain[k], k === model.goal))
        .join('')}
      <button class="btn main" type="button" data-c="bestWearAll">Надеть все: ${n} ${plural(n, 'вещь', 'вещи', 'вещей')}</button>
    </div>
    ${words.plus.length || words.minus.length ? `<h3 class="bi-h">Особенности</h3><div class="bi-words">${wordsHtml(words)}</div>` : ''}
    <h3 class="bi-h">Что поменять</h3>
    <ul class="bi-slots">${slots
      .map(s =>
        slotRow(
          s,
          changes.filter(x => x.slot === s),
          value,
        ),
      )
      .join('')}</ul>
    <h3 class="bi-h">Было → стало</h3>
    <div class="bi-cols">
      <div><h4>Вырастет</h4><ul class="bi-diff bi-plus">${rows
        .filter(r => r.delta > 0)
        .map(diffRow)
        .join('')}</ul></div>
      <div><h4>Упадет</h4><ul class="bi-diff bi-minus">${rows
        .filter(r => r.delta < 0)
        .map(diffRow)
        .join('')}</ul></div>
    </div>
    ${blindHtml(value)}`;
}
