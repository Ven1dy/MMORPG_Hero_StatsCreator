/**
 * Особые свойства вещей, связанные со здоровьем и маной: щиты, фляга, эликсир, сниженный урон и лечение.
 * Как и в specials.js, без свойства расчет не меняется, battle.random не вызывается.
 */
import { capped } from '../../character/data/caps.js';
import { distance, logEvent } from './battle-log.js';
import { heal, shieldPower } from './health.js';
import { constants, EPS, nameOf, plus } from './specials.js';

/* Щит на v% здоровья с учетом силы щитов */
const shieldOf = (f, v) => ((f.d.hpM * v) / 100) * shieldPower(f);

/* "Запас бойца": щит в начале боя */
export const startShield = d => (d.sx.startShield ? shieldOf({ d }, d.sx.startShield) : 0);

/* Снижение урона, "Крепкая стойка" и "Завеса": доля урона, которая проходит по e. Яд оружия посчитан от уже сниженного
   удара, а яд с пометкой raw снижает stepFighter */
export function damageTaken(battle, e, n) {
  const { opening, veil } = e.d.sx;
  if (n === 'Яд') return 1;
  let m = 1 - capped('dmr', e.d.v.dmr) / 100;
  if (opening && battle.time <= constants('opening').t + EPS) m *= plus(-opening);
  if (veil && distance(battle) > constants('veil').m) m *= plus(-veil);
  return m;
}

/* "Гнилая кровь" врага: доля лечения, которая доходит до f */
export const healTaken = (battle, f) => (f.sx.rotT > battle.time ? plus(-f.sx.rot) : 1);

/* "Хрустальная капля": крит бойца f дает ему щит, больший щит остается */
export function shieldFromCrit(battle, f) {
  if (!f.d.sx.critShield || battle.time < f.sx.critT - EPS) return;
  f.sx.critT = battle.time + constants('critShield').t;
  f.sh = Math.max(f.sh, shieldOf(f, f.d.sx.critShield));
}

/* Фляга лечит примерно раз в секунду: сколько раз за все время действия */
const sipCount = () => Math.max(1, Math.round(constants('flask').t));

/* Мало здоровья: "Последний рубеж" и "Походная фляга", если они готовы */
export function checkLowHealth(battle, f) {
  const { lastStand, flask } = f.d.sx;
  if (f.hp <= 0 || !(lastStand || flask)) return;
  const ready = (id, at) => battle.time >= at && f.hp < (f.d.hpM * constants(id).hp) / 100;
  if (lastStand && ready('lastStand', f.sx.standT)) {
    f.sx.standT = battle.time + constants('lastStand').cd;
    f.sh = Math.max(f.sh, shieldOf(f, lastStand));
    logEvent(battle, f, 'buff', 0, { n: nameOf('lastStand') });
  }
  if (flask && ready('flask', f.sx.flaskT)) {
    f.sx.flaskT = battle.time + constants('flask').cd;
    f.sx.sips = sipCount();
    f.sx.sipT = battle.time + constants('flask').t / f.sx.sips;
    logEvent(battle, f, 'buff', 0, { n: nameOf('flask') });
  }
}

/* "Запасной эликсир": мало маны, если он готов */
function checkLowMana(battle, f) {
  const v = f.d.sx.manaFlask;
  if (!v || battle.time < f.sx.manaT) return;
  const x = constants('manaFlask');
  if (f.mp >= (f.d.mpM * x.mp) / 100) return;
  f.sx.manaT = battle.time + x.cd;
  f.mp = Math.min(f.d.mpM, f.mp + (f.d.mpM * v) / 100);
  logEvent(battle, f, 'buff', 0, { n: nameOf('manaFlask') });
}

/* Раз в шаг, в том числе под оглушением: лечение фляги и свойства, у которых кончилась перезарядка */
export function stepSpecials(battle, f) {
  if (f.sx.sips > 0 && battle.time >= f.sx.sipT - EPS) {
    const count = sipCount();
    f.sx.sips--;
    f.sx.sipT += constants('flask').t / count;
    heal(battle, f, (f.d.hpM * f.d.sx.flask) / 100 / count, nameOf('flask'));
  }
  checkLowHealth(battle, f);
  checkLowMana(battle, f);
}
