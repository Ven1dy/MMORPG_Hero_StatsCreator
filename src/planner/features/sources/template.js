/**
 * Разметка таблицы «Где какое качество падает» и сцены мировых боссов.
 */

export const sourcesTemplate = `<div id="src">
        <div class="mhead">
          <p class="src-key small"><span>правило из идеи</span><span class="draft">черновик, нужно утвердить</span><span class="later">откроется позже</span></p>
          <div class="ladder" id="ladder">
          </div>
          <span id="mxlv"></span>
        </div>
        <div class="mx" id="mx">
        </div>
        <div id="srcinfo" class="stk" aria-live="polite">
        </div>
        <button class="btn src-back" id="srcback" data-src="dun">К таблице качеств</button>
      </div>`;

export const foesTemplate = `<div class="foes" id="foes">
        <div class="foe-tabs" id="foetabs" role="group" aria-label="Мировые боссы">
        </div>
        <div class="foe-view" id="foeview" role="img">
          <img alt="" width="1040" height="616" loading="lazy" decoding="async">
          <canvas></canvas>
        </div>
        <div class="foe-card" id="foecard" aria-live="polite">
        </div>
        <div class="foe-odds" id="foeodds">
        </div>
        <dl class="foe-loot" id="foeloot">
        </dl>
        <dl class="foe-loot" id="foearms">
        </dl>
      </div>`;
