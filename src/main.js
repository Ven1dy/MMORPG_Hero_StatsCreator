/**
 * Точка входа. Порядок запуска важен:
 * арене нужны правила, правилам нужен герой.
 */
import { startBalance } from './balance/start.js';
import { startCharacter } from './character/start.js';
import { startDuel } from './duel/start.js';
import { startPlanner } from './planner/start.js';

startPlanner();
startCharacter();
startBalance();
startDuel();
