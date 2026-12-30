/**
 * Перерисовка вкладки: пересчет героя и вызов всех разделов.
 */
import { CLASSES } from './data/classes.js';
import { renderBossItems } from './features/boss-items/view.js';
import { renderBuilds } from './features/builds/view.js';
import { renderClassCompare } from './features/class-compare/view.js';
import { renderCompanions } from './features/companions/view.js';
import { renderFiveStats } from './features/five-stats/view.js';
import { renderGearTable } from './features/gear-table/view.js';
import { renderGrowth } from './features/growth/view.js';
import { loadThumbnails, updateStage } from './features/hero-screen/stage.js';
import { renderHeroScreen } from './features/hero-screen/view.js';
import { renderItemProps } from './features/item-props/view.js';
import { renderRegen } from './features/regen/view.js';
import { renderSecondaryList } from './features/secondary-list/view.js';
import { renderSets } from './features/sets/view.js';
import { renderStatWorth } from './features/stat-worth/view.js';
import { renderStatsPanel } from './features/stats-panel/view.js';
import { renderWeapons } from './features/weapons/view.js';
import { refreshTexts } from './rules/effect-texts.js';
import { hero, saveHero } from './state.js';
import { recalc } from './totals.js';
import { heroLook } from './ui/hero-look.js';
import { refreshTips } from './ui/tip.js';
import { $ } from '../core/dom.js';

/* Числа игры поменялись: обновить тексты и пересчитать экран */
export function refreshCharacter() {
  refreshTexts();
  renderCharacter();
}

export function renderSections() {
  renderItemProps();
  renderGearTable();
  renderStatWorth();
  renderBuilds();
  renderWeapons();
  renderSets();
  renderBossItems();
  renderCompanions();
  renderFiveStats();
  renderSecondaryList();
  renderGrowth();
  renderClassCompare();
  renderRegen();
}

export function renderCharacter() {
  recalc();
  const [l] = heroLook();
  $('cimg').src = `img/character/${CLASSES[hero.cls].looks[l]}.webp`;
  renderHeroScreen();
  renderStatsPanel();
  renderSections();
  updateStage();
  loadThumbnails();
  saveHero();
  refreshTips();
}
