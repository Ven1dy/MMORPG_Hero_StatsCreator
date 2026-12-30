/**
 * Рисунок горы: снежная, вулкан, скала.
 */

/* Гора. t: lava, snow или rock; h - высота */
export const mountain = (t, h) => {
  const b =
    t === 'lava'
      ? ['#8a5f4a', '#4b2a24', '#2f1815']
      : t === 'snow'
        ? ['#c9d3d2', '#7f979d', '#4c666e']
        : ['#c7a56a', '#8a6536', '#5b3e1d'];
  return `<ellipse cx="6" cy="1" rx="52" ry="8" fill="#5b3e1d" opacity=".25"/>
    <path d="M-46 0Q-30-${h * 0.45} -16-${h * 0.62}Q-8-${h * 0.9} 0-${h}Q10-${h * 0.8} 18-${h * 0.55}Q34-${h * 0.3} 48 0z" fill="${b[0]}"/>
    <path d="M0-${h}Q10-${h * 0.8} 18-${h * 0.55}Q34-${h * 0.3} 48 0H6Q14-${h * 0.28} 2-${h * 0.42}Q10-${h * 0.62} 0-${h}z" fill="${b[1]}"/>
    <path d="M10-${h * 0.6}l8 16M14-${h * 0.38}l12 18M8-${h * 0.2}l10 12M-14-${h * 0.5}l-6 14M-24-${h * 0.3}l-6 12" stroke="${b[2]}" stroke-width="1.600" fill="none" opacity=".7"/>
    ${
      t === 'snow'
        ? `<path d="M0-${h}Q-8-${h * 0.88} -14-${h * 0.66}l7 4 5-8 6 9 5-7 7 6Q10-${h * 0.8} 0-${h}z" fill="#fff"/>
          <path d="M0-${h}Q10-${h * 0.8} 16-${h * 0.6}l-7-4-5 7-4-9z" fill="#c4d6dc"/>`
        : ''
    }${
      t === 'lava'
        ? `<ellipse cx="0" cy="-${h - 3}" rx="9" ry="4" fill="#ffd257"/>
          <path d="M-2-${h - 4}Q-10-${h * 0.6} -4-${h * 0.42}T-12-6M3-${h - 4}Q10-${h * 0.7} 6-${h * 0.5}T16-10" stroke="#ff6a1f" stroke-width="4.500" fill="none"/>
          <path d="M-2-${h - 4}Q-10-${h * 0.6} -4-${h * 0.42}T-12-6" stroke="#ffd257" stroke-width="1.600" fill="none"/>
          <path d="M-6-${h + 4}q-14-14 0-24 -10-18 10-24 22-2 18 16 14 14-4 22-4 12-24 10z" fill="#5b4038" opacity=".55"/>`
        : ''
    }
    <path d="M-46 0Q-30-${h * 0.45} -16-${h * 0.62}Q-8-${h * 0.9} 0-${h}Q10-${h * 0.8} 18-${h * 0.55}Q34-${h * 0.3} 48 0" fill="none" stroke="#2f1b0c" stroke-width="2.200" stroke-linejoin="round"/>`;
};
