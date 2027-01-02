// Keeps farms for Sunny Meadow Farm, so a farm can be opened on more than one device.
// It never sees a name, a pass or a farm: the game scrambles the farm on the device first, and sends only the scrambled text and a random-looking id.
const GAME = 'https://tristan-bicknell.github.io', MAXFARMS = 50, MAXSIZE = 400000;
const own = o => o === GAME || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o || '');
const say = (o, code = 200, from) => new Response(JSON.stringify(o), { status: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'Origin', 'access-control-allow-origin': own(from) ? from : GAME } });
let made = false;
export default {
  async fetch(req, env) {
    const from = req.headers.get('origin');
    if (req.method === 'GET') return say({ ok: 1, what: 'Sunny Meadow Farm saves' }, 200, from);
    if (req.method !== 'POST' || !own(from)) return say({ err: 'no' }, 403, from);
    let b; try { const t = await req.text(); if (t.length > MAXSIZE) return say({ err: 'big' }, 413, from); b = JSON.parse(t); } catch { return say({ err: 'bad' }, 400, from); }
    if (!b || !/^[0-9a-f]{64}$/.test(b.id) || !Number.isInteger(b.rev) || b.rev < 0) return say({ err: 'bad' }, 400, from);
    try {
      const db = env.DB; if (!made) { await db.prepare('CREATE TABLE IF NOT EXISTS farms (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL)').run(); made = true; }
      const now = () => db.prepare('SELECT rev, data FROM farms WHERE id = ?').bind(b.id).first();
      if (b.op === 'get') { const f = await now(); return !f ? say({ err: 'none' }, 404, from) : f.rev === b.rev ? say({ rev: f.rev, same: 1 }, 200, from) : say(f, 200, from); }
      if (b.op === 'del') { await db.prepare('DELETE FROM farms WHERE id = ?').bind(b.id).run(); return say({ ok: 1 }, 200, from); }
      if (b.op === 'put' && typeof b.data === 'string' && b.data.length > 20) {
        // a save counts only if it follows on from the newest one, so two devices can never write over each other unseen
        const r = b.rev ? await db.prepare('UPDATE farms SET rev = rev + 1, data = ?, at = ? WHERE id = ? AND rev = ?').bind(b.data, Date.now(), b.id, b.rev).run()
          : await db.prepare('INSERT INTO farms (id, rev, data, at) SELECT ?, 1, ?, ? WHERE (SELECT COUNT(*) FROM farms) < ? ON CONFLICT (id) DO NOTHING').bind(b.id, b.data, Date.now(), MAXFARMS).run();
        if (r.meta.changes) return say({ rev: b.rev + 1 }, 200, from);
        const f = await now(); return f ? say(f, 409, from) : b.rev ? say({ err: 'none' }, 404, from) : say({ err: 'full' }, 507, from);
      }
      return say({ err: 'bad' }, 400, from);
    } catch { return say({ err: 'busy' }, 503, from); }
  },
};
