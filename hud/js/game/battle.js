/**
 * Бой без экрана: мана, касты, откаты, урон, эффекты и зоны на полу. Время приходит через tick(мс).
 */
import { createBus } from '../core/bus.js';
import { START_LEVEL } from '../data/level.js';
import { DUMMIES, START_TARGET } from '../data/scene.js';
import { EFFECTS, SKILLS } from '../data/skills.js';
import { ITEMS } from '../data/slots.js';
import { createEffects } from './effects.js';
import { createStrikes } from './strikes.js';
import { useItem } from './items.js';

export const ZONE_TIME = { fire: 10000, fog: 8000 };
const REGEN = { hp: 42, mana: 120 };

export function createBattle({ random = Math.random } = {}) {
  const bus = createBus();
  const game = {
    ...bus,
    random,
    now: 0,
    hero: { level: START_LEVEL, name: 'Мірала', hp: 6690, hpMax: 8470, mana: 5590, manaMax: 7990, staff: null, effects: createEffects() },
    dummies: DUMMIES.map((d, i) => ({ ...d, index: i, level: 40, hpMax: 10000, hp: d.hp * 100, down: 0, effects: createEffects() })),
    target: START_TARGET,
    cast: null,
    next: null,
    cooldowns: new Map(),
    charges: new Map(Object.entries(SKILLS).filter(([, s]) => s.charges).map(([id, s]) => [id, s.charges])),
    counts: new Map(Object.entries(ITEMS).filter(([, x]) => x.count).map(([id, x]) => [id, x.count])),
    zones: new Map(),
  };
  const strikes = createStrikes(game);

  game.leftOf = id => Math.max(0, (game.cooldowns.get(id)?.until ?? 0) - game.now);

  /* Почему умение нельзя применить сейчас. Пустая строка - можно */
  game.whyNot = id => {
    const s = SKILLS[id];
    const aim = game.dummies[game.target];
    if (s.range) return `Задалеко: ціль за ${aim.far}, треба до ${s.range} м`;
    if (s.charges ? !game.charges.get(id) : game.leftOf(id) > 0) return `${s.name}: ще не готово`;
    if (s.mana > game.hero.mana) return 'Бракує мани';
    if (!s.self && !s.area && aim.down) return 'Ціль уже зламана';
    return '';
  };

  function release(id) {
    const s = SKILLS[id];
    game.hero.mana -= s.mana;
    if (s.charges) {
      game.charges.set(id, game.charges.get(id) - 1);
      if (!game.cooldowns.has(id)) game.cooldowns.set(id, { from: game.now, until: game.now + s.cd });
    } else if (s.cd) game.cooldowns.set(id, { from: game.now, until: game.now + s.cd });
    bus.emit('skill', { id, skill: s, target: game.target });
    strikes.start(id, s, game.target);
  }

  game.use = id => {
    if (ITEMS[id]) return useItem(game, id, ITEMS[id]);
    if (game.cast) {
      if (game.cast.id !== id || SKILLS[id].cd === 0) game.next = id;
      return true;
    }
    const why = game.whyNot(id);
    if (why) {
      bus.emit('refuse', { id, why });
      return false;
    }
    if (SKILLS[id].cast) {
      game.cast = { id, from: game.now, time: SKILLS[id].cast };
      bus.emit('cast', { id, skill: SKILLS[id], target: game.target });
    } else release(id);
    return true;
  };

  game.cancel = () => {
    if (!game.cast) return false;
    const { id } = game.cast;
    game.cast = game.next = null;
    bus.emit('cancel', { id });
    return true;
  };

  game.select = index => {
    game.target = index;
    bus.emit('target', { index });
  };

  game.setZone = (kind, time = ZONE_TIME[kind]) => {
    const had = game.zones.has(kind);
    if (time) game.zones.set(kind, game.now + time);
    else game.zones.delete(kind);
    if (had !== Boolean(time)) bus.emit('zone', { kind, on: Boolean(time) });
  };

  function finishCast() {
    const { id } = game.cast;
    const queued = game.next;
    game.cast = game.next = null;
    const why = game.whyNot(id);
    if (why) bus.emit('cancel', { id, why });
    else release(id);
    if (queued) game.use(queued);
  }

  function rest(ms) {
    const { hero } = game;
    hero.hp = Math.min(hero.hpMax, hero.hp + (REGEN.hp * (hero.effects.has('honey') ? 2 : 1) * ms) / 1000);
    hero.mana = Math.min(hero.manaMax, hero.mana + (REGEN.mana * ms) / 1000);
  }

  game.tick = ms => {
    game.now += ms;
    rest(ms);
    if (game.cast && game.now - game.cast.from >= game.cast.time) finishCast();
    for (const [id, c] of game.cooldowns)
      if (game.now >= c.until) {
        game.cooldowns.delete(id);
        const max = SKILLS[id].charges;
        if (max && game.charges.get(id) < max) {
          game.charges.set(id, game.charges.get(id) + 1);
          if (game.charges.get(id) < max) game.cooldowns.set(id, { from: game.now, until: game.now + SKILLS[id].cd });
        }
      }
    for (const [kind, until] of game.zones) if (game.now >= until) game.setZone(kind, 0);
    for (const who of [game.hero, ...game.dummies]) for (const id of who.effects.expire(game.now)) bus.emit('effect-end', { id, who });
    strikes.tick();
  };

  game.addEffect = (who, id, time = EFFECTS[id].time) => {
    who.effects.add(id, time ? game.now + time : Infinity);
    bus.emit('effect', { id, who });
  };
  return game;
}
