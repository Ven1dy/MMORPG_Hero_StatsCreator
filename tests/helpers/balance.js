/**
 * Правки мастерской в тестах: поля собраны один раз, правки действуют только внутри проверки.
 */
import './browser.js';
import { FIELDS } from '../../src/balance/fields.js';
import { setOverrides } from '../../src/balance/overrides.js';
import { registerFields } from '../../src/balance/register.js';

if (!FIELDS.length) registerFields();

/* Выполнить check с правками вида { 'w.dmg': 120 }, затем вернуть исходные числа */
export function withOverrides(overrides, check) {
  setOverrides(overrides, 1);
  try {
    return check();
  } finally {
    setOverrides({}, 1);
  }
}
