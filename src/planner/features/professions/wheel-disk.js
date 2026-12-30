/**
 * Неподвижный диск колеса: металл, руны, кольца.
 */
import { RUNES } from '../../../core/runes.js';

export const RING_RADII = [108, 151, 194, 237, 280];

/* Неподвижный диск: рисуется один раз */
export function wheelDisk(cx, cy) {
  let o = `<defs>
      <radialGradient id="wd" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#3f7480"/>
        <stop offset=".45" stop-color="#1d3f48"/>
        <stop offset=".86" stop-color="#0f2429"/>
        <stop offset="1" stop-color="#081417"/>
      </radialGradient>
      <radialGradient id="wo" cx=".36" cy=".3">
        <stop stop-color="#e9fbff"/>
        <stop offset=".28" stop-color="#58b9c8"/>
        <stop offset=".75" stop-color="#103a45"/>
        <stop offset="1" stop-color="#061418"/>
      </radialGradient>
    </defs>
    <ellipse cx="${cx}" cy="${cy + 22}" rx="318" ry="312" fill="#000" opacity=".45"/>
    <circle cx="${cx}" cy="${cy}" r="314" fill="url(#wd)"/>
    <circle cx="${cx}" cy="${cy}" r="307" fill="none" stroke="url(#gold)" stroke-width="15"/>
    <circle cx="${cx}" cy="${cy}" r="315" fill="none" stroke="#1b0f04" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="299" fill="none" stroke="#1b0f04" stroke-width="2.500"/>`;
  for (let i = 0; i < 72; i++)
    o += `<path d="M${cx} ${cy - (i % 9 ? 303 : 301)}V${cy - (i % 9 ? 309 : 312)}" transform="rotate(${i * 5} ${cx} ${cy})" stroke="#4a2f10" stroke-width="${i % 9 ? 1.6 : 3.5}"/>`;
  o += `<g style="transform-origin:${cx}px ${cy}px;animation-duration:140s" class="spin" stroke="#9fe3ee" fill="none" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" opacity=".42">
      ${Array.from({ length: 32 }, (_, i) => `<path d="${RUNES[(i * 7) % RUNES.length]}" transform="rotate(${i * 11.25} ${cx} ${cy}) translate(${cx - 4} ${cy - 289}) scale(1.500)"/>`).join('')}
    </g>`;
  o += `<g fill="none" stroke="#7cc7d3" opacity=".2" stroke-width="1.500">
      ${[0, 30, 60].map(a => `<path d="M${cx} ${cy - 259}L${cx + 259} ${cy}L${cx} ${cy + 259}L${cx - 259} ${cy}z" transform="rotate(${a} ${cx} ${cy})"/>`).join('')}
    </g>`;
  RING_RADII.forEach((r, i) => {
    if (i < 4)
      o += `<circle cx="${cx}" cy="${cy + 1.5}" r="${r}" fill="none" stroke="#8fd0da" stroke-width="1.500" opacity=".28"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#040b0d" stroke-width="2.500" opacity=".75" ${i ? '' : 'stroke-dasharray="6 6"'}/>`;
  });
  return o;
}
