/* Sharing progress with one person. Everything is encrypted on this phone for the follower's phone only:
   the code carries the follower's public key, and the matching private key never leaves the follower's phone.
   The storage service sees a random-looking id, hashes of two tokens, and a block of encrypted bytes. */
(function (root) {
  'use strict';
  const C = root.crypto, S = C.subtle, te = new TextEncoder(), td = new TextDecoder();
  const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const hex = u => [...u].map(b => b.toString(16).padStart(2, '0')).join('');
  const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
  const sha = async u => new Uint8Array(await S.digest('SHA-256', u));
  const rnd = n => C.getRandomValues(new Uint8Array(n));
  const EC = { name: 'ECDH', namedCurve: 'P-256' };

  /* P-256 point packing, so that the code stays short enough to paste */
  const P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffffn, B = 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn;
  const pow = (b, e) => { let r = 1n; b %= P; while (e) { if (e & 1n) r = r * b % P; b = b * b % P; e >>= 1n; } return r; };
  const big = u => BigInt('0x' + hex(u)), bytes = n => Uint8Array.from(n.toString(16).padStart(64, '0').match(/../g).map(h => parseInt(h, 16)));
  const squash = raw => cat(Uint8Array.of(2 + (raw[64] & 1)), raw.slice(1, 33));
  function expand(c) {
    const x = big(c.slice(1)), y2 = (x * x * x - 3n * x + B) % P, y0 = pow((y2 + P) % P, (P + 1n) / 4n);
    if ((c[0] !== 2 && c[0] !== 3) || y0 * y0 % P !== (y2 + P) % P) throw new Error('bad code');
    return cat(Uint8Array.of(4), bytes(x), bytes((y0 & 1n) === BigInt(c[0] & 1) ? y0 : P - y0));
  }
  const idOf = async pub => hex(await sha(cat(te.encode('steady-id'), pub))).slice(0, 32);

  async function makeCode() {
    const k = await S.generateKey(EC, true, ['deriveBits']), raw = new Uint8Array(await S.exportKey('raw', k.publicKey)), pub = squash(raw);
    const join = rnd(10), body = cat(Uint8Array.of(1), pub, join), code = 'SB-' + b64(cat(body, (await sha(body)).slice(0, 3)));
    return { code, id: await idOf(pub), key: await S.exportKey('jwk', k.privateKey), join: hex(join), read: hex(rnd(32)) };
  }
  async function readCode(text) {
    const m = String(text).replace(/\s+/g, '').match(/SB-([A-Za-z0-9_-]{63})(?![A-Za-z0-9_-])/); if (!m) throw new Error('bad code');
    const u = un64(m[1]), body = u.slice(0, 44); if (u.length !== 47 || u[0] !== 1 || hex((await sha(body)).slice(0, 3)) !== hex(u.slice(44))) throw new Error('bad code');
    const pub = body.slice(1, 34); return { pub: b64(expand(pub)), id: await idOf(pub), join: hex(body.slice(34)) };
  }
  async function aes(bits, salt, use) {
    const k = await S.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
    return S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: te.encode('steady-progress-1') }, k, { name: 'AES-GCM', length: 256 }, false, [use]);
  }
  async function seal(pub64, id, seq, obj) {
    const pub = await S.importKey('raw', un64(pub64), EC, false, []), e = await S.generateKey(EC, false, ['deriveBits']);
    const er = new Uint8Array(await S.exportKey('raw', e.publicKey)), iv = rnd(12), text = te.encode(JSON.stringify(obj));
    const pad = new Uint8Array(Math.ceil((text.length + 4) / 2048) * 2048); new DataView(pad.buffer).setUint32(0, text.length); pad.set(text, 4);   // hides how many sessions there are
    const k = await aes(await S.deriveBits({ name: 'ECDH', public: pub }, e.privateKey, 256), er, 'encrypt');
    return b64(cat(er, iv, new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(id + ':' + seq) }, k, pad))));
  }
  async function open(jwk, id, seq, blob) {
    const u = un64(blob), er = u.slice(0, 65), key = await S.importKey('jwk', jwk, EC, false, ['deriveBits']), ep = await S.importKey('raw', er, EC, false, []);
    const k = await aes(await S.deriveBits({ name: 'ECDH', public: ep }, key, 256), er, 'decrypt');
    const p = new Uint8Array(await S.decrypt({ name: 'AES-GCM', iv: u.slice(65, 77), additionalData: te.encode(id + ':' + seq) }, k, u.slice(77)));
    return JSON.parse(td.decode(p.slice(4, 4 + new DataView(p.buffer).getUint32(0))));
  }

  const url = () => (root.APP_CONFIG && root.APP_CONFIG.sync) || '';
  async function call(body) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await root.fetch(url(), { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(body), signal: ctl.signal, credentials: 'omit', cache: 'no-store' });
      let j = {}; try { j = await r.json(); } catch (_) { /* not ours */ }
      if (!r.ok || !j.ok) { const e = new Error(j.error || 'service'); e.code = j.error || 'service'; throw e; }
      return j;
    } catch (e) { if (!e.code || typeof e.code !== 'string') e.code = 'offline'; throw e; } finally { clearTimeout(t); }
  }

  /* ----- the follower's phone ----- */
  async function startFollowing(d, setup) {
    const old = d.follow, c = await makeCode();
    await call({ op: 'create', id: c.id, read: c.read, join: c.join, setup });
    if (old && old.id) call({ op: 'close', id: old.id, token: old.read }).catch(() => {});
    d.follow = { id: c.id, key: c.key, read: c.read, code: c.code, made: Date.now(), state: 'waiting', seq: 0, data: old && old.data || null, at: old && old.at || 0, name: old && old.name || '' };
    return c.code;
  }
  async function fetchProgress(d) {
    const f = d.follow; if (!f || !f.id) return 'none';
    const r = await call({ op: 'get', id: f.id, token: f.read }); f.checked = Date.now(); f.state = r.state;
    if (r.state === 'off') { f.data = null; f.seq = 0; }
    if (r.blob && r.seq >= f.seq) { f.data = await open(f.key, f.id, r.seq, r.blob); f.seq = r.seq; f.at = r.at; f.code = null; }
    return r.state;
  }
  /* ----- the phone that shares ----- */
  async function startSharing(d, text, flags) {
    const c = await readCode(text), write = hex(rnd(32));
    await call({ op: 'claim', id: c.id, join: c.join, token: write });
    if (d.share && d.share.id) { try { await call({ op: 'wipe', id: d.share.id, token: d.share.write }); } catch (_) { /* the old link closes by itself */ } }
    d.share = { id: c.id, pub: c.pub, write, seq: 0, on: true, flags: !!flags, since: Date.now(), sent: 0, last: '' };
  }
  async function send(d) {
    const s = d.share; if (!s) return 'none';
    if (!s.on) { if (s.wipe) { await call({ op: 'wipe', id: s.id, token: s.write }).catch(e => { if (e.code !== 'gone') throw e; }); d.share = null; } return 'off'; }
    const snap = root.Core.snapshot(d, s.flags), mark = JSON.stringify(snap); if (mark === s.last) return 'same';
    const seq = Math.max(s.seq + 1, Date.now());
    try { await call({ op: 'put', id: s.id, token: s.write, seq, blob: await seal(s.pub, s.id, seq, snap) }); }
    catch (e) { if (e.code === 'gone') { d.share = null; return 'ended'; } throw e; }
    s.seq = seq; s.sent = Date.now(); s.last = mark; return 'sent';
  }
  function stopSharing(d) { if (d.share) { d.share.on = false; d.share.wipe = true; d.share.last = ''; } }

  root.Sync = { ready: () => !!url(), makeCode, readCode, seal, open, startFollowing, fetchProgress, startSharing, send, stopSharing };
})(typeof window === 'undefined' ? globalThis : window);
