// Fetches the coming week's meeting pages from wol.jw.org (runs in GitHub Actions, not on the site).
// Usage: node .github/wol-fetch.mjs [YYYY-MM-DD Monday] ; writes wol-out/<monday>/index.json and pages/*.html
import fs from 'node:fs';

const BASE = 'https://wol.jw.org';
const ALLOW = /^\/en\/wol\/(d|pc)\/r1\/lp-e\/[^"'#?\s]+/;
const MAX = 220;

function comingMonday(arg) {
  if (arg) return new Date(arg + 'T00:00:00Z');
  const d = new Date(); d.setUTCHours(0, 0, 0, 0);
  const add = (8 - d.getUTCDay()) % 7; // 0 if today is Monday
  d.setUTCDate(d.getUTCDate() + add);
  return d;
}
function isoWeek(d) {
  const t = new Date(d); t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y = t.getUTCFullYear();
  const w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return [y, w];
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (family meeting-activities weekly update)', 'Accept': 'text/html' } });
      if (r.ok) return await r.text();
      console.log(`HTTP ${r.status} ${url}`);
      if (r.status === 404) return null;
    } catch (e) { console.log(`error ${url}: ${e.message}`); }
    await sleep(3000);
  }
  return null;
}

const monday = comingMonday(process.argv[2]);
const mon = monday.toISOString().slice(0, 10);
const [y, w] = isoWeek(monday);
const weekUrl = `${BASE}/en/wol/meetings/r1/lp-e/${y}/${w}`;
const out = `wol-out/${mon}`;
fs.mkdirSync(`${out}/pages`, { recursive: true });

const index = [];
const seen = new Set();
const queue = [{ url: weekUrl, depth: 0, from: null }, { url: `${BASE}/en/wol/publication/r1/lp-e/S-38`, depth: 2, from: 'fixed' }];
while (queue.length && index.length < MAX) {
  const { url, depth, from } = queue.shift();
  if (seen.has(url)) continue;
  seen.add(url);
  const html = await get(url);
  await sleep(700);
  if (html == null) {
    if (depth === 0) { console.error(`FAILED to load the week page ${weekUrl}`); process.exit(1); }
    continue;
  }
  const file = `pages/${String(index.length).padStart(3, '0')}.html`;
  fs.writeFileSync(`${out}/${file}`, html);
  const title = ((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').trim();
  index.push({ url, file, depth, from, title });
  // follow links from the week page, its articles, and one more level from reference pages (study material -> its research references)
  if (depth < 2 || (depth === 2 && url.includes('/wol/pc/'))) {
    for (const m of html.matchAll(/href="([^"]+)"/g)) {
      let h = m[1].replace(/&amp;/g, '&');
      if (h.startsWith(BASE)) h = h.slice(BASE.length);
      const a = h.match(ALLOW);
      if (a) queue.push({ url: BASE + a[0], depth: depth + 1, from: url });
    }
  }
}
fs.writeFileSync(`${out}/index.json`, JSON.stringify({ monday: mon, isoYear: y, isoWeek: w, weekUrl, fetched: new Date().toISOString(), pages: index }, null, 1));
const d1 = index.filter(p => p.depth === 1).length;
console.log(`Saved ${index.length} pages for week of ${mon} (${d1} linked from the week page)`);
if (d1 < 2) { console.error('The week page had fewer than 2 article links: schedule may not be published yet.'); process.exit(1); }
