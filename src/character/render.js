/**
 * Перерисовка вкладки: пересчет героя и вызов всех разделов.
 */
import { CLASSES } from './data/classes.js';
import { renderBestItem } from './features/best-item/view.js';
import { renderBestSpecial } from './features/best-special/view.js';
import { renderBossItems } from './features/boss-items/view.js';
import { renderBuilds } from './features/builds/view.js';
import { renderClassCompare } from './features/class-compare/view.js';
import { renderCompanions } from './features/companions/view.js';
import { renderFiveStats } from './features/five-stats/view.js';
import { renderGearTable } from './features/gear-table/view.js';
import { renderGrowth } from './features/growth/view.js';
import { updateStage } from './features/hero-screen/stage.js';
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
import { afterFrame } from '../core/tabs.js';

/* Числа игры поменялись: обновить тексты и пересчитать экран */
export function refreshCharacter() {
  refreshTexts();
  renderCharacter();
}

/* Разделы под экраном героя, по порядку на странице */
const SECTIONS = [
  renderItemProps,
  renderGearTable,
  renderStatWorth,
  renderBestItem,
  renderBestSpecial,
  renderBuilds,
  renderWeapons,
  renderSets,
  renderBossItems,
  renderCompanions,
  renderFiveStats,
  renderSecondaryList,
  renderGrowth,
  renderClassCompare,
  renderRegen,
];

export const renderSections = () => SECTIONS.forEach(f => f());

/* Экран героя: снимок, слоты и панель характеристик */
function renderScreen() {
  recalc();
  $('cimg').src = `img/hero/${CLASSES[hero.cls].looks[heroLook()]}.webp`;
  renderHeroScreen();
  renderStatsPanel();
}

export function renderCharacter() {
  renderScreen();
  renderSections();
  updateStage();
  saveHero();
  refreshTips();
}

/* Первый показ вкладки: разделы ниже экрана героя рисуются после первого кадра, по одному */
export async function openCharacter() {
  renderScreen();
  saveHero();
  await afterFrame();
  for (const f of SECTIONS) {
    f();
    await new Promise(r => setTimeout(r, 0));
  }
}
