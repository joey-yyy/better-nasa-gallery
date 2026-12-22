/* Counts downloads per image. It stores an image ID and a number, nothing about visitors.
   GET  /        -> {"<id>": n, ...}, the most downloaded images
   GET  /?id=ID  -> n
   POST /  (body: the ID) -> adds one, returns n */
const SITE = 'https://joey-yyy.github.io';   // when testing, add another with: wrangler dev --var DEV_SITE:http://localhost:8765
const TOP = 2000;

/* Is there such an image? ESA/Hubble IDs start with "esahubble:", the rest are NASA's. Null if that can't be checked. */
async function exists(id) {
  const esa = id.match(/^esahubble:([\w-]+)$/);
  if (esa) {
    const r = await fetch(`https://cdn.esahubble.org/archives/images/screen/${esa[1]}.jpg`, { method: 'HEAD' });
    return r.ok ? true : r.status === 404 ? false : null;
  }
  const r = await fetch('https://images-api.nasa.gov/search?media_type=image&page_size=1&nasa_id=' + encodeURIComponent(id));
  return r.ok ? (await r.json()).collection.items[0]?.data[0].nasa_id === id : null;
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin'), allowed = !!origin && [SITE, env.DEV_SITE].includes(origin);
    const headers = { Vary: 'Origin', ...(allowed && { 'Access-Control-Allow-Origin': origin }) };
    const send = (body, status = 200, more) => Response.json(body, { status, headers: { ...headers, ...more } });
    try {
      if (req.method === 'GET') {
        const id = new URL(req.url).searchParams.get('id');
        if (id) return send((await env.DB.prepare('SELECT n FROM downloads WHERE id = ?').bind(id).first('n')) ?? 0);
        const { results } = await env.DB.prepare('SELECT id, n FROM downloads ORDER BY n DESC LIMIT ?').bind(TOP).all();
        return send(Object.fromEntries(results.map(r => [r.id, r.n])), 200, { 'Cache-Control': 'max-age=30' });
      }
      if (req.method !== 'POST') return send('Method not allowed', 405);
      if (!allowed) return send('Not allowed', 403);
      const { success } = await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'local' });
      if (!success) return send('Too many requests', 429);

      const id = (await req.text()).trim();
      if (!id || id.length > 200) return send('Bad ID', 400);
      let n = await env.DB.prepare('UPDATE downloads SET n = n + 1 WHERE id = ? RETURNING n').bind(id).first('n');
      if (n === null) {
        // First download of this ID: make sure the image exists, so made-up IDs can't pile up.
        const found = await exists(id);
        if (found === null) return send('Could not check the ID', 502);
        if (!found) return send('Unknown image', 404);
        n = await env.DB.prepare('INSERT INTO downloads (id, n) VALUES (?, 1) ON CONFLICT (id) DO UPDATE SET n = n + 1 RETURNING n').bind(id).first('n');
      }
      return send(n);
    } catch (e) {
      console.error(e);
      return send('Something went wrong', 500);
    }
  },
};
