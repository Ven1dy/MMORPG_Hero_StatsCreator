/**
 * Журнал симулятора: последние шесть строк.
 */
import { state } from './state.js';

/* Строка в журнал симулятора */
export const addLog = t => {
  state.log.unshift(t);
  state.log.length = Math.min(state.log.length, 6);
};
