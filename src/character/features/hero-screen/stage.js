/**
 * Связь экрана с 3D-сценой: загрузка, облик героя, миниатюры оружия и крыльев.
 */
import { CLASSES } from '../../data/classes.js';
import { COMPANIONS } from '../../data/companions.js';
import { QUALITY } from '../../data/quality.js';
import { SETS } from '../../data/sets.js';
import { WEAPONS } from '../../data/weapons.js';
import { renderSections } from '../../render.js';
import { isEndgame } from '../../rules/quality.js';
import { hero, slotQuality } from '../../state.js';
import { totals } from '../../totals.js';
import { accentColor, heroLook } from '../../ui/hero-look.js';
import { view } from '../../view-state.js';
import { $ } from '../../../core/dom.js';
import { loadThree } from '../../../core/three.js';

export let thumbnails = {};

/* Что надето: слот -> качество и цвет сета или босса, если вещь его дает */
const ARMOR_SLOTS = ['head', 'shoulders', 'chest', 'bracers', 'hands', 'belt', 'legs', 'feet', 'cloak', 'back'];

const BOSS_COLOR = '#ff5560';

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
  const [l, ck] = heroLook(),
    X = CLASSES[hero.cls],
    b = hero.by[hero.cls],
    wq = slotQuality('weapon'),
    eg = isEndgame(hero.lv, wq) && b.wp >= 0,
    wi = eg ? b.wp : 0;
  view.stage.set({
    cls: hero.cls,
    look: X.looks[l],
    armor: armorLook(),
    cloak: slotQuality('cloak') >= 3 ? ck || X.cloak[0] : null,
    wings: slotQuality('wings') >= 1 ? { k: b.co.wings, q: slotQuality('wings') } : null,
    weapon: { i: wi, c: eg ? WEAPONS[hero.cls][wi][1] : QUALITY[wq][1], q: wq },
    shield: hero.cls === 'w' ? (eg ? accentColor() : QUALITY[slotQuality('off')][1]) : null,
    pet: slotQuality('pet') >= 1 ? COMPANIONS.pet[b.co.pet][1] : null,
    mount: slotQuality('mount') >= 1 ? COMPANIONS.mount[b.co.mount][1] : null,
    spirit: slotQuality('spirit') >= 1 ? COMPANIONS.spirit[b.co.spirit][4] : null,
    color: accentColor(),
    q: hero.q,
  });
}

export function loadThumbnails() {
  if (!view.stage?.thumbs) return;
  const c = hero.cls;
  if (!thumbnails['weapon' + c])
    view.stage
      .thumbs(
        'weapon',
        c,
        WEAPONS[c].map(x => x[1]),
      )
      .then(u => {
        thumbnails['weapon' + c] = u;
        if (hero.cls === c) renderSections();
      })
      .catch(() => {});
  if (!thumbnails.wings)
    view.stage
      .thumbs(
        'wings',
        c,
        COMPANIONS.wings.map(x => x[4]),
      )
      .then(u => {
        thumbnails.wings = u;
        renderSections();
      })
      .catch(() => {});
}

/* 3D-сцена грузится при первом открытии вкладки. Не вышло - остается картинка героя */
export async function bootStage() {
  if (view.stageRequested) return;
  view.stageRequested = true;
  try {
    await loadThree();
    const { createStage } = await import('../../../stage3d/create.js');
    view.stage = createStage($('cgl'), $('cbox'));
  } catch (e) {
    console.warn(e);
    view.stage = null;
  }
  if (!view.stage) return;
  updateStage();
  /* До готовности сцены на странице стоит картинка героя. Миниатюры после: они занимают ту же видеокарту */
  if (!(await view.stage.ready())) return;
  $('cstage').classList.add('on');
  loadThumbnails();
}
