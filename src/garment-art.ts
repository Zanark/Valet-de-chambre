import type { Garment } from './wardrobe';

export function garmentIllustration(garment: Garment): string {
  const top = garment.category === 'top';
  const stitch = ['charcoal', 'black', 'brown'].includes(garment.family) ? '#eee9df' : '#292b2c';
  const outline = top
    ? garment.model === 'short-sleeve'
      ? 'M134 72Q180 104 226 72L266 90 318 190 270 216 245 177V404Q180 418 115 404V177L90 216 42 190 94 90Z'
      : 'M134 72Q180 104 226 72L260 89 316 337 278 347 245 195V404Q180 418 115 404V195L82 347 44 337 100 89Z'
    : 'M95 45H265L277 200 266 430 194 431 180 213 166 431 94 430 83 200Z';
  const texture = garment.texture === 'waffle'
    ? '<path d="M0 0H10V10H0Z" fill="none" stroke="#fff" stroke-opacity=".22"/><path d="M2 2H8V8H2Z" fill="none" stroke="#111" stroke-opacity=".12"/>'
    : garment.texture === 'vertical-rib'
      ? '<path d="M2 0V10" stroke="#fff" stroke-opacity=".4"/><path d="M5 0V10" stroke="#111" stroke-opacity=".15"/>'
      : '';
  const seams = top
    ? `<path d="M137 79Q180 117 223 79M116 392Q180 406 244 392" fill="none"/>
      ${garment.model === 'short-sleeve'
        ? '<path d="M49 182 94 207M266 207 311 182" fill="none"/>'
        : '<path d="M46 326 84 336M276 336 314 326" fill="none"/>'}
      ${garment.neckline === 'henley'
        ? '<path d="M174 100V163H186V100" fill="none"/><g fill="#e5d8c4" stroke="none"><circle cx="180" cy="115" r="2"/><circle cx="180" cy="133" r="2"/><circle cx="180" cy="151" r="2"/></g>'
        : garment.model === 'short-sleeve' && garment.texture === 'waffle'
          ? '<path d="M169 110 180 125 191 110M169 116 180 131 191 116" fill="none"/>'
          : ''}`
    : `<path d="M96 62H264M180 63V178M106 88 94 158M254 88 266 158M98 418H165M195 418H262M109 46V68M142 46V68M218 46V68M251 46V68" fill="none"/>
      ${garment.model === 'cargo'
        ? '<path d="M97 240H149V313H98M263 240H211V313H262M98 260H149M211 260H262" fill="none"/>'
        : '<path d="M109 80Q125 114 154 114M251 80Q235 114 206 114M172 70V170Q172 183 180 183" fill="none"/>'}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="0 0 360 480">
    <rect width="360" height="480" fill="#eee9df"/>
    ${texture ? `<defs><pattern id="fabric" width="10" height="10" patternUnits="userSpaceOnUse">${texture}</pattern></defs>` : ''}
    <path d="${outline}" fill="${garment.color}" stroke="#292b2c" stroke-opacity=".55" stroke-width="2.5" stroke-linejoin="round"/>
    ${texture ? `<path d="${outline}" fill="url(#fabric)"/>` : ''}
    <g stroke="${stitch}" stroke-opacity=".45" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${seams}</g>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
