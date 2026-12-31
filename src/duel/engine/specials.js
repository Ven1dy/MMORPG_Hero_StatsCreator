/**
 * Особые свойства вещей в бою: заряды, сила удара, скорость, защита от контроля.
 * f.d.sx - числа выбранных свойств { id: v }, f.sx - заряды и таймеры бойца.
 * Без свойства функция возвращает множитель 1, прибавку 0 или false. battle.random здесь не вызывается.
 */
import { SPECIAL_BY_ID } from '../../character/data/specials.js';
import { logEvent } from './battle-log.js';
import { buffTime } from './control.js';
import { heal } from './health.js';
import { SKILLS, STAFF_SPELLS } from './skills.js';
import { shieldFromCrit } from './specials-health.js';

/* Умения с перезарядкой и уроном: их считает "Резонанс" */
const DAMAGE_SKILLS = { w: ['dash', 'heavy'], a: ['aim'], m: ['big', 'nova'] };

/* Запас на погрешность: время боя складывается из шагов по 0.05 */
export const EPS = 1e-9;

export const constants = id => SPECIAL_BY_ID[id].x;
export const nameOf = id => SPECIAL_BY_ID[id].n;
export const plus = v => 1 + v / 100;

const isDamageSkill = (c, n) => DAMAGE_SKILLS[c].some(k => SKILLS[c][k][0] === n);
/* Обычный удар, выстрел, заклинание посоха и искра: перезарядки у них нет */
const isBasicAttack = (c, n) =>
  n === SKILLS[c].hit[0] || (c === 'm' && (n === 'Искра' || STAFF_SPELLS.includes(n)));

/* Заряды и таймеры в начале боя. followT: Infinity - заряд ждет, число - секунда, когда он потрачен */
export const newSpecials = () => ({
  riposte: 0,
  echo: 0,
  followT: -1,
  skills: 0,
  skillT: -1,
  skillN: '',
  dry: 0,
  mistT: 0,
  critT: 0,
  blockT: 0,
  freeT: 0,
  freeAt: -1,
  keenT: 0,
  rot: 0,
  rotT: 0,
  standT: 0,
  flaskT: 0,
  sipT: 0,
  sips: 0,
  manaT: 0,
});

/* Применено умение с перезарядкой: заряд "Разгона" и лечение от "Шепота умений" */
export function useSkill(battle, f) {
  const own = f.d.sx;
  if (own.followUp) f.sx.followT = Infinity;
  if (own.whisper) heal(battle, f, (f.d.hpM * own.whisper) / 100, nameOf('whisper'));
}

/* "Резонанс": счет умений с уроном. Удары одного умения в один миг считаются один раз */
export function countSkill(battle, f, n) {
  if (!f.d.sx.resonance || !isDamageSkill(f.d.c, n)) return;
  if (f.sx.skillT === battle.time && f.sx.skillN === n) return;
  f.sx.skillT = battle.time;
  f.sx.skillN = n;
  f.sx.skills++;
}

/* "Чуткий слух": враг промахнулся по e */
export function enemyMissed(battle, e) {
  if (e.d.sx.keenEar) e.sx.keenT = battle.time + buffTime(e, constants('keenEar').t);
}

/* "Верный удар": попадание станет критическим. cr - итог обычного броска */
export function sureCrit(f, cr) {
  if (!f.d.sx.sureHit) return cr;
  const hit = cr || f.sx.dry >= f.d.sx.sureHit;
  f.sx.dry = hit ? 0 : f.sx.dry + 1;
  return hit;
}

/* Во сколько раз сильнее попадание n бойца f по e. Тратит заряды */
export function strikePower(battle, f, e, n) {
  const own = f.d.sx,
    t = battle.time;
  let m = 1;
  if (f.sx.riposte) {
    m *= plus(own.riposte);
    f.sx.riposte = 0;
  }
  if (e.sx.echo) {
    m *= plus(-e.d.sx.echo);
    e.sx.echo = 0;
  }
  if (e.d.sx.mist && t >= e.sx.mistT - EPS) {
    m *= plus(-e.d.sx.mist);
    e.sx.mistT = t + constants('mist').cd;
  }
  if (own.followUp && f.sx.followT >= t && isBasicAttack(f.d.c, n)) {
    /* второй шар или удар той же атаки тоже усилен: у них то же время */
    m *= plus(own.followUp);
    f.sx.followT = t;
  }
  if (own.resonance && isDamageSkill(f.d.c, n) && f.sx.skills % constants('resonance').n === 0)
    m *= plus(own.resonance);
  if (own.coldMath && (e.stun > t || (e.slowT > t && e.slow > 0))) m *= plus(own.coldMath);
  if (own.firstBlood && e.hp > (e.d.hpM * constants('firstBlood').hp) / 100) m *= plus(own.firstBlood);
  if (own.fury) {
    const x = constants('fury');
    m *= plus(own.fury * Math.min(x.n, Math.floor((t + EPS) / x.t)));
  }
  return m;
}

/* Попадание f по e завершено: "Гнилая кровь", "Гасящее эхо", последствия блока */
export function afterHit(battle, f, e, cr, bl) {
  if (f.d.sx.rot) {
    e.sx.rot = f.d.sx.rot;
    e.sx.rotT = battle.time + constants('rot').t;
  }
  const own = e.d.sx;
  if (cr && own.echo) e.sx.echo = 1;
  if (cr) shieldFromCrit(battle, f);
  if (!bl) return;
  if (own.riposte) e.sx.riposte = 1;
  if (own.blockHeal && battle.time >= e.sx.blockT - EPS) {
    e.sx.blockT = battle.time + constants('blockHeal').t;
    heal(battle, e, (e.d.hpM * own.blockHeal) / 100, nameOf('blockHeal'));
  }
}

/* "Вольный шаг": оглушение, заморозка или удержание на e не действует. На эффекты одного мига нужен один заряд */
export function ignoresControl(battle, e) {
  if (!e.d.sx.freeStep) return false;
  if (e.sx.freeAt === battle.time) return true;
  if (battle.time < e.sx.freeT) return false;
  e.sx.freeAt = battle.time;
  e.sx.freeT = battle.time + e.d.sx.freeStep;
  logEvent(battle, e, 'buff', 0, { n: nameOf('freeStep') });
  return true;
}

/* "Чуткий слух" и "На грани": прибавка к скорости атаки и чтения, доля. Складывается с другими */
export function speedBonus(battle, f) {
  const { keenEar, brink } = f.d.sx;
  let p = 0;
  if (keenEar && f.sx.keenT > battle.time) p += keenEar;
  if (brink && f.hp < (f.d.hpM * constants('brink').hp) / 100) p += brink;
  return p / 100;
}
