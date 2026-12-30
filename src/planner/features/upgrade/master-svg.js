/**
 * Рисунок мастера у алтаря.
 */

/* Мастер у алтаря. --tc - цвет выбранного качества */
export const masterSvg = `<svg class="n" viewBox="0 0 360 460" role="img" aria-label="Мастер у алтаря">
    <defs>
      <linearGradient id="nbg" x2="0" y2="1">
        <stop stop-color="#08161b"/>
        <stop offset="1" stop-color="#1d4350"/>
      </linearGradient>
      <radialGradient id="ngl">
        <stop style="stop-color:var(--tc)" stop-opacity=".75"/>
        <stop offset="1" style="stop-color:var(--tc)" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="nst" x2="0" y2="1">
        <stop stop-color="#6d959e"/>
        <stop offset=".4" stop-color="#34565f"/>
        <stop offset="1" stop-color="#10252b"/>
      </linearGradient>
    </defs>
    <path d="M8 452V150Q8 6 180 6T352 150V452z" fill="url(#gold)" stroke="#1b0f04" stroke-width="2"/>
    <path d="M21 452V152Q21 19 180 19T339 152V452z" fill="url(#nbg)" stroke="#1b0f04" stroke-width="2"/>
    <circle cx="180" cy="150" r="112" fill="none" style="stroke:var(--tc)" stroke-width="2" opacity=".5"/>
    <circle cx="180" cy="150" r="100" fill="none" style="stroke:var(--tc)" stroke-width="7" stroke-dasharray="3 14" opacity=".55"/>
    <ellipse cx="180" cy="290" rx="158" ry="150" fill="url(#ngl)"/>
    <g filter="url(#vol)">
      <path d="M122 178Q58 196 44 296L34 400H326L316 296Q302 196 238 178z" fill="#5a2a4e"/>
      <path d="M180 178h58q64 18 78 118l10 104H180z" fill="#3d1a38"/>
    </g>
    <g filter="url(#vol)">
      <path d="M180 40Q112 46 106 134Q104 182 124 206Q152 222 180 222T236 206Q256 182 254 134Q248 46 180 40z" fill="#6d3560"/>
    </g>
    <path d="M180 70Q134 76 132 142Q132 180 146 196H214Q228 180 228 142Q226 76 180 70z" fill="#160a14"/>
    <path d="M180 92Q148 96 148 138Q150 172 180 184Q210 172 212 138Q212 96 180 92z" fill="#c4936f"/>
    <path d="M180 92Q212 96 212 138Q210 172 180 184z" fill="#7c4f38" opacity=".55"/>
    <path d="M148 118Q180 84 212 118Q212 84 180 80Q148 84 148 118z" fill="#160a14" opacity=".6"/>
    <path d="M154 124l19 5M206 124l-19 5" stroke="#e9e2d4" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="165" cy="136" rx="5" ry="3.500" style="fill:var(--tc)"/>
    <ellipse cx="195" cy="136" rx="5" ry="3.500" style="fill:var(--tc)"/>
    <path d="M180 132l-5 19h10z" fill="#a87252"/>
    <g filter="url(#vol)">
      <path d="M147 148Q160 162 180 156Q200 162 213 148Q222 196 200 228Q190 246 180 258Q170 246 160 228Q138 196 147 148z" fill="#e9e2d4"/>
    </g>
    <path d="M167 166q13 7 26 0" stroke="#7a4a3a" stroke-width="3.500" fill="none" stroke-linecap="round"/>
    <path d="M164 184q4 28 14 50M196 184q-4 28-14 50M180 178v64" stroke="#a79f90" stroke-width="2" fill="none"/>
    <path d="M118 60l62-32 62 32-8 12q-54-22-108 0z" fill="url(#gold)" stroke="#1b0f04" stroke-width="1.500"/>
    <path d="M180 34l11 15-11 17-11-17z" style="fill:var(--tc)" stroke="#1b0f04" stroke-width="1.500"/>
    <g filter="url(#vol)">
      <path d="M64 214Q30 262 44 322Q74 352 116 330L122 298Q92 292 96 236z" fill="#7a3d6b"/>
      <path d="M296 214Q330 262 316 322Q286 352 244 330L238 298Q268 292 264 236z" fill="#5a2a4e"/>
    </g>
    <path d="M112 294l14 4-6 38-14-5zM248 294l-14 4 6 38 14-5z" fill="url(#gold)" stroke="#1b0f04"/>
    <path d="M120 304q18-6 28 4l-3 5 5 5-6 4 2 6q-14 8-30 1zM240 304q-18-6-28 4l3 5-5 5 6 4-2 6q14 8 30 1z" fill="#c4936f" stroke="#5a3524" stroke-width="1.500"/>
    <path d="M62 398H298L314 454H46z" fill="url(#nst)" stroke="#071013" stroke-width="2"/>
    <path d="M46 384H314V402H46z" fill="url(#gold)" stroke="#1b0f04" stroke-width="2"/>
    <ellipse cx="180" cy="385" rx="124" ry="13" fill="#0b1a1f" stroke="#1b0f04" stroke-width="2"/>
    <ellipse cx="180" cy="385" rx="100" ry="8" fill="none" style="stroke:var(--tc)" stroke-width="3"/>
    <g fill="none" style="stroke:var(--tc)" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">
      <path d="M96 416v24M96 418l11 7-11 7M134 440v-24l12 11v13M180 414l9 13-9 13-9-13zM214 440v-24M214 420l12 9M214 430l12 9M256 416l12 12-12 12"/>
    </g>
    <g class="bob">
      <path d="M62 118l13 24-13 36-13-36z" style="fill:var(--tc)"/>
      <path d="M62 118l13 24-13 36z" fill="#000" opacity=".3"/>
      <path d="M62 118l-13 24 13 4z" fill="#fff" opacity=".55"/>
    </g>
    <g class="bob" style="animation-delay:-2s">
      <path d="M298 104l14 26-14 40-14-40z" style="fill:var(--tc)"/>
      <path d="M298 104l14 26-14 40z" fill="#000" opacity=".3"/>
      <path d="M298 104l-14 26 14 4z" fill="#fff" opacity=".55"/>
    </g>
  </svg>`;
