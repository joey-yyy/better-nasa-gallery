/* One feed record as a short list: id, title, description, credit, date, tags, width, height,
   original's file type, original's bytes, large JPG's bytes (0 if there is none), screen JPG's bytes.
   build.mjs adds one more to images without a large JPG: other versions, as [folder, file type, width, height, bytes]. */
/* Categories look like "Local Universe : Galaxy : Type : Spiral". These parts only label the next one. */
const FILLER = /^(unspecified|type|grouping|size|appearance|activity|morphology|phenomenon|component|technology|evolutionary stage|circumstellar material)$/i;
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…' };
const decode = t => t.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, d, x, n) => d || x ? String.fromCodePoint(d ? +d : parseInt(x, 16)) : NAMED[n] ?? all);

export function compact(c) {
  const r = Object.fromEntries(c.Assets.flatMap(a => a.Resources).map(x => [x.ResourceType, x])), o = r.Original;
  const text = t => decode((t || '').replace(/\s*\r?\n\s*/g, ' ').replace(/<\/p>|<br\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/\n\s+/g, '\n')).trim();
  const tags = Object.values(c.Subject || {}).flat().flatMap(t => String(t).split(' : ')).map(t => t.trim()).filter(t => /[a-z]/i.test(t) && !FILLER.test(t));
  return [c.ID, text(c.Title), text(c.Description), text(c.Credit), c.PublicationDate, [...new Set(tags)],
    o.Dimensions[0], o.Dimensions[1], o.URL.split('.').pop(), o.FileSize || 0, r.Large?.FileSize || 0, r.Small?.FileSize || 0];
}
