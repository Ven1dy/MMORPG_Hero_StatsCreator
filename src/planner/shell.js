/**
 * Каркас: порядок разделов.
 */
import { $ } from '../core/dom.js';
import { professionsTemplate } from './features/professions/template.js';
import { progressTemplate } from './features/progress/template.js';
import { simulatorTemplate } from './features/simulator/template.js';

/* Порядок разделов на странице */
export function mountPlanner() {
  $('planner').innerHTML = [
    progressTemplate,
    simulatorTemplate,
    professionsTemplate,
  ].join('');
}
