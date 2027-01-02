/**
 * Попадания: очередь ударов после применения умения, поломка и возврат манекенов, сочетание инея с огнем.
 */
import { EFFECTS } from '../data/skills.js';

const CRIT = 0.18;
const REPAIR = 3600;

export function createStrikes(game) {
  let queue = [];
  const after = (ms, run) => queue.push({ at: game.now + ms, run });
  const between = ([a, b]) => a + Math.round(game.random() * (b - a));

  function repair(d) {
    d.hp = d.hpMax;
    d.down = 0;
    d.effects.clear();
    game.emit('repair', { target: d.index });
  }

  function damage(d, skill, id) {
    if (d.down) return;
    const crit = game.random() < CRIT;
    const power = (game.hero.effects.has('power-surge') ? 1.25 : 1) * (crit ? 1.6 : 1) * (game.hero.staff === (skill.school === 'fire' ? 'staff-ember' : 'staff-ash') && ['fire', 'ice'].includes(skill.school) ? 1.1 : 1);
    const amount = Math.round(between(skill.hit) * power);
    d.hp = Math.max(0, d.hp - amount);
    if (id !== 'sleep-dust') d.effects.remove('sleep-dust');
    game.emit('hit', { target: d.index, amount, crit, id, skill });
    if (d.hp > 0) return;
    d.down = game.now;
    d.effects.clear();
    game.emit('down', { target: d.index });
    after(REPAIR, () => repair(d));
  }

  /* area: доля круга, в которую попадает умение. 9 - весь круг, меньше 1 - только соседи по экрану */
  const reached = (skill, aim) => game.dummies.filter(d => d.index === aim || (skill.area && (skill.area >= 9 || Math.abs(d.x - game.dummies[aim].x) < 260)));

  function special(id, skill, aim) {
    if (skill.gain) {
      game.hero.mana = Math.min(game.hero.manaMax, game.hero.mana + skill.gain);
      game.emit('gain', { amount: skill.gain });
    }
    if (id === 'fire-rain') game.setZone('fire');
    if (id === 'frost' && game.zones.has('fire')) {
      game.setZone('fire', 0);
      game.setZone('fog');
      game.emit('combo', { id: 'fog', name: 'Туман' });
    }
    if (skill.debuff) for (const d of reached(skill, aim)) if (!d.down) game.addEffect(d, skill.debuff);
  }

  function start(id, skill, aim) {
    if (skill.buff) game.addEffect(game.hero, skill.buff);
    if (id === 'break-free') {
      for (const [name] of game.hero.effects.list()) if (EFFECTS[name].bad) game.hero.effects.remove(name);
    }
    if (skill.self) return;
    after(skill.delay ?? 0, () => special(id, skill, aim));
    if (!skill.hit) return;
    for (let i = 0; i < (skill.hits ?? 1); i++) after((skill.delay ?? 0) + i * (skill.step ?? 0), () => reached(skill, aim).forEach(d => damage(d, skill, id)));
  }

  function tick() {
    const ready = queue.filter(x => game.now >= x.at);
    if (!ready.length) return;
    queue = queue.filter(x => game.now < x.at);
    for (const x of ready) x.run();
  }

  return { start, tick };
}
