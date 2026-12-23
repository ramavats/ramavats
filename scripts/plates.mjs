import { n, range, line, shape, circle, petal, lotus, fish, water, border, contour, sprig, flower, sun, svg } from './style.mjs';

const W = 600, H = 320;
const frame = (title, art) => (c) =>
  svg(W, H, title, `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="${c.ground}"/>${border(W, H, 15, c)}${art(c)}`);

// Four streams, one pot: four wire protocols, one store.
const plugport = frame('Four streams pouring into one pot', (c) => {
  const streams = [[92, c.red, 278], [218, c.yellow, 292], [382, c.green, 308], [508, c.blue, 322]].map(([x, f, to]) => {
    const band = (o) => `M${x + o} 27C${x + o} 96 ${to + o * 0.35} 62 ${to + o * 0.35} 134`;
    return `<path d="${band(0)}" fill="none" stroke="${c.ink}" stroke-width="17"/><path d="${band(0)}" fill="none" stroke="${f}" stroke-width="12.5"/>${line(band(0), c, 1.2)}`;
  }).join('');
  const pot = shape('M262 146C176 160 168 270 262 284H338C432 270 424 160 338 146Z', c.orange, c, 2.8) +
    shape('M250 132H350L338 148H262Z', c.yellow, c, 2.6) +
    line('M208 192H392M203 200H397M203 236H397M208 244H392', c, 1.6) +
    range(12).map((i) => petal(204 + i * 16.2, 218, 14, 5, 0, i % 2 ? c.red : c.ground, c, 1.2)).join('');
  return contour(['M262 146C176 160 168 270 262 284H338C432 270 424 160 338 146Z'], c, 7) + streams + pot + [[104, 172, c.orange], [496, 172, c.orange]].map(([x, y, f]) => flower(x, y, f, c)).join('') +
    [[156, 222, -90], [444, 222, -90], [58, 200, -90], [542, 200, -90], [300, 58, 90]].map(([x, y, a]) => sprig(x, y, a, c)).join('') + lotus(104, 268, 0.95, c.red, c) + lotus(496, 268, 0.95, c.red, c);
});

// A fish goes in, passes five lotuses, and comes out with nobody able to say which fish it was.
const blindhop = frame('A fish crosses five lotuses and leaves without a trace', (c) => {
  const xs = [178, 239, 300, 361, 422], ys = [128, 210, 128, 210, 128];
  const path = `M132 176${xs.map((x, i) => `S${x - 26} ${ys[i] - 8} ${x} ${ys[i] - 8}`).join('')}S452 176 470 176`;
  return `<path d="${path}" fill="none" stroke="${c.red}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>` +
    xs.map((x, i) => lotus(x, ys[i], 0.92, i % 2 ? c.orange : c.red, c)).join('') +
    fish(86, 176, 0.82, c.blue, c) + fish(526, 176, 0.72, c.blue, c, { ghost: true }) +
    [[178, 214, -90], [300, 214, -90], [422, 214, -90], [239, 98, 90], [361, 98, 90]].map(([x, y, a]) => sprig(x, y, a, c)).join('') +
    [[84, 92, c.orange], [516, 92, c.orange]].map(([x, y, f]) => flower(x, y, f, c)).join('') +
    water(34, W - 34, 262, 4, c);
});

// The boat carries the coins over; the old key sinks.
const lifeboat = frame('A boat carries a pot of coins across while an old key sinks', (c) => {
  const hull = shape('M136 168Q300 214 464 168Q438 236 372 240H228Q162 236 136 168Z', c.red, c, 2.8) +
    line('M150 187Q300 230 450 187', c, 1.8) +
    range(9).map((i) => circle(204 + i * 24, 219 + (i % 8 ? 3 : 0), 5.5, c.yellow, c, 1.4)).join('') +
    circle(446, 184, 6, c.ground, c, 1.6);
  const pile = [[246, 178], [270, 184], [294, 187], [318, 186], [342, 182], [258, 160], [282, 165], [306, 167], [330, 162], [270, 142], [294, 146], [318, 143], [282, 124], [306, 125], [294, 106]]
    .map(([x, y]) => circle(x, y, 12.5, c.yellow, c, 1.8) + circle(x, y, 7, c.orange, c, 1.1)).join('');
  const flag = line('M412 182V62', c, 3) + shape('M412 62Q452 58 476 78Q446 84 412 98Z', c.green, c, 2.2);
  const key = `<g transform="translate(100 275) rotate(18) scale(.8)">${circle(0, 0, 11, 'none', c, 3)}${line('M11 0H44M36 0V9M43 0V11', c, 3)}</g>`;
  return `<g transform="translate(0 -10)">${contour(['M136 168Q300 214 464 168Q438 236 372 240H228Q162 236 136 168Z'], c, 6)}${pile}${hull}${flag}</g>` + sun(112, 94, 24, c) +
    [[200, 82, c.red], [530, 82, c.orange]].map(([x, y, f]) => flower(x, y, f, c)).join('') +
    [[196, 146, -90], [520, 160, -90], [366, 86, -90], [70, 190, -90]].map(([x, y, a]) => sprig(x, y, a, c)).join('') +
    water(34, W - 34, 246, 2, c) + key + fish(300, 278, 0.5, c.orange, c) + fish(480, 278, 0.5, c.green, c, { flip: true });
});

// A lamp whose smoke is still a spreadsheet.
const seance = frame('A lamp whose smoke turns into spreadsheet cells', (c) => {
  const lamp = shape('M206 228Q300 252 408 220Q386 284 300 286Q222 284 206 228Z', c.red, c, 2.8) +
    line('M222 246Q300 266 394 240M234 258Q300 276 382 252', c, 1.6);
  const flame = shape('M300 238C262 206 288 178 302 148C318 180 340 206 300 238Z', c.orange, c, 2.6) +
    shape('M300 236C284 216 294 202 302 184C310 202 318 218 300 236Z', c.yellow, c, 1.6);
  // A grid that starts as a thread at the flame and opens out as it rises.
  const cols = 8, rows = 5;
  const lit = new Map([[2, c.yellow], [5, c.blue], [11, c.red], [17, c.green], [22, c.orange], [28, c.yellow]]);
  const node = (k, r) => {
    const up = 1 - r / rows, half = 12 + 112 * Math.pow(up, 0.8), side = (k / cols) * 2 - 1;
    return `${n(302 + side * half + 11 * Math.sin(r * 1.25))} ${n(48 + r * 19 + 7 * up * Math.sin(k * 1.1))}`;
  };
  const cells = range(cols * rows).map((i) => {
    const r = Math.floor(i / cols), k = i % cols;
    return shape(`M${node(k, r)}L${node(k + 1, r)}L${node(k + 1, r + 1)}L${node(k, r + 1)}Z`, lit.get(i) ?? c.ground, c, 1.7);
  }).join('');
  return contour(['M206 228Q300 252 408 220Q386 284 300 286Q222 284 206 228Z'], c, 6) + cells + flame + lamp + lotus(104, 268, 0.95, c.orange, c) + lotus(496, 268, 0.95, c.orange, c) +
    [[96, 176, c.red], [504, 176, c.red]].map(([x, y, f]) => flower(x, y, f, c)).join('') +
    [[168, 206, -90], [440, 206, -90], [58, 116, -90], [542, 116, -90], [226, 178, -90], [380, 178, -90]].map(([x, y, a]) => sprig(x, y, a, c)).join('');
});

export const plates = { plugport, blindhop, lifeboat, seance };
