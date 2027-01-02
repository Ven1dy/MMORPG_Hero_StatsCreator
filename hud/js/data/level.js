/**
 * Опыт: стартовый уровень, сколько опыта нужно до следующего и сколько дают задания и манекены.
 */
export const START_LEVEL = 40;
export const START_EXP = 115200;
export const needFor = level => 180000 + (level - START_LEVEL) * 12000;
export const REWARD = { kill: 1800, main: 24000, side: 12000, daily: 8000 };
