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
images.sort((a, b) => a[4] < b[4] ? 1 : -1);
await writeFile(new URL('images.json', import.meta.url), `{"built":"${new Date().toISOString()}","images":[\n${images.map(i => JSON.stringify(i)).join(',\n')}\n]}\n`);
console.log(`${images.length} images saved.`);
