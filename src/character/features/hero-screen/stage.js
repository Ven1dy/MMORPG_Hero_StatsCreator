/**
 * Связь экрана с 3D-сценой: загрузка и облик героя.
 */
import { COMPANIONS } from '../../data/companions.js';
import { QUALITY } from '../../data/quality.js';
import { SETS } from '../../data/sets.js';
import { WEAPONS } from '../../data/weapons.js';
import { isEndgame } from '../../rules/quality.js';
import { hero, slotQuality } from '../../state.js';
import { totals } from '../../totals.js';
import { ARMOR_SLOTS, BOSS_COLOR, accentColor } from '../../ui/hero-look.js';
import { view } from '../../view-state.js';
import { $ } from '../../../core/dom.js';
import { onCover } from '../../../core/cover.js';
import { afterFrame } from '../../../core/tabs.js';
import { loadStage } from '../../../stage3d/load.js';
import { warmCanvas } from '../../../core/webgl.js';

/* Что надето: слот -> качество и цвет сета или босса, если вещь его дает */
function armorLook() {
  const b = hero.by[hero.cls].k,
    look = s => {
      const x = totals.items.find(i => i.s === s),
        boss = x?.eg && b[s] === 'b';
      return { q: slotQuality(s), accent: x?.set !== undefined ? SETS[hero.cls][x.set][3] : boss ? BOSS_COLOR : null };
    };
  return Object.fromEntries(ARMOR_SLOTS.map(s => [s, look(s)]));
}

export function updateStage() {
  if (!view.stage) return;
  const b = hero.by[hero.cls],
    wq = slotQuality('weapon'),
    eg = isEndgame(hero.lv, wq) && b.wp >= 0,
    wi = eg ? b.wp : 0,
    /* сломанные спутники и крылья не показываются */
    part = (s, k) => (slotQuality(s) >= 1 ? { k, q: slotQuality(s) } : null);
  view.stage.set({
    cls: hero.cls,
    armor: armorLook(),
    wings: part('wings', b.co.wings),
    weapon: { i: wi, c: eg ? WEAPONS[hero.cls][wi][1] : QUALITY[wq][1], q: wq },
    shield: hero.cls === 'w' ? { c: eg ? accentColor() : QUALITY[slotQuality('off')][1], q: slotQuality('off') } : null,
    pet: part('pet', COMPANIONS.pet[b.co.pet][1]),
    mount: part('mount', COMPANIONS.mount[b.co.mount][1]),
    spirit: part('spirit', b.co.spirit),
    color: accentColor(),
    q: hero.q,
  });
}

/* 3D-сцена грузится при первом открытии вкладки. Не вышло - остается снимок модели */
export async function bootStage() {
  if (view.stageRequested) return;
  view.stageRequested = true;
  try {
    const loading = loadStage();
    /* Сначала страница показывает снимок героя */
    await Promise.race([afterFrame(), loading]);
    const ready = warmCanvas($('cgl'));
    const { createStage } = await loading;
    await ready;
    view.stage = createStage($('cgl'), $('cbox'));
  } catch (e) {
    console.warn(e);
    view.stage = null;
  }
  if (!view.stage) return;
  onCover(view.stage.pause);
  updateStage();
  if (await view.stage.ready()) $('cstage').classList.add('on');
}
