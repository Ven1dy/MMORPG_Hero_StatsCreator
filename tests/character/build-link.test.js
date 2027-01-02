/**
 * Ссылка на сборку: запись и чтение, испорченные и чужие строки, имя, адрес, надеть и вернуть героя.
 */
import { clearBrowser } from '../helpers/browser.js';
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { cleanBuild } from '../../src/character/features/builds/clean.js';
import { catchBuildLink, codeFromHash, onBuildLink } from '../../src/character/features/builds/link-catch.js';
import { MAX_CODE, MORE_STAT_CODES, SLOT_CODES, STAT_CODES, buildLink, decodeBuild, encodeBuild } from '../../src/character/features/builds/link-code.js';
import { closeLink, link, openLink, returnHero, wearLink } from '../../src/character/features/builds/link-state.js';
import { checksum } from '../../src/character/features/builds/link-text.js';
import { buildToText, textToBuilds } from '../../src/character/features/builds/share.js';
import { SECONDARY } from '../../src/character/data/secondary.js';
import { SLOTS } from '../../src/character/data/slots.js';
import { calcBuild, currentBuild } from '../../src/character/rules/compare.js';
import { specialsFor } from '../../src/character/rules/specials.js';
import { hero } from '../../src/character/state.js';

const now = () => cleanBuild(currentBuild());
const sign = body => `${body}.${checksum(body)}`;

/* Непростая сборка каждого класса: разные качества, свои характеристики, чужой тип брони */
const RICH = {
  w: { race: 1, lv: 7, q: 10, qs: { off: 3 }, p: { weapon: ['cr', null, 'dmf'], ring2: ['ls', 'dbl', 'ign', 'hpk'] }, ar: { head: 'cloth' } },
  a: { race: 0, lv: 50, q: 0, qs: { weapon: 10 }, p: { ear1: ['mpk', 'exe'] }, ar: { chest: 'plate', feet: 'cloth' } },
  m: { race: 1, lv: 33, q: 6, qs: {}, p: { chest: [null, 'hpf'] }, ar: { legs: 'leather' } },
};

function rich(cls) {
  const { p, ar, ...rest } = RICH[cls];
  resetHero({ cls, ...rest });
  Object.assign(hero.by[cls], { p, ar });
  return now();
}

beforeEach(() => {
  clearBrowser();
  resetHero();
  closeLink();
});

for (const cls of ['w', 'a', 'm'])
  test(`сборка ${cls} возвращается из ссылки без изменений`, () => {
    for (const build of [now(), rich(cls)]) {
      const code = encodeBuild('Танк "№1" & <b>Ёж</b> 🐉', build);
      assert.match(code, /^[\w.-]+$/);
      assert.deepEqual(decodeBuild(code), { name: 'Танк "№1" & <b>Ёж</b> 🐉', build, dropped: false });
    }
  });

/* Эти строки нельзя менять: такие ссылки уже отправлены. Новый формат получает новую версию */
const GOLD = {
  w: '1w107a00b000004000.qd3k0.a7c.p61-j_iqovs.n0KLQsNC90Lo.10iuj',
  m: '1m1336b00000023421.qb9j1.a4l.p8-k__.kh5fg',
};

/* В них записаны крылья, питомец, скакун и дух. Таких вещей больше нет, поэтому есть отметка о пропавшем */
test('готовые ссылки версии 1 читаются всегда', () => {
  assert.deepEqual(decodeBuild(GOLD.w), { name: 'Танк', build: rich('w'), dropped: true });
  assert.deepEqual(decodeBuild(GOLD.m), { name: '', build: rich('m'), dropped: true });
});

/* Слоты, которых больше нет: в таблице они остаются, иначе сдвинутся номера остальных */
const GONE = ['back', 'wings', 'mount', 'spirit', 'pet'];

test('в таблицах формата есть все слоты и характеристики игры, без повторов', () => {
  for (const [list, ids] of [[SLOT_CODES, [...SLOTS.map(x => x[0]), ...GONE]], [[...STAT_CODES, ...MORE_STAT_CODES], Object.keys(SECONDARY)]]) assert.deepEqual([...list].sort(), [...ids].sort());
  for (const list of [SLOT_CODES, STAT_CODES]) {
    assert.ok(list.length <= 62, 'место в списке записывается одним знаком');
  }
});

test('самая длинная запись помещается в предел', () => {
  const b = rich('w');
  for (const [i, s] of SLOT_CODES.entries()) {
    b.qs[s] = i % 10;
    b.by.p[s] = ['skd', 'ssk', 'dur', 'pen'];
    b.by.ar[s] = 'cloth';
    if (specialsFor(s).length) b.by.sx[s] = specialsFor(s)[+s.at(-1) || 0].id;
  }
  assert.equal(Object.keys(b.by.sx).length, 8);
  const code = encodeBuild('щ'.repeat(20) + '龍'.repeat(20), b);
  assert.ok(code.length < MAX_CODE, `длина ${code.length}`);
  assert.equal(decodeBuild(code).error, undefined);
});

test('обрезанная или измененная ссылка дает сообщение, а не другую сборку', () => {
  const code = encodeBuild('Танк', rich('w'));
  for (let i = 0; i < code.length; i++) {
    assert.ok(decodeBuild(code.slice(0, i)).error, `обрезана до ${i}`);
    assert.ok(decodeBuild(code.slice(0, i) + (code[i] === 'z' ? 'y' : 'z') + code.slice(i + 1)).error, `знак ${i}`);
  }
  for (const bad of ['', '.', '..', '1', null, undefined, {}, sign(''), sign('1'), sign('1w'), sign('{"cls":"w"}'), 'a'.repeat(1e6)])
    assert.ok(decodeBuild(bad).error);
});

test('другая версия формата: просьба обновить страницу', () => {
  for (const v of ['0', '2', 'z', '_']) assert.match(decodeBuild(sign(`${v}w0507.nnnnnnn00000`)).error, /другой версии/);
});

test('незнакомые номера отбрасываются, об этом есть отметка', () => {
  const r = decodeBuild(sign('1wz99Znxnnn9n9ZZZZ.qZ5'));
  assert.equal(r.dropped, true);
  assert.deepEqual(r.build, cleanBuild({ cls: 'w', lv: 1, by: {} }));
  assert.ok(decodeBuild(sign('1x0507nnnnnnn00000')).error, 'класса x нет');
  for (const list of ['.q', '.q6', '.q6Z', '.pzzzzz', '.p6', '.p6zz', '.a7x', '.n!', '.n____', '.', '.__proto__'])
    assert.equal(calcBuild(decodeBuild(sign(`1w0507nnnnnnn00000${list}`)).build).pow > 0, true, list);
});

test('имя: длина, скрытые знаки и разрезанный смайлик', () => {
  const name = n => decodeBuild(encodeBuild(n, now())).name;
  assert.equal(name('я'.repeat(500)), 'я'.repeat(40));
  assert.equal(name('a'.repeat(39) + '🐉'), 'a'.repeat(39));
  assert.equal(name('Танк\u202e\u0000\n 2'), 'Танк 2');
  assert.equal(name('  '), '');
});

test('код берется из адреса, приписанные знаки отрезаются', () => {
  const code = encodeBuild('Танк', now());
  assert.equal(buildLink('Танк', now(), 'https://a.b/c/?exit#duel'), `https://a.b/c/#build=${code}`);
  for (const tail of ['', '.', ')', '...', '&x=1', '%20текст']) assert.equal(codeFromHash(`#build=${code}${tail}`), code);
  assert.equal(codeFromHash(`#build%3D${code}`), code);
  assert.equal(codeFromHash('#build='), '');
  for (const other of ['', '#char', '#builds', '#duel']) assert.equal(codeFromHash(other), null);
});

test('адрес заменяется на #char до остальных разделов, код приходит один раз', () => {
  const seen = [];
  history.replaceState = (state, title, url) => (location.hash = url);
  location.hash = '#build=abc';
  catchBuildLink();
  assert.equal(location.hash, '#char');
  onBuildLink(code => seen.push(code));
  assert.deepEqual(seen, ['abc']);
});

test('ссылка не меняет героя, пока ее не надели, и прежний герой возвращается', () => {
  const code = encodeBuild('Маг', rich('m'));
  resetHero({ cls: 'w', lv: 12, dead: 3 });
  const was = structuredClone(hero);
  openLink(code);
  assert.deepEqual(hero, was);
  wearLink();
  assert.deepEqual(now(), link.build);
  openLink(encodeBuild('Лучник', rich('a')));
  wearLink();
  returnHero();
  assert.deepEqual(hero, was);
  openLink('испорчено');
  assert.ok(link.error);
  assert.deepEqual(hero, was);
});

test('обмен текстом работает как раньше', () => {
  const build = rich('w');
  assert.deepEqual(textToBuilds(`привет ${buildToText({ id: 'x', name: 'Танк', ...build })} пока`), [{ name: 'Танк', build }]);
});
