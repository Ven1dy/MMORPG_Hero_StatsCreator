/**
 * Каркас вкладки: порядок разделов на странице.
 */
import { bestItemTemplate } from './features/best-item/template.js';
import { bestSpecialTemplate } from './features/best-special/template.js';
import { bossTemplate } from './features/boss-items/template.js';
import { buildsTemplate } from './features/builds/template.js';
import { linkTemplate } from './features/builds/link-view.js';
import { compareTemplate } from './features/class-compare/template.js';
import { companionsTemplate } from './features/companions/template.js';
import { statsTemplate } from './features/five-stats/template.js';
import { gearTableTemplate } from './features/gear-table/template.js';
import { growthTemplate } from './features/growth/template.js';
import { stageTemplate } from './features/hero-screen/template.js';
import { itemPropsTemplate } from './features/item-props/template.js';
import { questionsTemplate } from './features/open-questions/template.js';
import { regenTemplate } from './features/regen/template.js';
import { secondaryTemplate } from './features/secondary-list/template.js';
import { setsTemplate } from './features/sets/template.js';
import { statWorthTemplate } from './features/stat-worth/template.js';
import { weaponsTemplate } from './features/weapons/template.js';
import { $ } from '../core/dom.js';

export function mountCharacter() {
  $('char').innerHTML = [
    linkTemplate,
    stageTemplate,
    itemPropsTemplate,
    gearTableTemplate,
    statWorthTemplate,
    bestItemTemplate,
    bestSpecialTemplate,
    buildsTemplate,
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
