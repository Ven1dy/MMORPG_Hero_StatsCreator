/**
 * Чтение характеристики для экрана. Ошибка в одной строке не должна прятать остальную панель.
 */
import { explainStat } from '../../rules/explain/index.js';

/* Данные характеристики или null, если расчет такой код не знает */
export function readStat(id) {
  try {
    return explainStat(id) || null;
  } catch (e) {
    console.error(`Характеристика ${id} не показана:`, e);
    return null;
  }
}
