/**
 * Сборка короткой строкой для ссылки и обратно. Запись описана в README раздела.
 * Порядок в SLOT_CODES, STAT_CODES и SPECIAL_CODES - часть формата: новое добавляй в конец, старое не переставляй и не удаляй.
 */
import { checksum, fromBase64, toBase64 } from './link-text.js';
import { cleanBuild, cleanName, limitSame } from './clean.js';

export const LINK_VERSION = '1';

/* Самая длинная настоящая запись около 400 знаков, остальное не разбирается */
export const MAX_CODE = 600;

/* Место в списке записывается одним знаком */
const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

const words = s => s.split(' ');

const KIND_SLOTS = words('head shoulders chest bracers hands legs feet');
/* Четыре знака после оружия занимали виды крыльев, питомца, скакуна и духа. Вещей таких больше нет, место осталось */
const NO_PETS = '0000';
/* back, wings, mount, spirit и pet остались ради прежних ссылок: эти слоты убирает cleanBuild */
export const SLOT_CODES = words(
  'shoulders bracers hands belt legs feet weapon head chest cloak back wings mount off neck ear1 ear2 ring1 ring2 spirit pet',
);
export const STAT_CODES = words(
  'acc cr cd as cs pen mpen pve back cdr eva par blk res tgh ms mnt luck xp dmf hpf mpf el gd dbl exe ls mst hpk mpk ' +
    'cost ign thr heal rgn stn rfi ric rli rna rlt rdk pvp boss aoe dot rng blp cdres hp shp thrt hph mpr hout ctd bfd',
);
export const SPECIAL_CODES = words(
  'riposte blockHeal lastStand flask opening followUp mist freeStep veil startShield camp doubleLoot ' +
    'coldMath rot resonance echo keenEar critShield whisper firstBlood fury sureHit brink manaFlask',
);
/* Продолжение STAT_CODES: одного знака на все не хватило, здесь по два. Такие характеристики лежат в куске x */
export const MORE_STAT_CODES = words(
  'skd ssk foc sbc sbp rad gcd cst dbf wdx pdp mdp dmr pvd rme rra rma rpa thd fme fra fma pfm pfr pfs wdr sie ' +
    'hpo hsk hcr hcd pvh hrg hrc mrg mrc mpc mpp cfe csl ctr csn cim cip all alp swm uws brt gls lad fal det agr ' +
    'gol xpl cra crs voc hon hlo dur dmg pdf mdf cdf cdrf dmrf hcs',
);
const ARMOR_CODES = { p: 'plate', l: 'leather', c: 'cloth' };

const digit = n => DIGITS[n] ?? '-';
const number = x => DIGITS.indexOf(x);

/* Характеристики вещи: четыре знака, - нет выбора, _ места нет */
const statSign = (row, i) => (i < row.length ? digit(STAT_CODES.indexOf(row[i])) : '_');

const SIZE = DIGITS.length;

const isMore = id => MORE_STAT_CODES.includes(id);

/* Кусок x: два знака на место, -- обычная характеристика из куска p */
const moreSign = id => {
  const n = MORE_STAT_CODES.indexOf(id);
  return n < 0 ? '--' : digit(Math.floor(n / SIZE)) + digit(n % SIZE);
};
const moreRow = text => [0, 2, 4, 6].map(i => MORE_STAT_CODES[number(text[i]) * SIZE + number(text[i + 1])] ?? null);

/* Записать сборку после cleanBuild. Имя может быть пустым */
export function encodeBuild(name, b) {
  const { k, wp, p = {}, ar = {}, sx = {} } = b.by,
    more = Object.fromEntries(Object.entries(p).filter(x => x[1].some(isMore))),
    list = (o, f) =>
      Object.keys(o)
        .filter(s => SLOT_CODES.includes(s))
        .map(s => digit(SLOT_CODES.indexOf(s)) + f(o[s]))
        .join(''),
    part = (sign, text) => (text ? `.${sign}${text}` : ''),
    body = [
      LINK_VERSION + b.cls + digit(b.race) + String(b.lv).padStart(2, '0') + digit(b.q),
      KIND_SLOTS.map(s => k[s]).join('') + digit(wp) + NO_PETS,
      part('q', list(b.qs, digit)),
      part('a', list(ar, t => Object.keys(ARMOR_CODES).find(x => ARMOR_CODES[x] === t))),
      part('p', list(p, row => [0, 1, 2, 3].map(i => statSign(row, i)).join(''))),
      part('x', list(more, row => [0, 1, 2, 3].map(i => moreSign(row[i])).join(''))),
      part('s', list(sx, id => digit(SPECIAL_CODES.indexOf(id)))),
      part('n', toBase64(cleanName(name))),
    ].join('');
  return `${body}.${checksum(body)}`;
}

/* Разрезать строку на куски вида «слот и size знаков» */
function readList(text, size, f) {
  const out = {};
  for (let i = 0; i + size < text.length; i += size + 1) {
    const slot = SLOT_CODES[number(text[i])];
    if (slot) out[slot] = f(text.slice(i + 1, i + 1 + size));
  }
  return out;
}

/* Характеристики вещей: кусок p и поверх него кусок x */
function readProps(base, more) {
  const out = readList(base, 4, x => [...x.replace(/_+$/, '')].map(v => STAT_CODES[number(v)] ?? null)),
    extra = readList(more, 8, moreRow);
  for (const s in out) out[s] = out[s].map((id, i) => id ?? extra[s]?.[i] ?? null);
  return out;
}

/* Запись версии 1. Здесь только разбор, значения проверяет cleanBuild */
function readV1(body) {
  const [head, ...parts] = body.split('.'),
    m = /^1([a-z])(\w)(\d\d)(\w)([a-z0-9]{7})([\w-])[\w-]{4}$/i.exec(head);
  if (!m) return null;
  const [, cls, race, lv, q, kinds, wp] = m,
    part = sign => parts.find(x => x[0] === sign)?.slice(1) ?? '';
  return {
    name: fromBase64(part('n')),
    raw: {
      cls,
      race: number(race),
      lv: +lv,
      q: number(q),
      qs: readList(part('q'), 1, number),
      by: {
        k: Object.fromEntries(KIND_SLOTS.map((s, i) => [s, kinds[i]])),
        wp: number(wp),
        p: readProps(part('p'), part('x')),
        ar: readList(part('a'), 1, x => ARMOR_CODES[x]),
        sx: readList(part('s'), 1, x => SPECIAL_CODES[number(x)]),
      },
    },
  };
}

/* Все версии формата, которые сайт понимает. Старые не удаляются: ссылки уже отправлены */
const READERS = { 1: readV1 };

const BROKEN = 'Ссылка на сборку испорчена или скопирована не целиком. Попроси отправить ее еще раз.';
const NEWER = 'Ссылка сделана в другой версии сайта. Обнови страницу и открой ссылку еще раз.';

/* Прочитать код: { name, build, dropped } или { error }. dropped - часть вещей в игре не нашлась */
export function decodeBuild(code) {
  if (typeof code !== 'string' || !code || code.length > MAX_CODE) return { error: BROKEN };
  const at = code.lastIndexOf('.'),
    body = code.slice(0, at);
  if (at < 0 || checksum(body) !== code.slice(at + 1)) return { error: BROKEN };
  if (!Object.hasOwn(READERS, body[0])) return { error: NEWER };
  const found = READERS[body[0]](body),
    build = found && cleanBuild(found.raw);
  if (!build) return { error: BROKEN };
  const dropped = encodeBuild(found.name, build) !== code;
  return { name: cleanName(found.name), build: limitSame(build), dropped };
}

/* Полная ссылка от текущего адреса. Параметры после ? не переносятся: ?exit закрывает сайт */
export const buildLink = (name, b, page = location.href) =>
  `${page.split(/[?#]/)[0]}#build=${encodeBuild(name, b)}`;
