/**
 * Порядок характеристик на экране героя: пять основных, запасы и группы из data/stat-groups.js.
 */
export { KINDS, STAT_GROUPS, groupsFor, isKindStat } from '../../data/stat-groups.js';

export const MAIN_STATS = ['str', 'agi', 'int', 'vit', 'spi'];

/* Итоги расчета пишутся заглавными буквами: HP это здоровье, hp - процент к нему */
export const POOL_STATS = ['HP', 'MP'];
