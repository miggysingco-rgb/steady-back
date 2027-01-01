/* The sharing service: one small record for each link. It never sees a code, a key or anything readable.
   Record: { j: hash of join secret, r: hash of reader token, w: hash of writer token, n: seq, at, blob, state, made, day, puts } */
const DAY = 864e5, MAX_BLOB = 260000, MAX_LINKS = 20, MAX_PUTS = 150;
const isHex = (s, n) => typeof s === 'string' && s.length === n && /^[0-9a-f]+$/.test(s);
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('steady:' + s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const plain = s => String(s || '').slice(0, 64).replace(/[^0-9a-z]/gi, '').toUpperCase();
const no = (status, error) => ({ status, body: { ok: false, error } }), yes = body => ({ status: 200, body: { ok: true, ...body } });

/* store: get(key) -> {v, tag} | null, set(key, v, tag|null) -> false when someone else changed it first, del(key), list() -> keys */
export async function handle(text, store, env = {}, now = Date.now()) {
  if (typeof text !== 'string' || text.length > MAX_BLOB + 2000) return no(413, 'too-big');
  let q; try { q = JSON.parse(text); } catch { return no(400, 'bad'); }
  if (!q || !isHex(q.id, 32)) return no(400, 'bad');
  const rec = await store.get(q.id), r = rec && rec.v;

  if (q.op === 'create') {
    if (!isHex(q.read, 64) || !isHex(q.join, 20)) return no(400, 'bad');
    if (!env.SETUP_CODE || plain(q.setup) !== plain(env.SETUP_CODE)) return no(403, 'setup');   // only the owner can open a link, and none can be opened before a code is set
    if (r) return no(409, 'taken');
    const keys = await store.list();
    if (keys.length >= MAX_LINKS) {                                 // clear links that nobody finished or that went quiet
      let left = keys.length;
      for (const k of keys) { const x = await store.get(k); if (!x || (x.v.state === 'waiting' && now - x.v.made > 7 * DAY) || now - (x.v.at || x.v.made) > 400 * DAY) { await store.del(k); left--; } }
      if (left >= MAX_LINKS) return no(429, 'full');
    }
    await store.set(q.id, { j: await hash(q.join), r: await hash(q.read), w: null, n: 0, at: 0, blob: null, state: 'waiting', made: now }, null);
    return yes({});
  }
  if (!r) return no(404, 'gone');
  if (q.op === 'claim') {
    if (!isHex(q.join, 20) || !isHex(q.token, 64)) return no(400, 'bad');
    if (await hash(q.join) !== r.j) return no(403, 'bad');
    const w = await hash(q.token); if (r.w) return r.w === w ? yes({}) : no(409, 'used');
    if (now - r.made > 7 * DAY) { await store.del(q.id); return no(404, 'gone'); }
    return (await store.set(q.id, { ...r, w, state: 'on', at: now }, rec.tag)) === false ? no(409, 'used') : yes({});
  }
  if (!isHex(q.token, 64)) return no(400, 'bad');
  const t = await hash(q.token), reader = t === r.r, writer = !!r.w && t === r.w;
  if (q.op === 'get') return reader ? yes({ state: r.state, seq: r.n, at: r.at, blob: r.blob }) : no(403, 'bad');
  if (q.op === 'close') { if (!reader) return no(403, 'bad'); await store.del(q.id); return yes({}); }
  if (!writer) return no(403, 'bad');
  if (q.op === 'wipe') return (await store.set(q.id, { ...r, blob: null, n: 0, state: 'off', at: now }, rec.tag)) === false ? no(409, 'busy') : yes({});   // busy: the phone asks again
  if (q.op === 'put') {
    if (r.state !== 'on') return no(404, 'gone');
    if (typeof q.blob !== 'string' || q.blob.length > MAX_BLOB || !/^[A-Za-z0-9_-]+$/.test(q.blob) || !Number.isSafeInteger(q.seq) || q.seq <= r.n) return no(400, 'bad');
    const day = Math.floor(now / DAY), puts = r.day === day ? r.puts + 1 : 1; if (puts > MAX_PUTS) return no(429, 'slow');
    return (await store.set(q.id, { ...r, blob: q.blob, n: q.seq, at: now, day, puts }, rec.tag)) === false ? no(409, 'busy') : yes({});
  }
  return no(400, 'bad');
}
