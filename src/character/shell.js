/**
 * Каркас вкладки: порядок разделов на странице.
 */
import { advisorTemplate } from './features/advisor/template.js';
import { buildsTemplate } from './features/builds/template.js';
import { linkTemplate } from './features/builds/link-view.js';
import { catalogTemplate } from './features/catalog/template.js';
import { compareTemplate } from './features/class-compare/template.js';
import { gearTableTemplate } from './features/gear-table/template.js';
import { stageTemplate } from './features/hero-screen/template.js';
import { itemPropsTemplate } from './features/item-props/template.js';
import { questionsTemplate } from './features/open-questions/template.js';
import { secondaryTemplate } from './features/secondary-list/template.js';
import { $ } from '../core/dom.js';

export function mountCharacter() {
  $('char').innerHTML = [
    linkTemplate,
    stageTemplate,
    itemPropsTemplate,
    gearTableTemplate,
    advisorTemplate,
    buildsTemplate,
    catalogTemplate,
    secondaryTemplate,
    compareTemplate,
    questionsTemplate,
  ].join('');
}
