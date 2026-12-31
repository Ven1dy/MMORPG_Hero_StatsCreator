/**
 * Фоновый поток боев. Первое сообщение - { build, overrides }: сборка и правки чисел из мастерской, остальные - задания.
 */
import { writeToGame } from '../../../balance/overrides.js';
import { registerFields } from '../../../balance/register.js';
import { makeSides, playFights } from '../../rules/best-special/fights.js';

let sides = null;

onmessage = ({ data }) => {
  if (!data.build) return postMessage(playFights(sides, data));
  registerFields();
  writeToGame(data.overrides);
  sides = makeSides(data.build);
};
