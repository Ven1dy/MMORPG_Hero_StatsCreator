/**
 * Что у бойцов по умолчанию: спутники класса и оружие, которое один на один не помогает.
 */

export const DEFAULT_COMPANIONS = {
  w: { wings: 4, pet: 0, mount: 0, spirit: 0 },
  a: { wings: 2, pet: 1, mount: 3, spirit: 2 },
  m: { wings: 3, pet: 4, mount: 2, spirit: 1 },
};

/* фишки против толпы: один на один от них нет толка */
export const CROWD_WEAPONS = { w: [2], a: [2], m: [0, 1, 3] };
