/**
 * Сборка списка полей при запуске.
 */
import { FIELDS, FIELD_BY_ID } from './fields.js';
import { addBaseFields } from './groups/base.js';
import { addBossFields } from './groups/bosses.js';
import { addClassFields } from './groups/classes.js';
import { addSecondaryFields } from './groups/secondary.js';
import { addSetFields } from './groups/sets.js';
import { addSkillFields } from './groups/skills.js';
import { addSlotFields } from './groups/slots.js';
import { addSpecialFields } from './groups/specials.js';
import { addWeaponFields } from './groups/weapons.js';

/* Собрать все поля. Порядок вызовов - порядок карточек в поиске. Исходное значение запоминается здесь же */
export function registerFields() {
  addBaseFields();
  addClassFields();
  addSkillFields();
  addSecondaryFields();
  addSlotFields();
  addWeaponFields();
  addSetFields();
  addBossFields();
  addSpecialFields();
  for (const p of FIELDS) {
    p.def = p.get();
    /* целые шаги у счетчиков «каждый какой» */
    if (/какой|какое|раз$/.test(p.n) && p.u === '') p.int = 1;
    FIELD_BY_ID[p.id] = p;
  }
}
