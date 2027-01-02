/**
 * Связь боя со сценой: событие умения запускает свой эффект, каждый кадр обновляет слои и частицы.
 */
import { HAND, TIP_CAST } from '../data/scene.js';
import { createActors } from './actors.js';
import { createAmbient } from './ambient.js';
import { createKit, PAIRS, TONES } from './kit.js';
import { floorAt } from './space.js';
import { fightSpells } from './spells-fight.js';
import { selfSpells } from './spells-self.js';

export function createDirector(stage, game) {
  const kit = createKit(stage);
  const actors = createActors(stage, game);
  const ambient = createAmbient(kit, actors, game);
  const spells = { ...fightSpells(createKit(stage, 'back')), ...selfSpells(kit, actors) };

  const placeOf = dummy => ({ dummy, body: { x: dummy.x, y: dummy.feet - dummy.tall * 0.55 }, feet: { x: dummy.x, y: dummy.feet }, spot: floorAt(dummy.x, dummy.feet) });

  game.on('skill', ({ id, skill, target }) => {
    const aim = placeOf(game.dummies[target]);
    spells[id]?.({ ...aim, tip: TIP_CAST, hand: HAND, targets: [aim, ...game.dummies.map(placeOf)] });
    actors.light(TONES[PAIRS[skill.school][0]], 0.12);
  });
  /* На старте дождь из кадра 5А1 уже идет: метеоры без урона */
  game.on('cast', ({ target, opening }) => {
    if (!opening) return;
    const aim = placeOf(game.dummies[target]);
    spells['fire-rain']({ ...aim, targets: [aim] });
  });
  game.on('item', ({ item, on }) => {
    if (item.heal) spells.heal();
    else if (item.mana) spells.mana();
    else if ((item.buff || item.reset || item.staff || item.toggle) && on) spells.bless();
  });
  game.on('down', ({ target }) => {
    const { body } = placeOf(game.dummies[target]);
    kit.burst({ ...body, count: 46, kind: 'shard', tone: 'mist', tone2: 'air', speed: [30, 210], size: [10, 30], end: 0.4, life: [0.5, 1.1], pull: 460, spin: 5, spread: 26, alpha: 0.7 });
  });
  game.on('repair', ({ target }) => {
    const { body } = placeOf(game.dummies[target]);
    kit.burst({ ...body, count: 24, kind: 'star', tone: 'pale', tone2: 'air', speed: [10, 70], size: [8, 20], life: [0.5, 1], spread: 40 });
  });
  game.on('combo', () => stage.flash(TONES.mist, 0.18));

  return {
    frame(dt) {
      actors.frame(dt);
      ambient.frame(dt);
      stage.frame(dt);
    },
  };
}
