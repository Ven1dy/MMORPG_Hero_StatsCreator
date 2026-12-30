/**
 * Запуск вкладки «Герой».
 */
import { bindCharacterEvents } from './actions.js';
import { renderCharacter } from './render.js';
import { routeCharacter } from './route.js';
import { refreshTexts } from './rules/effect-texts.js';
import { mountCharacter } from './shell.js';

/* Порядок важен: сначала тексты и разметка, потом события, потом первая отрисовка */
export function startCharacter() {
  refreshTexts();
  mountCharacter();
  bindCharacterEvents();
  addEventListener('hashchange', routeCharacter);
  renderCharacter();
  routeCharacter();
}
