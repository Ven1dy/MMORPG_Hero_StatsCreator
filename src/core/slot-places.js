/**
 * Места слотов вокруг героя: одни и те же на вкладке «Герой» и в планировщике. Тем же порядком идут кнопки и строки слотов.
 */

/* Слева и справа сверху вниз, под героем слева направо */
export const SLOT_PLACES = {
  left: ['head', 'shoulders', 'chest', 'bracers', 'hands', 'legs', 'feet'],
  right: ['wings', 'cloak', 'back', 'belt', 'weapon', 'off', 'spirit'],
  bottom: ['neck', 'ear1', 'ear2', 'ring1', 'ring2', 'pet', 'mount'],
};

const ORDER = Object.values(SLOT_PLACES).flat();

/* Список list в порядке мест. slotOf - слот элемента, если это не сам слот */
export const byPlace = (list, slotOf = x => x) =>
  [...list].sort((a, b) => ORDER.indexOf(slotOf(a)) - ORDER.indexOf(slotOf(b)));
