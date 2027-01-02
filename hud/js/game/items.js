/**
 * Предметы на панелях: зелья, мед, свиток, фонарь, посохи, скакун, питомец и дух.
 */
export function useItem(game, id, item) {
  const { hero } = game;
  const refuse = why => {
    game.emit('refuse', { id, why });
    return false;
  };
  if (item.idle) return refuse(`${item.name}: на цій сторінці без дії`);
  if (item.count && !game.counts.get(id)) return refuse(`${item.name}: закінчилось`);
  if (item.heal && hero.hp >= hero.hpMax) return refuse('Здоров\'я повне');
  if (item.mana && hero.mana >= hero.manaMax) return refuse('Мана повна');
  if (item.heal) hero.hp = Math.min(hero.hpMax, hero.hp + item.heal);
  if (item.mana) hero.mana = Math.min(hero.manaMax, hero.mana + item.mana);
  if (item.buff) game.addEffect(hero, item.buff);
  if (item.reset) {
    game.cooldowns.clear();
    for (const id of game.charges.keys()) game.charges.set(id, 3);
  }
  if (item.toggle) {
    if (hero.effects.has(item.toggle)) hero.effects.remove(item.toggle);
    else game.addEffect(hero, item.toggle);
  }
  if (item.staff) hero.staff = hero.staff === id ? null : id;
  if (item.count) game.counts.set(id, game.counts.get(id) - 1);
  game.emit('item', { id, item, on: item.toggle ? hero.effects.has(item.toggle) : true });
  return true;
}
