/**
 * Прочность: запас растет с уровнем и качеством, починка дорожает.
 */
import { qualityMultiplier } from './quality.js';

/* прочность: -10 за каждую смерть; запас растет с уровнем и рангом, починка дорожает */
export const maxDurability = (l, q) => Math.round((40 + l + q * 10) / 10) * 10;

export const repairCost = (l, q, w) => Math.max(1, Math.round((2 + l * 0.5) * qualityMultiplier(q) * w));
