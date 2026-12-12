// creature-art.js — original SVG creatures drawn in code: every foe shape, plus the Lantern Keeper.
function creaturePalette(hue) {
  return {
    body: `hsl(${hue} 55% 34%)`, dark: `hsl(${hue} 60% 20%)`,
    light: `hsl(${hue} 80% 62%)`, glow: `hsl(${(hue + 40) % 360} 95% 68%)`,
  };
}

export function creatureSvg(shape, hue, seed = 1) {
  const p = creaturePalette(hue);
  const eye = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#fff8e6"/><circle cx="${x}" cy="${y}" r="${r}" fill="#1a1226"/><circle cx="${x + 2}" cy="${y - 2}" r="${r * 0.35}" fill="#fff"/>`;
  const teeth = (x, y, n, w) => Array.from({ length: n }, (_, i) =>
    `<path d="M${x + i * w} ${y} l${w / 2} 13 l${w / 2} -13 Z" fill="#fff3d6"/>`).join('');
  const bodies = {
    beast: `<path d="M30 150 Q25 80 80 62 L95 30 L112 58 Q160 48 178 88 Q196 130 182 156 L150 156 L144 128 L66 128 L58 156 Z" fill="${p.body}"/><path d="M52 66 L38 26 L76 50 Z M150 58 L172 22 L176 64 Z" fill="${p.dark}"/>${eye(82, 92)}${eye(132, 92)}<path d="M78 122 Q107 140 140 120 L132 136 Q107 148 86 136 Z" fill="${p.dark}"/>${teeth(88, 126, 4, 12)}`,
    tentacle: `<path d="M105 22 Q160 30 158 92 Q156 132 128 142 L132 178 Q118 188 108 172 L102 146 L92 180 Q78 186 72 168 L78 140 Q50 128 52 88 Q54 32 105 22Z" fill="${p.body}"/><path d="M70 150 Q58 176 44 182 M140 148 Q154 172 168 176" stroke="${p.light}" stroke-width="9" fill="none" stroke-linecap="round"/>${eye(84, 82, 8)}${eye(128, 82, 8)}<ellipse cx="106" cy="116" rx="17" ry="11" fill="${p.dark}"/>${teeth(94, 110, 3, 9)}`,
    winged: `<path d="M100 70 Q40 18 12 44 Q34 62 26 86 Q52 82 62 104 Q84 96 100 104 Q118 96 140 104 Q152 80 178 86 Q168 60 192 44 Q162 16 104 70Z" fill="${p.dark}"/><ellipse cx="102" cy="112" rx="34" ry="46" fill="${p.body}"/><path d="M88 148 L78 184 M116 148 L126 184" stroke="${p.light}" stroke-width="7" stroke-linecap="round"/>${eye(88, 100)}${eye(118, 100)}<path d="M94 118 L112 118 L103 134 Z" fill="${p.glow}"/>`,
    crab: `<ellipse cx="104" cy="118" rx="62" ry="44" fill="${p.body}"/><path d="M48 96 Q8 78 16 44 Q44 30 58 62 Q70 84 48 96Z M160 96 Q200 78 192 44 Q164 30 150 62 Q138 84 160 96Z" fill="${p.dark}"/><path d="M52 148 L24 178 M74 158 L58 188 M156 148 L184 178 M134 158 L150 188" stroke="${p.dark}" stroke-width="10" stroke-linecap="round"/><path d="M84 82 L78 52 M124 82 L130 52" stroke="${p.light}" stroke-width="6"/>${eye(78, 48)}${eye(130, 48)}<path d="M76 126 Q104 142 132 126" stroke="${p.dark}" stroke-width="7" fill="none" stroke-linecap="round"/>${teeth(86, 130, 3, 12)}`,
    bell: `<path d="M104 18 Q152 30 150 96 L162 140 L46 140 L58 96 Q56 30 104 18Z" fill="${p.body}"/><rect x="40" y="138" width="128" height="14" rx="7" fill="${p.dark}"/><circle cx="104" cy="168" r="15" fill="${p.glow}"/><path d="M70 52 Q104 38 138 52" stroke="${p.light}" stroke-width="7" fill="none"/>${eye(82, 92)}${eye(126, 92)}<path d="M84 120 Q104 108 124 120" stroke="${p.dark}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    wraith: `<path d="M104 16 Q156 24 152 92 L160 176 L132 150 L112 182 L94 150 L72 180 L54 148 L56 90 Q52 26 104 16Z" fill="${p.body}" opacity="0.94"/><path d="M60 96 Q30 110 22 140 M148 96 Q178 110 186 140" stroke="${p.light}" stroke-width="11" fill="none" stroke-linecap="round"/>${eye(84, 78, 8)}${eye(124, 78, 8)}<ellipse cx="104" cy="116" rx="13" ry="19" fill="#140d24"/>`,
    knight: `<path d="M104 14 L146 34 L142 96 L128 178 L82 178 L66 96 L62 34 Z" fill="${p.body}"/><path d="M104 14 L104 178" stroke="${p.dark}" stroke-width="6"/><path d="M62 34 L20 66 L44 92 L64 74 M146 34 L188 66 L164 92 L144 74" fill="${p.dark}"/><rect x="76" y="58" width="56" height="13" rx="6" fill="#140d24"/><circle cx="92" cy="64" r="4" fill="${p.glow}"/><circle cx="116" cy="64" r="4" fill="${p.glow}"/><path d="M104 14 Q140 -8 168 10 Q132 16 112 30Z" fill="${p.glow}"/><circle cx="104" cy="112" r="17" fill="${p.light}"/><path d="M104 98 L112 112 L104 126 L96 112Z" fill="${p.dark}"/>`,
    serpent: `<path d="M36 178 Q30 128 84 122 Q150 116 140 74 Q134 42 96 40 Q64 38 58 66" fill="none" stroke="${p.body}" stroke-width="34" stroke-linecap="round"/><path d="M36 178 Q30 128 84 122 Q150 116 140 74" fill="none" stroke="${p.light}" stroke-width="9" stroke-linecap="round" stroke-dasharray="4 22"/><ellipse cx="66" cy="58" rx="38" ry="30" fill="${p.body}"/><path d="M44 36 L30 8 L58 26 M88 34 L96 4 L108 32" fill="${p.dark}"/>${eye(54, 52)}${eye(84, 50)}<path d="M36 74 Q66 92 98 72 L90 88 Q64 98 44 88Z" fill="${p.dark}"/>${teeth(48, 78, 4, 11)}<path d="M104 78 Q128 84 140 74" stroke="#ff5d73" stroke-width="5" fill="none"/>`,
    jelly: `<path d="M104 14 Q162 24 158 88 Q104 108 50 88 Q46 24 104 14Z" fill="${p.body}" opacity="0.92"/><path d="M66 96 Q58 140 70 178 M92 102 Q88 146 96 184 M118 102 Q124 146 116 184 M142 94 Q152 136 140 172" stroke="${p.light}" stroke-width="8" fill="none" stroke-linecap="round"/>${eye(84, 62)}${eye(124, 62)}<ellipse cx="104" cy="84" rx="10" ry="7" fill="${p.dark}"/><circle cx="76" cy="40" r="6" fill="${p.glow}"/><circle cx="128" cy="34" r="5" fill="${p.glow}"/>`,
    cultist: `<path d="M104 10 Q148 22 146 84 L158 182 L50 182 L62 84 Q60 22 104 10Z" fill="${p.dark}"/><ellipse cx="104" cy="66" rx="30" ry="36" fill="${p.body}"/>${eye(92, 62, 5)}${eye(116, 62, 5)}<path d="M92 88 Q104 96 116 88" stroke="${p.glow}" stroke-width="5" fill="none"/><path d="M150 96 L176 60" stroke="${p.light}" stroke-width="7" stroke-linecap="round"/><circle cx="180" cy="52" r="14" fill="${p.glow}"/><circle cx="180" cy="52" r="22" fill="${p.glow}" opacity="0.25"/>`,
    golem: `<path d="M58 62 L150 62 L166 182 L42 182 Z" fill="${p.body}"/><rect x="72" y="16" width="64" height="52" rx="10" fill="${p.dark}"/>${eye(90, 42, 6)}${eye(118, 42, 6)}<path d="M84 58 L124 58" stroke="${p.glow}" stroke-width="6"/><path d="M58 78 L18 128 L38 148 L64 116 M150 78 L190 128 L170 148 L144 116" fill="${p.dark}"/><path d="M76 96 L96 122 L84 150 M128 92 L112 124 L130 156" stroke="${p.light}" stroke-width="5" fill="none"/><circle cx="104" cy="112" r="13" fill="${p.glow}"/>`,
    eye: `<path d="M104 8 L124 52 L168 34 L150 78 L196 84 L158 112 L188 146 L140 142 L146 190 L112 156 L88 194 L76 150 L34 168 L52 124 L10 104 L54 88 L30 48 L76 60 Z" fill="${p.dark}"/><circle cx="104" cy="102" r="58" fill="${p.body}"/><circle cx="104" cy="102" r="40" fill="#fff6df"/><circle cx="104" cy="102" r="22" fill="${p.glow}"/><circle cx="104" cy="102" r="10" fill="#140d24"/><circle cx="112" cy="92" r="5" fill="#fff"/>`,
  };
  const body = bodies[shape] || bodies.beast;
  return `<svg viewBox="0 0 208 200" class="creature-svg" aria-hidden="true"><ellipse cx="104" cy="188" rx="72" ry="10" fill="rgba(0,0,0,.38)"/>${body}</svg>`;
}

export function keeperSvg() {
  return `<svg viewBox="0 0 208 200" class="creature-svg keeper-svg" aria-hidden="true">
    <ellipse cx="104" cy="188" rx="62" ry="10" fill="rgba(0,0,0,.4)"/>
    <path d="M104 30 Q142 42 140 96 L150 184 L58 184 L68 96 Q66 42 104 30Z" fill="#274b63"/>
    <path d="M104 30 Q142 42 140 96 L146 150 L104 132 L62 150 L68 96 Q66 42 104 30Z" fill="#35647f"/>
    <ellipse cx="104" cy="66" rx="27" ry="32" fill="#f2c79b"/>
    <path d="M74 58 Q78 24 104 22 Q132 24 134 58 Q118 44 104 46 Q88 44 74 58Z" fill="#5b3a29"/>
    <circle cx="94" cy="66" r="4" fill="#241a2e"/><circle cx="114" cy="66" r="4" fill="#241a2e"/>
    <path d="M95 82 Q104 88 113 82" stroke="#8a5a3b" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M136 100 L168 118" stroke="#f2c79b" stroke-width="11" stroke-linecap="round"/>
    <circle cx="176" cy="128" r="30" fill="#ffd166" opacity="0.28"/>
    <rect x="162" y="106" width="28" height="40" rx="7" fill="#3a2c1c"/>
    <rect x="167" y="112" width="18" height="28" rx="5" fill="#ffd166"/>
    <path d="M176 118 Q186 130 176 140 Q166 130 176 118Z" fill="#fff3c4"/>
    <path d="M70 104 L46 138" stroke="#f2c79b" stroke-width="11" stroke-linecap="round"/>
    <path d="M82 184 L88 150 M126 184 L120 150" stroke="#1d3547" stroke-width="13" stroke-linecap="round"/>
  </svg>`;
}
