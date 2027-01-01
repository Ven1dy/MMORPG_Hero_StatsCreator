/**
 * Журнал добычи: последние шесть строк.
 */
import { state } from './state.js';

/* Строка в журнал добычи */
export const addLog = t => {
  state.log.unshift(t);
  state.log.length = Math.min(state.log.length, 6);
};
