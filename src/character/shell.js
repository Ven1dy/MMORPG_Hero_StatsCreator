/**
 * Каркас вкладки: порядок разделов на странице.
 */
import { bossTemplate } from './features/boss-items/template.js';
import { compareTemplate } from './features/class-compare/template.js';
import { companionsTemplate } from './features/companions/template.js';
import { statsTemplate } from './features/five-stats/template.js';
import { growthTemplate } from './features/growth/template.js';
import { stageTemplate } from './features/hero-screen/template.js';
import { questionsTemplate } from './features/open-questions/template.js';
import { regenTemplate } from './features/regen/template.js';
import { secondaryTemplate } from './features/secondary-list/template.js';
import { setsTemplate } from './features/sets/template.js';
import { weaponsTemplate } from './features/weapons/template.js';
import { $ } from '../core/dom.js';

export function mountCharacter() {
  $('char').innerHTML = [
    stageTemplate,
    weaponsTemplate,
    setsTemplate,
    bossTemplate,
    companionsTemplate,
    statsTemplate,
    secondaryTemplate,
    growthTemplate,
    compareTemplate,
    regenTemplate,
    questionsTemplate,
  ].join('');
}
