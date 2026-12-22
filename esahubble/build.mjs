/* Rebuilds images.json, the list of ESA/Hubble images the site searches.
   Run it now and then:  node esahubble/build.mjs
   Between runs, the site picks up newer images from ESA/Hubble's own feed. */
import { writeFile } from 'node:fs/promises';
import { compact } from './compact.mjs';

const FEED = 'https://esahubble.org/images/d2d/?page=';
async function page(n) {
  for (let k = 0; ; k++) {
    try {
      const r = await fetch(FEED + n);
      if (!r.ok) throw Error(`page ${n}: HTTP ${r.status}`);
      return await r.json();
    } catch (e) { if (k >= 3) throw e; await new Promise(z => setTimeout(z, 2000 * (k + 1))); }
  }
}
const first = await page(1), pages = Math.ceil(first.Count / first.Collections.length), all = [first];
let next = 2;
await Promise.all([1, 2, 3].map(async () => { while (next <= pages) { const n = next++; all[n - 1] = await page(n); } }));

const images = [...new Map(all.flatMap(p => p.Collections).map(c => [c.ID, compact(c)])).values()];
if (images.length < first.Count * .99) throw Error(`Only got ${images.length} of ${first.Count}, so images.json was left alone.`);

/* The feed leaves out the in-between versions, which matter when there's no large JPG, as with the 4.6 GB PSB. */
const VERSIONS = [['publicationtiff40k', 'tif', 40000], ['publicationtiff10k', 'tif', 10000], ['publicationtiff', 'tif', 4000], ['publicationjpg', 'jpg', 4000]];
for (const i of images.filter(i => !i[10])) {
  const found = [], [w, h] = [i[6], i[7]];
  for (const [dir, ext, side] of VERSIONS) {
    if (side >= Math.max(w, h)) continue;
    const r = await fetch(`https://esahubble.org/media/archives/images/${dir}/${i[0]}.${ext}`, { method: 'HEAD' }), k = side / Math.max(w, h);
    if (r.ok) found.push([dir, ext, Math.round(w * k), Math.round(h * k), +r.headers.get('content-length') || 0]);
  }
  if (found.length) i.push(found);
}
images.sort((a, b) => a[4] < b[4] ? 1 : -1);
await writeFile(new URL('images.json', import.meta.url), `{"built":"${new Date().toISOString()}","images":[\n${images.map(i => JSON.stringify(i)).join(',\n')}\n]}\n`);
console.log(`${images.length} images saved.`);
