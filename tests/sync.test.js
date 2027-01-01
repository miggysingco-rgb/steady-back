const test = require('node:test'), assert = require('node:assert'), { open, onboard } = require('./harness'), DAY = 864e5;
async function world() {
  const { handle } = await import('../server/handler.mjs'), m = new Map(); let tag = 0, online = true; const sent = [];
  const store = { get: async k => m.get(k) || null, set: async (k, v, t) => { const o = m.get(k); if (t === null ? o : (!o || o.tag !== t)) return false; m.set(k, { v: JSON.parse(JSON.stringify(v)), tag: ++tag }); return true; }, del: async k => { m.delete(k); }, list: async () => [...m.keys()] };
  const fetch = async (u, o) => { if (!online) throw new TypeError('offline'); sent.push(o.body); const r = await handle(o.body, store, { SETUP_CODE: 'TEST-1' }, Date.now()); return { ok: r.status === 200, status: r.status, json: async () => r.body }; };
  return { handle, store, m, sent, fetch, net: v => { online = v; }, phone: s => open(s, { prompt: 'test 1', fetch, sync: 'https://sync.test/sync' }) };
}
const settle = x => x.wait(120);
const train = (x, p) => { x.w.Steady.go('home'); x.tap('[data-act=start]'); x.run(900, () => x.d.body.className === 'v-after'); x.tap(`[data-act=score][data-v="${p}"]`); x.tap('[data-go=home]'); };
async function pair(W, a, b, flags) {
  if (b.q('[data-act=role]')) b.tap('[data-act=role][data-v=follow]'); else b.w.Steady.go('more'); b.tap('[data-act=mkcode]'); await settle(b); const code = b.q('output').textContent; assert.match(code, /^SB-/);
  a.w.Steady.go('share'); if (flags) a.tap('[data-act=flags]'); if (!a.q('#code')) a.tap('[data-act=newcode]'); a.q('#code').value = ' ' + code.slice(0, 30) + '\n' + code.slice(30) + ' '; a.tap('[data-act=share]'); await settle(a); return code;
}
test('pair, train offline, reconnect, follow, turn off', async () => {
  const W = await world(), a = W.phone(), b = W.phone(); onboard(a, { pain: 2 }); a.w.Steady.go('share'); assert.equal(W.sent.length, 0, 'nothing leaves before sharing is on');
  const code = await pair(W, a, b); assert.match(a.text(), /Sharing is on/); a.w.Steady.go('home'); assert.match(a.text(), /Sharing on/);
  W.net(false); train(a, 4); train(a, 2); await settle(a); await b.w.Steady.pull(); assert.match(b.text(), /No connection/);
  W.net(true); await a.w.Steady.push(); await b.w.Steady.pull(); assert.equal(b.data().follow.data.log.length, 2); b.w.Steady.go('home'); assert.match(b.text(), /Sessions2/); assert.match(b.text(), /Updated just now/); assert.equal(b.q('output'), null); assert.equal(b.q('[data-act=start]'), null); assert.equal(b.q('[data-act=del]'), null);
  const raw = JSON.stringify([...W.m.values()]) + W.sent.join(); assert.doesNotMatch(raw, /"log"|"stage"|hash/); for (const s of [b.data().follow.key.d, code]) assert.ok(!raw.includes(s));
  const c = W.phone(); onboard(c); c.w.Steady.go('share'); c.q('#code').value = code; c.tap('[data-act=share]'); await settle(c); assert.equal(c.data().share, null, 'a used code is refused'); assert.match(c.q('#toast').textContent, /already used/);
  a.w.Steady.go('share'); a.tap('[data-act=unshare]'); await settle(a); assert.equal([...W.m.values()][0].v.blob, null); await b.w.Steady.pull(); assert.match(b.text(), /turned off/); assert.equal(b.data().follow.data, null); assert.equal(a.data().log.length, 2);
  for (const x of [a, b, c]) assert.deepEqual(x.errors, []);
});
test('turned off with no connection: removed when back online', async () => { const W = await world(), a = W.phone(), b = W.phone(); onboard(a); await pair(W, a, b); train(a, 0); await settle(a); W.net(false); a.w.Steady.go('share'); a.tap('[data-act=unshare]'); await settle(a); assert.match(a.text(), /will be removed when/); W.net(true); await a.w.Steady.push(); assert.equal([...W.m.values()][0].v.blob, null); assert.equal(a.data().share, null); });
test('warning signs are only sent when allowed', async () => { for (const f of [false, true]) { const W = await world(), a = W.phone(), b = W.phone(); onboard(a); await pair(W, a, b, f); a.w.Steady.go('home'); a.tap('[data-act=newsign]'); a.tap('[data-act=sign][data-v=doctor]'); await settle(a); await b.w.Steady.pull(); b.w.Steady.go('home'); assert.equal(/warning sign was reported/.test(b.text()), f); assert.doesNotMatch(JSON.stringify(b.data().follow.data), /avoid|has|where/); } });
test('a lost phone: a new code brings the history back, the old link closes', async () => { const W = await world(), a = W.phone(), b = W.phone(); onboard(a); await pair(W, a, b); train(a, 0); await settle(a); const b2 = W.phone(); await pair(W, a, b2); await settle(a); await b2.w.Steady.pull(); assert.equal(b2.data().follow.data.log.length, 1); await b.w.Steady.pull(); assert.equal(b.data().follow.state, 'off'); });
test('the sharer restores a backup on a new phone and shares again', async () => { const W = await world(), a = W.phone(), b = W.phone(); onboard(a); await pair(W, a, b); train(a, 0); await settle(a); const s = JSON.parse(a.store()['steady:data']); s.share = null; const a2 = W.phone({ 'steady:data': JSON.stringify(s) }); await pair(W, a2, b); await settle(a2); await b.w.Steady.pull(); assert.equal(b.data().follow.data.log.length, 1); });
test('a mistyped code is refused on the phone', async () => { const W = await world(), a = W.phone(), b = W.phone(); onboard(a); b.tap('[data-act=role][data-v=follow]'); b.tap('[data-act=mkcode]'); await settle(b); const c = b.q('output').textContent, n = W.sent.length; for (const bad of ['', 'hello', c.slice(0, -2), c.slice(0, 9) + (c[9] === 'A' ? 'B' : 'A') + c.slice(10)]) { a.w.Steady.go('share'); a.q('#code').value = bad; a.tap('[data-act=share]'); await a.wait(20); assert.equal(a.data().share, null); } assert.equal(W.sent.length, n); });
test('the service refuses strangers, old copies, oversize and too many links', async () => {
  const { handle, store, m } = await world(), h = (n, c) => c.repeat(n), id = h(32, 'a'), R = h(64, '1'), T = h(64, '2'), J = h(20, '3'), go = (o, now = 1e12) => handle(JSON.stringify({ setup: 'TEST1', ...o }), store, { SETUP_CODE: 'TEST-1' }, now).then(r => r.status);
  assert.equal(await go({ op: 'create', id, read: R, join: J, setup: 'nope' }), 403); assert.equal((await handle(JSON.stringify({ op: 'create', id, read: R, join: J }), store, {})).status, 403);
  assert.equal(await go({ op: 'create', id, read: R, join: J }), 200); assert.equal(await go({ op: 'create', id, read: T, join: J }), 409); assert.equal(await go({ op: 'put', id, token: T, seq: 1, blob: 'AA' }), 403); assert.equal(await go({ op: 'claim', id, join: h(20, '4'), token: T }), 403); assert.equal(await go({ op: 'claim', id, join: J, token: T }), 200); assert.equal(await go({ op: 'claim', id, join: J, token: R }), 409);
  assert.equal(await go({ op: 'put', id, token: T, seq: 5, blob: 'AA' }), 200); assert.equal(await go({ op: 'put', id, token: T, seq: 5, blob: 'BB' }), 400); assert.equal(await go({ op: 'get', id, token: T }), 403); assert.equal(await go({ op: 'wipe', id, token: R }), 403); assert.equal(await go({ op: 'put', id, token: T, seq: 9, blob: 'A'.repeat(260001) }), 400);
  for (let i = 6; i < 155; i++) await go({ op: 'put', id, token: T, seq: i, blob: 'AA' }); assert.equal(await go({ op: 'put', id, token: T, seq: 999, blob: 'AA' }), 429);
  for (let i = 0; i < 19; i++) assert.equal(await go({ op: 'create', id: String(i).padStart(32, '0'), read: R, join: J }), 200); assert.equal(await go({ op: 'create', id: h(32, 'f'), read: R, join: J }), 429); assert.equal(m.size, 20); assert.equal(await go({ op: 'create', id: h(32, 'f'), read: R, join: J }, 1e12 + 8 * DAY), 200); assert.ok(m.size === 2);
  assert.equal((await handle('{', store)).status, 400); assert.equal(await go({ op: 'get', id: '../x', token: R }), 400);
});
test('what leaves the phone is only what the Sharing screen lists', async () => {
  const W = await world(), a = W.phone(), b = W.phone(); onboard(a, { pain: 4 }); await pair(W, a, b, true); train(a, 2); await settle(a); await b.w.Steady.pull(); const got = b.data().follow.data;
  assert.deepEqual(Object.keys(got).sort(), ['flags', 'log', 'stage', 'v']); assert.equal(got.flags, null); assert.equal(got.log[0].length, 4); assert.equal(got.log[0][3], 2);
  a.w.Steady.go('home'); a.tap('[data-act=newsign]'); a.tap('[data-act=sign][data-v=doctor]'); await settle(a); await b.w.Steady.pull(); assert.deepEqual(Object.keys(b.data().follow.data.flags[0]), ['t']);
  a.tap('[data-act=cleared]'); await settle(a); await b.w.Steady.pull(); assert.equal(b.data().follow.data.flags, null, 'cleared by a doctor is not a warning sign');
});
