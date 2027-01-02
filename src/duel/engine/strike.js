/**
 * Один удар: попадание, парирование, крит, защита, блок.
 */
import { capped, cutHit, flatCut } from '../../character/data/caps.js';
import { EFFECTS, GAME } from '../../character/data/game.js';
import { clamp } from '../../core/math.js';
import { distance, enemyOf, logEvent } from './battle-log.js';
import { buffTime } from './control.js';
import { heal, takeDamage } from './health.js';
import { onHit } from './on-hit.js';
import { SKILLS, isDamageSkill, spellResist } from './skills.js';
import { afterHit, countSkill, enemyMissed, strikePower, sureCrit } from './specials.js';

/* один удар: попадание, парирование, блок, крит, защита. Погибший, например от отражения, больше не бьет.
   Возвращает true, если попал */
export function strike(battle, f, mul, n, x = {}) {
  const e = enemyOf(battle, f),
    a = f.d,
    d = e.d,
    A = a.v,
    D = d.v;
  if (f.hp <= 0 || e.hp <= 0) return;
  countSkill(battle, f, n);
  const mag = a.c === 'm',
    resist = mag && spellResist(a.wp, n, x.ice);
  if (e.imm > battle.time) return;
  f.st.hit++;
  if (!x.sure && battle.random() * 100 >= clamp(A.acc - capped('eva', D.eva), 20, 100)) {
    f.st.miss++;
    enemyMissed(battle, e);
    logEvent(battle, f, 'miss', 0, { n });
    if (d.wp === 3 && d.c === 'a' && battle.time >= (e.shadT || 0)) {
      e.shad = 1;
      e.shadT = battle.time + EFFECTS.a3c;
    }
    if (d.c === 'a' && d.B.chest) e.inv = battle.time + buffTime(e, EFFECTS.bach);
    return;
  }
  if (d.c === 'w' && a.c === 'w' && e.stun <= battle.time && battle.random() * 100 < capped('par', D.par)) {
    f.st.par++;
    logEvent(battle, f, 'parry', 0, { n });
    return;
  }
  let v = ((a.atk * mul * GAME.PVP) / 100) * (0.92 + battle.random() * 0.16);
  if (mag) v *= 1 + A.el / 100;
  if (isDamageSkill(a.c, n)) v *= 1 + A.skd / 100;
  if (mag && a.B.shoulders)
    v *= resist === 'ric' ? 1 - EFFECTS.bmsi / 100 : resist === 'rfi' ? 1 + EFFECTS.bmsh / 100 : 1;
  let cr = battle.random() * 100 < capped('cr', A.cr) * (1 - capped('res', D.res) / 100);
  if (f.shad && !mag) {
    cr = true;
    f.shad = 0;
  }
  if (a.c !== 'm' && f.first && a.S(1, 4) && a.c === 'a') {
    v *= EFFECTS.ta1v;
  }
  f.first = 0;
  cr = sureCrit(f, cr);
  if (cr) {
    /* защита от силы крита режет только то, что крит добавляет сверх обычного удара */
    const plain = v;
    v *= (A.cd - (Math.max(0, A.cd - 100) * capped('cdres', D.cdres)) / 100) / 100;
    /* прямые числа крита и защиты от него: слабее обычного удара крит от них не станет */
    v = Math.max(Math.min(plain, v), v + ((A.cdf - D.cdrf) * GAME.PVP) / 100);
    f.st.crit++;
    if (battle.random() * 100 < A.exe) v *= 2;
  }
  if (a.wp === 3 && a.c === 'w' && e.hp < (d.hpM * EFFECTS.w3t) / 100) v *= 1 + EFFECTS.w3v / 100;
  if (a.wp === 1 && a.c === 'a') v *= 1 + (EFFECTS.a1v / 100) * Math.min(1, distance(battle) / 25);
  if (a.c === 'w' && a.B.bracers) v *= 1 + (EFFECTS.bwbr / 100) * (1 - f.hp / a.hpM);
  if (mag && a.S(1, 4) && (x.rich ?? f.mp > a.mpM / 2)) v *= 1 + EFFECTS.tm1v / 100;
  let def = (mag ? d.md : d.pd) * (1 - (mag ? capped('mpen', A.mpen) : capped('pen', A.pen)) / 100) * (1 - e.arm / 100);
  v *= 1 - def / (def + a.K);
  v *= 1 - capped('tgh', D.tgh) / 100;
  if (mag) v *= 1 - capped(resist, D[resist]) / 100;
  if (e.g > battle.time) v *= 1 - SKILLS.w.guard[2];
  let bl = 0;
  /* обход щита уменьшает сам шанс блока */
  if (d.c === 'w' && e.stun <= battle.time && battle.random() * 100 < capped('blk', D.blk) * (1 - capped('sbc', A.sbc) / 100)) {
    v *= 1 - Math.min(100, GAME.BLK + capped('blp', D.blp)) / 100;
    bl = 1;
    f.st.blk++;
  }
  v += (A.gd * GAME.PVP) / 100;
  v *= (1 + A.pvp / 100) * strikePower(battle, f, e, n);
  v = cutHit(v, (flatCut(D, a.c) * GAME.PVP) / 100);
  v = takeDamage(battle, e, v, f, n, { cr, bl, x: x.k });
  afterHit(battle, f, e, cr, bl);
  if (A.hph) heal(battle, f, A.hph);
  if (A.ls) heal(battle, f, (v * A.ls) / 100);
  if (A.mst) f.mp = Math.min(a.mpM, f.mp + (v * A.mst) / 100);
  if (D.thr && v > 0) takeDamage(battle, f, (v * D.thr) / 100, e, 'Отражение');
  onHit(battle, f, e, v, cr, resist);
  if (!x.dbl && battle.random() * 100 < A.dbl) strike(battle, f, mul, n, { ...x, dbl: 1 });
  return true;
}
