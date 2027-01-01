/**
 * Разметка арены: бойцы по бокам, холст и кнопки боя.
 */
import { roomPicker } from './room-picker.js';
import { versusButtons } from '../versus/template.js';
import { graphicsPicker } from '../../../core/graphics-picker.js';

export const fighterSlot = i => `<div class="gp dp" id="dp${i}"></div>`;

export const arenaTemplate = `<section class="stage dstage" id="dstage">
    <div class="dgrid">
      <div class="dul">${fighterSlot(0)}</div>
      <div class="dm">
        <h1>Арена</h1>
        <div class="dview" id="dview">
          <canvas id="dcv" role="img" aria-label="Бой двух героев"></canvas>
          <div class="hud" id="hud">
          </div>
          <div class="dcall" id="dcall" aria-live="polite">
          </div>
        </div>
        <div class="dctl">
          <button class="btn main" id="dgo"><span>В бой</span></button>
          <div class="dsp" id="dsp" role="group" aria-label="Скорость боя">
          </div>
          <button class="btn" id="dend"><span>Сразу итог</span></button>
        </div>
        ${versusButtons}
        <div class="dgo2">
          <label class="tg0"><input type="checkbox" id="dsame"><i></i>Одинаковые уровень и шмот</label><a class="btn" href="#shop" id="dshop"><span>Настроить числа</span></a>
          ${roomPicker()}
          ${graphicsPicker()}
        </div>
        <div class="gp ctl" id="dctl2">
          <label for="dlv">Уровень <b id="dlvo"></b></label><input type="range" id="dlv" min="1" max="50">
          <div class="ql">
            <span>Шмот обоих: <b id="dqn"></b></span>
            <div class="iq" id="dq" role="group" aria-label="Качество шмота обоих">
            </div>
          </div>
        </div>
      </div>
      <div class="dr0">${fighterSlot(1)}</div>
    </div>
  </section>`;
