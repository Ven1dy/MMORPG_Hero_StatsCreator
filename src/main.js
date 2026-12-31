/**
 * Точка входа. Порядок запуска важен:
 * арене нужны правила, правилам нужен герой.
 */
import { startBalance } from './balance/start.js';
import { catchBuildLink } from './character/features/builds/link-catch.js';
import { startCharacter } from './character/start.js';
import { bindGraphics } from './core/graphics-picker.js';
import { onFirstShow, openTab } from './core/tabs.js';
import { startDuel } from './duel/start.js';
import { startPlanner } from './planner/start.js';
import { bindItemWindow } from './item3d/window.js';
import { loadStage } from './stage3d/load.js';

/* Ссылка на сборку меняет адрес, поэтому разбирается раньше остальных */
catchBuildLink();

/* Модули 3D загружаются, пока рисуется страница. На других вкладках - в простое, после их собственной загрузки.
   Не загрузились - сцена сообщит об этом сама при показе */
const warm = () => loadStage().catch(() => {});
if (openTab() === 'char') warm();
else addEventListener('load', () => (window.requestIdleCallback ?? setTimeout)(warm));

bindGraphics();
bindItemWindow();
startPlanner();
startCharacter();
startBalance();
onFirstShow('duel', startDuel);
