// Shared pigments and brushwork for every painting in this repo.
// "day" is bharni: filled colour with black ink, for GitHub's light theme.
// "night" is aripan: rice-paste white line on a dark floor, for the dark theme.
export const themes = {
  day: {
    ink: '#1b1720', ground: '#ffffff',
    red: '#c8283c', orange: '#e8871e', yellow: '#f5c84c', green: '#2f7d4f', blue: '#2c4a9a',
    levels: ['#ffffff', '#f8d877', '#ee9a2e', '#cf3340', '#6d1746'],
  },
  night: {
    ink: '#f3ece0', ground: '#0d1117',
    red: '#c8374a', orange: '#d97a1c', yellow: '#e9b93f', green: '#2f7d4f', blue: '#3a5bb5',
    levels: ['#0d1117', '#6d1f45', '#c23345', '#e88a2a', '#ffd766'],
  },
};

export const n = (v) => String(Math.round(v * 10) / 10);
export const range = (count) => Array.from({ length: count }, (_, i) => i);
export const polar = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

export const line = (d, c, w = 2) =>
  `<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const shape = (d, fill, c, w = 2) =>
  `<path d="${d}" fill="${fill}" stroke="${c.ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
export const circle = (x, y, r, fill, c, w = 2) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${c.ink}" stroke-width="${w}"/>`;

// A petal or leaf: base point, length, half-width, direction in degrees.
export function petal(x, y, len, half, deg, fill, c, w = 2) {
  const d = `M0 0C${n(len * 0.3)} ${n(-half * 1.3)} ${n(len * 0.75)} ${n(-half)} ${n(len)} 0C${n(len * 0.75)} ${n(half)} ${n(len * 0.3)} ${n(half * 1.3)} 0 0Z`;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(deg)})">${shape(d, fill, c, w)}${line(`M${n(len * 0.18)} 0H${n(len * 0.72)}`, c, 1.2)}</g>`;
}

// Side view of a lotus, sitting on (x, y). open runs from 0 (bud) to 1 (full bloom).
export function lotus(x, y, s, fill, c, open = 1) {
  const spread = (a) => -90 + (a + 90) * (0.2 + 0.8 * open);
  const back = [-158, -22, -136, -44].map((a) => petal(x, y, 40 * s, 9 * s, spread(a), c.yellow, c, 1.6));
  const front = [-115, -65, -90].map((a) => petal(x, y, 46 * s, 11 * s, spread(a), fill, c, 1.8));
  return back.join('') + front.join('') +
    shape(`M${n(x - 17 * s)} ${n(y - 3 * s)}Q${n(x)} ${n(y + 13 * s)} ${n(x + 17 * s)} ${n(y - 3 * s)}Q${n(x)} ${n(y + 2 * s)} ${n(x - 17 * s)} ${n(y - 3 * s)}Z`, c.green, c, 1.6);
}

// A small fish facing right (or left, with flip).
export function fish(x, y, s, fill, c, { flip = false, ghost = false } = {}) {
  const dash = ghost ? ' stroke-dasharray="5 6"' : '';
  const f = ghost ? 'none' : fill;
  const scales = ghost ? '' : range(5).map((i) => {
    const px = -26 + i * 11, h = 17 - Math.abs(i - 2.6) * 3;
    return line(`M${px} ${n(-h)}Q${px + 9} 0 ${px} ${n(h)}`, c, 1.4);
  }).join('');
  const eye = ghost ? '' : circle(36, -4, 6, c.ground, c, 1.6) + `<circle cx="37" cy="-4" r="2.4" fill="${c.ink}"/>`;
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${flip ? -s : s} ${s})"${dash}>` +
    shape('M-38 0L-66 -21Q-57 0 -66 21Z', ghost ? 'none' : c.yellow, c, 2) +
    shape('M-42 0C-22 -32 26 -32 56 0C26 32 -22 32 -42 0Z', f, c, 2) +
    scales + (ghost ? '' : line('M26 -19Q34 0 26 19', c, 2)) + eye + '</g>';
}

// The signature Mithila contour: two ink lines with fine hatching between them.
// Drawn under a silhouette, so only the part outside it shows.
export function contour(paths, c, band = 9) {
  const layer = (colour, w, extra = '') => paths.map((d) =>
    `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round"${extra}/>`).join('');
  return layer(c.ink, band * 2 + 4) + layer(c.ground, band * 2) + layer(c.ink, band * 2, ' stroke-dasharray="1.3 5.2"');
}

// Filler for idle space: a three-leaf sprig, or a dotted flower.
export const sprig = (x, y, deg, c, fill = c.green) =>
  [-38, 0, 38].map((a) => petal(x, y, a ? 17 : 22, 4.5, deg + a, fill, c, 1.3)).join('');
export const flower = (x, y, fill, c, r = 5) =>
  range(8).map((i) => polar(x, y, r * 2, i * 45)).map(([a, b]) => circle(a, b, r * 0.62, fill, c, 1.2)).join('') + circle(x, y, r, c.yellow, c, 1.3);
export const sun = (x, y, r, c) =>
  range(16).map((i) => petal(...polar(x, y, r + 1, i * 22.5), i % 2 ? r * 0.55 : r * 0.85, r * 0.17, i * 22.5, i % 2 ? c.yellow : c.red, c, 1.3)).join('') +
  circle(x, y, r, c.orange, c, 2.2) + circle(x, y, r * 0.62, c.yellow, c, 1.5) + circle(x, y, r * 0.2, c.red, c, 1.3);

// Rows of water: repeated short arcs, the way a pond is hatched.
export function water(x0, x1, y, rows, c, step = 28) {
  return range(rows).map((r) => {
    let d = '';
    for (let x = x0 + (r % 2) * (step / 2); x + step <= x1 + 0.1; x += step) d += `M${n(x)} ${n(y + r * 11)}q${step / 2} -9 ${step} 0`;
    return `<path d="${d}" fill="none" stroke="${r % 2 ? c.ink : c.blue}" stroke-width="${r % 2 ? 1.3 : 2.4}" stroke-linecap="round"/>`;
  }).join('');
}

// Double-ruled border filled with alternating triangles.
export function border(w, h, band, c) {
  const o = 3, i = o + band;
  const tri = (len, put) => {
    const count = Math.round(len / (band * 1.5)), step = len / count;
    return range(count).map((k) => shape(put(k * step, step), [c.red, c.yellow, c.green, c.yellow][k % 4], c, 1.2)).join('');
  };
  const W = w - 2 * i, H = h - 2 * i;
  return tri(W, (p, s) => `M${n(i + p)} ${i}L${n(i + p + s / 2)} ${o}L${n(i + p + s)} ${i}Z`) +
    tri(W, (p, s) => `M${n(i + p)} ${h - i}L${n(i + p + s / 2)} ${h - o}L${n(i + p + s)} ${h - i}Z`) +
    tri(H, (p, s) => `M${i} ${n(i + p)}L${o} ${n(i + p + s / 2)}L${i} ${n(i + p + s)}Z`) +
    tri(H, (p, s) => `M${w - i} ${n(i + p)}L${w - o} ${n(i + p + s / 2)}L${w - i} ${n(i + p + s)}Z`) +
    [[o, 2.6], [i, 2.6], [i + 6, 1.2]].map(([q, sw]) =>
      `<rect x="${q}" y="${q}" width="${w - 2 * q}" height="${h - 2 * q}" fill="none" stroke="${c.ink}" stroke-width="${sw}"/>`).join('') +
    [[i / 2 + 1.5, i / 2 + 1.5], [w - i / 2 - 1.5, i / 2 + 1.5], [i / 2 + 1.5, h - i / 2 - 1.5], [w - i / 2 - 1.5, h - i / 2 - 1.5]]
      .map(([x, y]) => circle(x, y, band * 0.36, c.red, c, 1.4)).join('');
}

export const svg = (w, h, title, body, css = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title>${css && `<style>${css}</style>`}${body}</svg>\n`;
