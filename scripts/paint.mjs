// Repaints the README. Node 20+, no dependencies.
//   GITHUB_TOKEN=... node scripts/paint.mjs
//   node scripts/paint.mjs --calendar saved.json     (offline, from a saved API response)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { themes } from './style.mjs';
import { drawFish, bloom } from './fish.mjs';
import { plates } from './plates.mjs';

const LOGIN = 'ramavats';
// Repos that never appear under "Recently worked on".
const SKIP = new Set([LOGIN, 'gc_bot']);
const FEED = 'https://ramajha.dev/rss.xml';
const root = new URL('../', import.meta.url);

async function loadActivity() {
  const flag = process.argv.indexOf('--calendar');
  let json;
  if (flag > 0) json = JSON.parse(readFileSync(process.argv[flag + 1], 'utf8'));
  else {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      signal: AbortSignal.timeout(20_000),
      headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        query: 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}} commitContributionsByRepository(maxRepositories:100){repository{name nameWithOwner url description isPrivate} contributions(first:1,orderBy:{field:OCCURRED_AT,direction:DESC}){nodes{occurredAt}}}}}}',
        variables: { login: LOGIN },
      }),
    });
    if (!res.ok) throw new Error(`GitHub API answered ${res.status}`);
    json = await res.json();
  }
  const activity = json.data?.user?.contributionsCollection;
  const calendar = activity?.contributionCalendar;
  if (!calendar?.weeks?.length) throw new Error(`No calendar in the response: ${JSON.stringify(json.errors ?? json).slice(0, 300)}`);
  return { calendar, repos: activity.commitContributionsByRepository ?? [] };
}

// The three public projects with the newest commits. Private repos are dropped here even if the token can see them.
function recentWork(repos) {
  const lines = repos
    .filter(({ repository: r, contributions }) => r.isPrivate === false && r.description && !SKIP.has(r.name) && contributions.nodes.length)
    .map(({ repository: r, contributions }) => ({ ...r, at: contributions.nodes[0].occurredAt.slice(0, 10) }))
    .sort((a, b) => b.at.localeCompare(a.at) || a.name.localeCompare(b.name))
    .slice(0, 3)
    .map((r) => `- [${mdText(r.name)}](${r.url}), ${day(r.at)}. ${mdText(r.description.trim()).replace(/[.\s]*$/, '.')}`);
  return lines.length ? `\n${lines.join('\n')}\n` : null;
}

const unescape = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(d))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();
const mdText = (s) => s.replace(/[\\`*_[\]<>|]/g, '\\$&').replace(/\s+/g, ' ');

// The blog being down should never stop the painting, so failure returns null and the old line stays.
async function latestPost() {
  try {
    const res = await fetch(FEED, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`feed answered ${res.status}`);
    const item = (await res.text()).match(/<item>([\s\S]*?)<\/item>/)?.[1];
    const get = (tag) => unescape(item?.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? '');
    const title = get('title'), link = get('link');
    if (!title || !/^https:\/\/ramajha\.dev\/[\w\-/.]*$/.test(link)) throw new Error('no usable item in feed');
    return `[${mdText(title)}](${link})`;
  } catch (err) {
    console.warn(`Keeping the old blog line: ${err.message}`);
    return null;
  }
}

function fill(readme, slot, text) {
  const re = new RegExp(`(<!-- ${slot} -->)[\\s\\S]*?(<!-- /${slot} -->)`);
  if (!re.test(readme)) throw new Error(`README is missing the ${slot} markers`);
  return readme.replace(re, (_, a, b) => a + text + b);
}

const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const [{ calendar, repos }, post] = await Promise.all([loadActivity(), latestPost()]);
const recent = recentWork(repos);
mkdirSync(new URL('assets/', root), { recursive: true });
for (const [theme, colours] of Object.entries(themes)) {
  writeFileSync(new URL(`assets/fish-${theme}.svg`, root), drawFish(calendar, colours));
  for (const [name, draw] of Object.entries(plates)) writeFileSync(new URL(`assets/${name}-${theme}.svg`, root), draw(colours));
}

const days = calendar.weeks.flatMap((w) => w.contributionDays);
const best = days.reduce((a, b) => (b.contributionCount > a.contributionCount ? b : a));
const readmePath = new URL('README.md', root);
let readme = readFileSync(readmePath, 'utf8');
readme = fill(readme, 'year', `${calendar.totalContributions.toLocaleString('en-US')} contributions, and the busiest day was ${day(best.date)} with ${best.contributionCount}`);
if (recent) readme = fill(readme, 'recent', recent);
if (post) readme = fill(readme, 'post', post);
writeFileSync(readmePath, readme);
console.log(`Painted ${days.length} days, ${calendar.totalContributions} contributions. Lotuses ${Math.round(bloom(calendar.weeks) * 100)}% open.`);
