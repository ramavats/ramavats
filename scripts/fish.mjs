import { readFileSync } from 'node:fs';
import { n, range, polar, line, shape, circle, petal, lotus, fish, water, contour, sprig, flower, border, svg } from './style.mjs';

const name = JSON.parse(readFileSync(new URL('./name.json', import.meta.url)));

// GitHub's own levels are scaled to the busiest day, so one huge day washes out the rest.
// These are true quartiles of the days that had any contributions.
function leveller(weeks) {
  const counts = weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)).filter(Boolean).sort((a, b) => a - b);
  const cuts = [0.25, 0.5, 0.75].map((q) => counts[Math.floor(q * counts.length)]);
  return (count) => (count ? 1 + cuts.filter((cut) => count >= cut && cut > counts[0]).length : 0);
}

const W = 1200, H = 690;
const X0 = 212, X1 = 930;           // body, from tail joint to gill
const smooth = (t) => t * t * (3 - 2 * t);
const half = (t) => 30 + 98 * smooth(Math.min(1, t / 0.62)) - 14 * smooth(Math.max(0, (t - 0.72) / 0.28));
const mid = (t) => 262 - 26 * Math.sin(Math.PI * t);
const at = (t, side) => [X0 + (X1 - X0) * t, mid(t) + side * half(t)];
const curve = (from, to, side, extra = () => 0) => range(41).map((i) => {
  const t = from + ((to - from) * i) / 40;
  const [x, y] = at(t, side);
  return `${n(x)} ${n(y + side * extra(i / 40))}`;
}).join('L');

// Fin along the body edge: an arched sail, ribbed.
const FINS = [[0.4, 0.86, -1, 52, 'blue'], [0.5, 0.74, 1, 40, 'green'], [0.17, 0.33, 1, 27, 'red']];
const rising = (height) => (u) => height * Math.sin(Math.PI * Math.pow(u, 1.25));
const finPath = (from, to, side, height) => `M${curve(from, to, side, rising(height))}L${curve(to, from, side)}Z`;
function fin(from, to, side, height, fill, c) {
  const rise = rising(height);
  const ribs = range(19).map((i) => {
    const u = (i + 1) / 20, t = from + (to - from) * u;
    const [x, y] = at(t, side);
    return `M${n(x)} ${n(y)}L${n(x - 7)} ${n(y + side * (rise(u) - 7))}`;
  }).join('');
  return shape(finPath(from, to, side, height), fill, c, 2.6) + line(ribs, c, 1.4);
}

function tail(c) {
  const y = mid(0);
  const lobe = (s) => {
    const d = `M${X0 + 6} ${y}C170 ${y + s * 20} 130 ${y + s * 118} 62 ${y + s * 128}C88 ${y + s * 86} 92 ${y + s * 40} 118 ${y}Z`;
    const ribs = range(7).map((i) => {
      const u = i / 6;
      return `M${n(190 - 58 * u)} ${n(y + s * (9 + 10 * u))}Q${n(150 - 34 * u)} ${n(y + s * (34 + 22 * u))} ${n(122 - 34 * u)} ${n(y + s * (94 - 6 * u + 14 * u * (1 - u)))}`;
    });
    return shape(d, s < 0 ? c.red : c.orange, c, 2.8) + line(ribs.slice(0, 5).join(''), c, 1.5);
  };
  return `<g class="tail">${lobe(-1)}${lobe(1)}${petal(X0 + 4, y, 96, 12, 180, c.yellow, c, 2.2)}</g>`;
}

const headPath = () => {
  const [, top] = at(1, -1), [, bot] = at(1, 1), m = mid(1), x = X1;
  return `M${x} ${n(top)}C${x + 70} ${n(top + 10)} ${x + 132} ${n(m - 42)} ${x + 150} ${n(m + 4)}Q${x + 128} ${n(m + 14)} ${x + 104} ${n(m + 14)}Q${x + 128} ${n(m + 20)} ${x + 138} ${n(m + 30)}C${x + 112} ${n(m + 72)} ${x + 60} ${n(bot - 6)} ${x} ${n(bot)}Q${x + 34} ${n(m)} ${x} ${n(top)}Z`;
};

function head(c) {
  const [, top] = at(1, -1), [, bot] = at(1, 1), m = mid(1), x = X1;
  const ex = x + 70, ey = m - 30;
  const rays = range(16).map((i) => {
    const [a, b] = polar(ex, ey, 25, i * 22.5), [d, e] = polar(ex, ey, 32, i * 22.5);
    return `M${n(a)} ${n(b)}L${n(d)} ${n(e)}`;
  }).join('');
  // Gill: hatched crescent between two ruled lines
  const gill = range(17).map((i) => {
    const u = (i + 1) / 18, y = top + (bot - top) * u, b = 4 * u * (1 - u);
    return `M${n(x + 17 * b)} ${n(y)}L${n(x + 17 * b + 13 * Math.min(1, b * 1.6))} ${n(y - 3)}`;
  }).join('');
  return shape(headPath(), c.yellow, c, 2.8) +
    line(`M${x} ${n(top)}Q${x + 60} ${n(m)} ${x} ${n(bot)}`, c, 2.2) + line(gill, c, 1.6) +
    line(rays, c, 1.6) + circle(ex, ey, 24, c.ground, c, 2.6) + circle(ex, ey, 17, c.red, c, 1.6) +
    circle(ex + 2, ey, 10, c.ground, c, 1.4) + `<circle cx="${ex + 3}" cy="${n(ey)}" r="5.5" fill="${c.ink}"/>` +
    range(5).map((i) => `<circle cx="${x + 52 + i * 11}" cy="${n(m + 34 + (i % 2) * 8)}" r="2" fill="${c.ink}"/>`).join('');
}

// How open the lotuses are: the last seven days against an average week.
// An ordinary week is two-thirds open, and one and a half times that is full bloom.
export function bloom(weeks) {
  const counts = weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount));
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const usual = (sum(counts) / counts.length) * 7;
  return usual ? Math.min(1, sum(counts.slice(-7)) / (usual * 1.5)) : 0;
}

// One scale per day. Columns are weeks, rows are weekdays, newest week by the gill.
function scales(weeks, c) {
  const level = leveller(weeks);
  const dx = (X1 - X0) / weeks.length;
  return weeks.map((week, w) => {
    const days = new Map(week.contributionDays.map((d) => [d.weekday, d]));
    const t1 = (w + 1) / weeks.length, x = X0 + dx * (w + 1);
    const top = mid(t1) - half(t1), h = (2 * half(t1)) / 7, reach = dx * 1.75;
    // Bow each column so it follows the curve of the gill near the head.
    const bow = (r) => { const u = (r / 7) * 2 - 1; return (1 - u * u) * 17 * smooth(Math.max(0, (t1 - 0.55) / 0.45)); };
    const marks = range(7).map((r) => {
      const y = top + r * h, a = x + bow(r), b = x + bow(r + 1), day = days.get(r);
      const d = `M${n(a)} ${n(y)}C${n(a - reach)} ${n(y + h * 0.08)} ${n(b - reach)} ${n(y + h * 0.92)} ${n(b)} ${n(y + h)}Z`;
      return `<path d="${d}" fill="${c.levels[day ? level(day.contributionCount) : 0]}"/>`;
    }).join('');
    return `<g class="w" style="animation-delay:${w * 38}ms">${marks}</g>`;
  }).join('');
}

export function drawFish(calendar, c) {
  const weeks = calendar.weeks, open = bloom(weeks);
  const size = 84, k = size / name.unitsPerEm, nw = name.width * k;
  const nx = (W - nw) / 2, ny = 574;
  const stem = (x, y, to) => line(`M${x} ${y}Q${x + 12} ${(y + to) / 2} ${x - 4} ${to}`, c, 2.4);
  const leaves = (x, y) => petal(x, y, 42, 10, -28, c.green, c, 1.6) + petal(x, y + 20, 42, 10, -152, c.green, c, 1.6);

  const bodyPath = `M${curve(0, 1, -1)}L${curve(1, 0, 1)}Z`;

  const body =
    `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="${c.ground}"/>` +
    border(W, H, 26, c) +
    // pond
    water(48, W - 48, 624, 3, c) +
    [[122, 512, 1.25, c.red], [1078, 512, 1.25, c.red]].map(([x, y, s, f]) => stem(x, y, 612) + leaves(x + 3, 564) + lotus(x, y, s, f, c, open)).join('') +
    fish(258, 88, 0.72, c.blue, c) + fish(1070, 84, 0.72, c.green, c, { flip: true }) + fish(300, 424, 0.66, c.orange, c) + fish(1016, 424, 0.6, c.blue, c, { flip: true }) +
    [[92, 82, c.red], [386, 66, c.orange], [960, 78, c.red], [1128, 190, c.orange], [1126, 372, c.red], [196, 398, c.red], [470, 446, c.red], [864, 446, c.orange]].map(([x, y, f]) => flower(x, y, f, c)).join('') +
    [[160, 74, 0], [330, 134, -90], [874, 72, -90], [1140, 274, -90], [398, 436, 0], [560, 454, -90], [668, 460, -90], [772, 454, -90], [934, 436, 180], [1124, 118, 90], [66, 262, 0]].map(([x, y, a]) => sprig(x, y, a, c)).join('') +
    // the year
    contour([bodyPath, headPath(), ...FINS.map((f) => finPath(...f))], c) +
    tail(c) +
    FINS.map(([a, b, s, h, f]) => fin(a, b, s, h, c[f], c)).join('') +
    `<path d="${bodyPath}" fill="${c.ground}"/>` +
    `<g stroke="${c.ink}" stroke-width="1.3" stroke-linejoin="round">${scales(weeks, c)}</g>` +
    line(`M${curve(0, 1, -1)}`, c, 3) + line(`M${curve(0, 1, 1)}`, c, 3) +
    head(c) +
    `<path transform="translate(${n(nx)} ${ny}) scale(${k.toFixed(4)})" d="${name.d}" fill="${c.ink}"/>`;

  // Line first, then pigment. The base state is the finished painting, so anything that skips animation still shows it.
  const css = `@media (prefers-reduced-motion:no-preference){.w{animation:p .7s ease-out backwards}.tail{transform-origin:${X0}px ${mid(0)}px;animation:s 2.4s ease-in-out 2.2s 2}}@keyframes p{from{fill-opacity:0}}@keyframes s{25%{transform:rotate(3.5deg)}75%{transform:rotate(-3.5deg)}}`;
  return svg(W, H, 'Rama Shankar Jha, with a year of GitHub contributions painted as the scales of a fish', body, css);
}
