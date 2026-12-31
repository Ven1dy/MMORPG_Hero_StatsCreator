/**
 * Сборка, открытая по ссылке, и герой, который был до нее. Живет до закрытия вкладки браузера:
 * после обновления страницы полоса остается на месте и прежнего героя все еще можно вернуть.
 */
import { cleanBuild, cleanName } from './clean.js';
import { decodeBuild } from './link-code.js';
import { heroSnapshot, restoreHero, wearBuild } from './wear.js';

export const LINK_KEY = 'mmo-build-link';

/* name и build - из ссылки; dropped - часть вещей не нашлась; worn - надета отсюда; before - герой до ссылок;
   error - ссылка не прочиталась; cmp - открыто сравнение; msg - последнее сообщение */
const empty = () => ({ name: '', build: null, dropped: false, worn: false, before: null, error: '', cmp: false, msg: '' });

export const link = empty();

export const isLinkOpen = () => !!(link.build || link.error || link.before);

const save = () => {
  try {
    const { name, build, dropped, worn, before } = link;
    if (build || before) sessionStorage.setItem(LINK_KEY, JSON.stringify({ name, build, dropped, worn, before }));
    else sessionStorage.removeItem(LINK_KEY);
  } catch (e) {
    /* память браузера закрыта: полоса пропадет после обновления страницы */
  }
};

/* Полоса до обновления страницы. Запись проверяется так же, как сама ссылка */
export function restoreLink() {
  try {
    const s = JSON.parse(sessionStorage.getItem(LINK_KEY));
    if (!s) return;
    const h = s.before,
      before = h?.by?.w && h.by.a && h.by.m && cleanBuild({ ...h, by: h.by[h.cls] }) ? h : null,
      build = cleanBuild(s.build);
    Object.assign(link, empty(), { name: cleanName(s.name), build, before });
    Object.assign(link, { dropped: !!build && s.dropped === true, worn: !!build && !!before && s.worn === true });
  } catch (e) {
    /* записи нет или она испорчена */
  }
}

/* Новая ссылка. Герой до первой ссылки не забывается: его можно вернуть и после второй */
export function openLink(code) {
  const { before } = link,
    { error = '', name = '', build = null, dropped = false } = decodeBuild(code);
  Object.assign(link, empty(), { before, error, name, build, dropped });
  save();
}

export function wearLink() {
  if (!link.build || link.worn) return;
  link.before ??= heroSnapshot();
  link.worn = true;
  wearBuild(link.build);
  save();
}

export function returnHero() {
  if (!link.before) return;
  restoreHero(link.before);
  Object.assign(link, { before: null, worn: false });
  save();
}

export function closeLink() {
  Object.assign(link, empty());
  save();
}
