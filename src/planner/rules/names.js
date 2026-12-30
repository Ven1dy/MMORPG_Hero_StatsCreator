/**
 * Выбранные названия ресурса и улучшения.
 */
import { $ } from '../../core/dom.js';
import { CRYSTAL_NAMES, UPGRADE_NAMES } from '../data/names.js';
import { QUESTIONS } from '../data/questions.js';
import { RESOURCES } from '../data/resources.js';
import { answer } from '../state.js';

export const crystalNames = () => CRYSTAL_NAMES[answer('cname')];

export const upgradeNames = () => UPGRADE_NAMES[answer('pname')];

/* Ответы на вопросы меняют названия ресурса и раздела */
export const refreshNames = () => {
  const p = upgradeNames();
  CRYSTAL_NAMES[0][1] = QUESTIONS.find(q => q.id === 'cname').o[0] = 'Кристаллы ' + p[3];
  RESOURCES[3][1] = crystalNames()[0];
  $('upnav').textContent = p[0];
  $('uph').textContent = p[1];
};
