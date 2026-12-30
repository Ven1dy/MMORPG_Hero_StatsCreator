/**
 * Каркас: порядок разделов.
 */
import { $ } from '../core/dom.js';
import { decisionsTemplate } from './features/decisions/template.js';
import { gearTemplate } from './features/gear/template.js';
import { heroTemplate } from './features/hero/template.js';
import { professionsTemplate } from './features/professions/template.js';
import { questionsTemplate } from './features/questions/template.js';
import { roadTemplate } from './features/road/template.js';
import { simulatorTemplate } from './features/simulator/template.js';
import { sourcesTemplate } from './features/sources/template.js';
import { upgradeTemplate } from './features/upgrade/template.js';

/* Порядок разделов на странице */
export function mountPlanner() {
  $('planner').innerHTML = [
    heroTemplate,
    sourcesTemplate,
    roadTemplate,
    simulatorTemplate,
    gearTemplate,
    upgradeTemplate,
    professionsTemplate,
    decisionsTemplate,
    questionsTemplate,
  ].join('');
}
