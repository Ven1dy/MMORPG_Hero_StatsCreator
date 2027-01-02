/**
 * Герой слева вверху и цель по центру: имена, полосы, баффы и дебаффы с остатком времени.
 */
import { h, iconUrl, setText, setVar, spaced, toggle } from '../core/dom.js';
import { EFFECTS } from '../data/skills.js';
import { shortTime } from '../game/effects.js';

const bar = kind => {
  const fill = h('div.bar-fill');
  const text = h('div.bar-text');
  return { node: h(`div.bar.bar-${kind}`, {}, fill, text), fill, text };
};
const showBar = (b, now, max) => {
  const part = now / max;
  setVar(b.fill, '--part', part.toFixed(4));
  setText(b.text, `${spaced(now)} (${Math.round(part * 100)} %)`);
};

/* Ряд иконок эффектов. Элемент живет, пока живет эффект */
function effectRow(bad) {
  const node = h('div.effects');
  const shown = new Map();
  return {
    node,
    update(effects, now) {
      const list = effects.list().filter(([id]) => Boolean(EFFECTS[id].bad) === bad);
      for (const [id, x] of shown)
        if (!list.some(([other]) => other === id)) {
          x.node.remove();
          shown.delete(id);
        }
      for (const [id, until] of list) {
        if (!shown.has(id)) {
          const time = h('span.effect-time');
          const item = h(`span.effect${bad ? '.bad' : ''}`, { role: 'img', 'aria-label': EFFECTS[id].name, title: EFFECTS[id].name }, h('img', { src: iconUrl(id), alt: '' }), time);
          shown.set(id, { node: item, time });
          node.append(item);
        }
        setText(shown.get(id).time, shortTime(until - now));
      }
    },
  };
}

/* Каждая полоса и каждый ряд эффектов - отдельная часть: игрок двигает и растягивает их порознь */
export function createVitals(game) {
  const { hero } = game;
  const unit = (kind, label, ...children) => h(`div.unit.unit-${kind}`, { role: 'group', 'aria-label': label, 'data-grip': true }, ...children);
  const hp = bar('hp');
  const mana = bar('mana');
  const good = effectRow(false);
  const bad = effectRow(true);
  const level = h('b.level');

  const foeHp = bar('foe');
  const foeBad = effectRow(true);
  const foeName = h('span.name');
  const foeFar = h('span.far');
  const parts = {
    name: unit('name', 'Мій герой', h('div.who', {}, level, h('span.name', {}, hero.name), h('span.class', {}, 'Маг'))),
    hp: unit('hp', 'Здоров\'я', hp.node),
    mana: unit('mana', 'Мана', mana.node),
    buffs: unit('buffs', 'Бафи', good.node),
    debuffs: unit('debuffs', 'Дебафи', bad.node),
    aim: unit('foe', 'Ціль', h('div.who', {}, h('b.level', {}, '40'), foeName, foeFar), foeHp.node),
    aimfx: unit('foefx', 'Ефекти цілі', foeBad.node),
  };

  function update() {
    setText(level, String(hero.level));
    showBar(hp, hero.hp, hero.hpMax);
    showBar(mana, hero.mana, hero.manaMax);
    good.update(hero.effects, game.now);
    bad.update(hero.effects, game.now);
    const aim = game.dummies[game.target];
    setText(foeName, aim.name);
    setText(foeFar, aim.far);
    showBar(foeHp, aim.hp, aim.hpMax);
    if (aim.down) setText(foeHp.text, 'Зламано');
    toggle(parts.aim, 'is-down', Boolean(aim.down));
    foeBad.update(aim.effects, game.now);
  }
  return { parts, update };
}
