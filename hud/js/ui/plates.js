/**
 * Подписи над манекенами, выбор цели щелчком и вылетающие числа урона.
 */
import { calm, h, setVar, spaced, toggle } from '../core/dom.js';
import { SCHOOLS } from '../data/skills.js';

const FLY = 1100;

export function createPlates(game, layer) {
  const plates = game.dummies.map(d => {
    const fill = h('i');
    const label = h('span.plate', {}, d.name, h('span.plate-bar', {}, fill));
    const node = h('button.dummy', {
      'aria-label': `Вибрати ціль: ${d.name}, ${d.far}`,
      style: { left: `${d.x}px`, top: `${d.plate}px`, '--body': `${d.feet - d.plate}px`, '--wide': `${Math.round(d.tall * 0.45)}px` },
      onclick: () => game.select(d.index),
    }, label);
    layer.append(node);
    return { node, fill };
  });

  let side = 0;
  game.on('hit', ({ target, amount, crit, skill }) => {
    const d = game.dummies[target];
    side = (side + 1) % 5;
    const x = d.x + (side - 2) * 26;
    const note = h(`span.number${crit ? '.crit' : ''}`, { 'aria-hidden': 'true', style: { left: `${x}px`, top: `${d.feet - d.tall * 0.8}px`, color: SCHOOLS[skill.school].color } }, spaced(amount));
    layer.append(note);
    if (!calm) note.animate([{ transform: 'translate(-50%, 0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%, -22px) scale(1.12)', opacity: 1, offset: 0.14 }, { transform: 'translate(-50%, -48px) scale(1)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%, -96px) scale(.94)', opacity: 0 }], { duration: FLY, easing: 'ease-out' });
    setTimeout(() => note.remove(), FLY - 30);
  });

  function update() {
    plates.forEach(({ node, fill }, i) => {
      const d = game.dummies[i];
      setVar(fill, '--part', (d.hp / d.hpMax).toFixed(3));
      toggle(node, 'is-aim', i === game.target);
      toggle(node, 'is-down', Boolean(d.down));
    });
  }
  return { update };
}
