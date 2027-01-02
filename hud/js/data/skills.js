/**
 * Умения мага: время каста и отката в миллисекундах, расход маны, урон и тип попадания.
 * hits - сколько раз проходит урон, step - пауза между попаданиями, delay - задержка до первого попадания, area - урон по всем манекенам круга.
 */
const skill = (name, school, cast, cd, mana, about, more = {}) => ({ name, school, cast, cd, mana, about, ...more });

export const SCHOOLS = {
  fire: { name: 'Вогонь', color: '#FFA052' },
  ice: { name: 'Крига', color: '#86CBF7' },
  bolt: { name: 'Блискавка', color: '#7FA6FF' },
  star: { name: 'Зорі', color: '#C6B2FF' },
  water: { name: 'Вода', color: '#5FD6C8' },
  wind: { name: 'Рух', color: '#DCE6FA' },
};

export const SKILLS = {
  'fireball': skill('Вогняна куля', 'fire', 1100, 0, 210, 'Куля вогню летить у ціль.', { hit: [430, 540], delay: 420 }),
  'ice-spear': skill('Крижаний спис', 'ice', 1400, 0, 240, 'Спис пробиває ціль і розсипається на уламки.', { hit: [500, 610], delay: 340 }),
  'lightning': skill('Блискавка', 'bolt', 0, 10000, 320, 'Розряд б\'є в ціль одразу, без касту.', { hit: [680, 820], delay: 60 }),
  'explosion': skill('Вибух', 'fire', 0, 12000, 360, 'Вибух навколо цілі. Зачіпає всіх, хто поруч.', { hit: [560, 700], delay: 120, area: 0.9 }),
  'fire-rain': skill('Вогняний дощ', 'fire', 1600, 18000, 620, 'Метеори падають у коло й лишають вогонь на землі на 10 с.', { hit: [196, 214], hits: 6, step: 420, delay: 420, area: 9, debuff: 'fire-rain' }),
  'sparks': skill('Сліпучі іскри', 'bolt', 0, 8000, 140, 'Жмут іскор. Тримає три заряди, кожен відновлюється 8 с.', { hit: [88, 112], hits: 3, step: 110, delay: 90, charges: 3 }),
  'star-fall': skill('Падіння зорі', 'star', 2500, 24000, 880, 'Зоря падає в коло і б\'є всіх манекенів у ньому.', { hit: [1900, 2300], delay: 420, area: 9 }),
  'frost': skill('Іній', 'ice', 0, 14000, 300, 'Іній вкриває коло. Якщо коло горить, з\'явиться Туман.', { hit: [260, 330], delay: 200, area: 9, debuff: 'frost' }),
  'ice-prison': skill('Крижаний полон', 'ice', 1500, 20000, 420, 'Ціль замерзає в брилі на 5 с.', { hit: [380, 460], delay: 160, debuff: 'ice-prison' }),
  'whirlpool': skill('Вир', 'water', 0, 22000, 460, 'Вир під ціллю крутиться 3 с і б\'є раз на пів секунди.', { hit: [150, 190], hits: 6, step: 500, delay: 250, debuff: 'whirlpool' }),
  'sleep-dust': skill('Сонний пил', 'star', 1300, 16000, 280, 'Ціль засинає на 6 с.', { delay: 300, debuff: 'sleep-dust' }),
  'drain-mana': skill('Висмоктати ману', 'star', 0, 15000, 0, 'Забирає в цілі 900 мани.', { hit: [120, 160], delay: 300, gain: 900 }),
  'power-surge': skill('Прилив сили', 'star', 0, 45000, 200, 'На 20 с шкода більша на чверть.', { self: true, buff: 'power-surge' }),
  'barrier': skill('Магічний бар\'єр', 'star', 0, 30000, 350, 'Куля захисту навколо героїні на 20 с.', { self: true, buff: 'barrier' }),
  'teleport': skill('Телепорт', 'star', 0, 20000, 260, 'Героїня зникає і з\'являється знову.', { self: true }),
  'dodge': skill('Ухил', 'wind', 0, 9000, 0, 'Швидкий крок убік.', { self: true }),
  'break-free': skill('Звільнитися', 'wind', 0, 40000, 0, 'Знімає всі шкідливі ефекти з героїні.', { self: true }),
  'silence-dome': skill('Купол тиші', 'star', 0, 30000, 400, 'Глушить ворогів на відстані до 12 м.', { range: 12 }),
  'burning-lens': skill('Палюча лінза', 'fire', 2000, 15000, 380, 'Промінь обпікає ціль на відстані до 12 м.', { range: 12 }),
};

/* Ефекти на героїні й на цілі: назва, тривалість у мілісекундах, 0 - без обмеження */
export const EFFECTS = {
  'power-surge': { name: 'Прилив сили', time: 20000 },
  'barrier': { name: 'Магічний бар\'єр', time: 20000 },
  'honey': { name: 'Мед', time: 1800000 },
  'lantern': { name: 'Ліхтар', time: 0 },
  'horse': { name: 'Кінь поруч', time: 0 },
  'wolf': { name: 'Вовк поруч', time: 0 },
  'spirit': { name: 'Дух вогню поруч', time: 0 },
  'heavy-ground': { name: 'Важка земля', time: 6000, bad: true },
  'fire-rain': { name: 'Вогняний дощ', time: 6000, bad: true },
  'ash-curse': { name: 'Прокляття попелу', time: 12000, bad: true },
  'frost': { name: 'Іній', time: 6000, bad: true },
  'ice-prison': { name: 'Крижаний полон', time: 5000, bad: true },
  'whirlpool': { name: 'Вир', time: 3200, bad: true },
  'sleep-dust': { name: 'Сонний пил', time: 6000, bad: true },
};
