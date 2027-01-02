/* Interrupted sessions, one-minute sessions, walks, and the count. */
const test = require('node:test'), assert = require('node:assert'), { open, onboard } = require('./harness'), MIN = 6e4, HOUR = 36e5, DAY = 864e5;
const NOON = new Date(2027, 0, 5, 12).getTime(), clean = x => assert.deepEqual(x.errors, []);
const start = (a, now = NOON) => { const x = open(undefined, { now }); onboard(x, a); x.tap('[data-go=home]'); return x; };
const again = (x, later = MIN) => open(x.store(), { now: x.now + later });                       // the phone closed the app; she opens it later
const until = (x, f, s = 900) => x.run(s, f), toItem = (x, n) => until(x, () => x.w.Steady.session.i === n), toEnd = x => until(x, () => x.d.body.className === 'v-after');
const face = (x, p) => x.tap(`[data-act=score][data-v="${p}"]`), plan = x => JSON.stringify(x.data().plan);

test('closed in the middle: one button goes on from the next exercise, and it counts once', () => {
  const x = start(); x.tap('[data-act=start]'); const ids = x.w.Steady.session.items.map(i => i.e.id + i.set), n = ids.length; toItem(x, 2); x.run(8);
  const y = again(x); assert.equal(y.d.body.className, 'v-home'); assert.match(y.text(), /Go on/); assert.equal(y.data().log.length, 0); assert.equal(y.all('.prog .full').length, 2); assert.equal(y.q('[data-act=mins]'), null);
  y.tap('[data-act=start]'); assert.equal(y.w.Steady.session.i, 2); assert.deepEqual(y.w.Steady.session.items.map(i => i.e.id + i.set), ids); assert.equal(y.all('.prog .full').length, 2);
  toEnd(y); face(y, 0); assert.equal(y.data().log.length, 1); const r = y.data().log[0]; assert.equal(r.x.length, n); assert.equal(r.p, 0); assert.equal(r.e, undefined); assert.ok(r.m >= 4 && r.m <= 6, r.m); assert.equal(y.data().plan.good, 1); assert.equal(y.data().cur, null);
  const z = again(y); assert.match(z.text(), /Start/); assert.equal(z.data().log.length, 1); [x, y, z].forEach(clean);
});
test('closed again and again, every exercise is still only done once', () => {
  let x = start(); x.tap('[data-act=start]'); const n = x.w.Steady.session.items.length;
  for (let i = 1; i < n; i++) { toItem(x, i); x = again(x, 20 * MIN); x.tap('[data-act=start]'); } toEnd(x); face(x, 0); assert.equal(x.data().log.length, 1); assert.equal(x.data().log[0].x.length, n); clean(x);
});
test('not finished that day: what was done counts on that day, and nothing else changes', () => {
  const x = start({ pain: 2 }); x.tap('[data-act=start]'); toItem(x, 3); const before = plan(x), day = new Date(x.now).toDateString();
  const y = again(x, 20 * HOUR); assert.match(y.text(), /Start/); assert.equal(y.data().log.length, 1); const r = y.data().log[0]; assert.equal(r.p, null); assert.equal(r.x.length, 3); assert.equal(new Date(r.t).toDateString(), day); assert.equal(y.data().cur, null);
  const a = JSON.parse(before), b = y.data().plan; for (const k of ['stage', 'dose', 'good', 'flare', 'n']) assert.equal(b[k], a[k], k); assert.match(y.q('.tally').textContent, /^1/); assert.equal(again(y).data().log.length, 1);
  y.w.Steady.go('progress'); assert.match(y.text(), /not rated/); assert.doesNotMatch(y.text(), /null|undefined|NaN/); [x, y].forEach(clean);
});
test('closed before the first exercise was finished: nothing is logged and it starts fresh', () => { const x = start(); x.tap('[data-act=start]'); x.run(15); const y = again(x); assert.match(y.text(), /Start/); assert.equal(y.data().log.length, 0); assert.equal(y.data().cur, null); clean(y); });
test('just past midnight she can still go on', () => { const x = start({}, new Date(2027, 0, 5, 23, 40).getTime()); x.tap('[data-act=start]'); toItem(x, 2); const y = again(x, 50 * MIN); assert.match(y.text(), /Go on/); clean(y); });
test('closed at the last question: it is asked again, and the next day it lets go', () => {
  const x = start(); x.tap('[data-act=start]'); toEnd(x); const y = again(x); assert.equal(y.d.body.className, 'v-after'); face(y, 0); assert.equal(y.data().log.length, 1); assert.equal(y.data().plan.good, 1);
  const z = again(x, 30 * HOUR); assert.equal(z.d.body.className, 'v-home'); assert.equal(z.data().log.length, 1); assert.equal(z.data().log[0].p, null); assert.equal(z.data().plan.good, 0); [x, y, z].forEach(clean);
});
test('I have to go, and That\u2019s enough for today', () => {
  const x = start(); x.tap('[data-act=start]'); toItem(x, 2); x.tap('[data-act=end]'); assert.match(x.text(), /I have to go/); x.tap('[data-act=leave]'); assert.equal(x.d.body.className, 'v-home'); assert.match(x.text(), /Go on/); assert.equal(x.w.Steady.session, null);
  x.tap('[data-act=enough]'); assert.equal(x.d.body.className, 'v-after'); face(x, 0); assert.match(x.text(), /Done/); const r = x.data().log[0]; assert.equal(x.data().log.length, 1); assert.equal(r.e, 1); assert.equal(r.x.length, 2); assert.equal(x.data().plan.good, 0); assert.equal(x.data().plan.flare, 0);
  x.tap('[data-go=home]'); x.tap('[data-act=start]'); x.run(5); x.tap('[data-act=end]'); x.tap('[data-act=leave]'); assert.match(x.text(), /Start/); assert.equal(x.data().log.length, 1); clean(x);
});
test('left open on the pause sheet overnight: a new day starts new', () => {
  const x = start(); x.tap('[data-act=start]'); toItem(x, 2); const hide = v => { Object.defineProperty(x.d, 'hidden', { value: v, configurable: true }); x.d.dispatchEvent(new x.w.Event('visibilitychange')); };
  hide(true); assert.match(x.text(), /Paused/); x.now += 5 * MIN; hide(false); assert.equal(x.d.body.className, 'v-session'); hide(true); x.now += 20 * HOUR; hide(false); assert.equal(x.d.body.className, 'v-home'); assert.match(x.text(), /Start/); assert.ok(x.q('#sheet').hidden); assert.equal(x.data().log.length, 1); clean(x);
});
test('an exercise that hurt is remembered even if the session is never finished', () => { const x = start(); x.tap('[data-act=start]'); until(x, () => x.w.Steady.session.i === 1 && x.w.Steady.clock.mode === 'work'); const s = x.w.Steady.clock.e.slot; x.tap('[data-act=hurts]'); x.tap('[data-act=hurt-skip]'); const y = again(x, 2 * DAY); assert.equal(Object.values(y.data().slot)[0], -1); assert.ok(Object.keys(y.data().slot)[0].endsWith(s)); assert.equal(y.data().plan.flare, 0); clean(y); });
test('a warning sign or a new check closes what was open, once', () => {
  const x = start(); x.tap('[data-act=start]'); toItem(x, 2); const y = again(x); y.tap('[data-act=newsign]'); y.tap('[data-act=sign][data-v=doctor]'); assert.equal(y.d.body.className, 'v-blocked'); assert.equal(y.data().log.length, 1); assert.equal(y.data().cur, null); const z = again(y); assert.equal(z.d.body.className, 'v-blocked'); assert.equal(z.data().log.length, 1);
  const q = again(x); q.w.Steady.go('more'); q.tap('[data-act=recheck]'); assert.equal(q.data().log.length, 1); assert.equal(q.data().cur, null); [y, z, q].forEach(clean);
});
test('one minute: standing moves only, about a minute, at every step and with every limit', () => {
  for (const stage of [1, 2, 3, 4]) for (const dose of [0, 1, 2]) { const x = start(); Object.assign(x.data().plan, { stage, dose }); x.w.Steady.go('home'); x.tap('[data-act=mins][data-v="1"]'); assert.match(x.text(), /1 minute/); assert.match(x.text(), /Standing, in any clothes/); assert.equal(x.q('[data-act=place]'), null);
    for (let i = 0; i < 6; i++) { const b = x.w.Core.build(x.data(), 1, 'h'); assert.ok(b.items.length >= 1 && b.items.length <= 2); assert.ok(b.secs >= 40 && b.secs <= 66, b.secs); for (const t of b.items) { assert.ok(t.e.st && !t.e.kit, t.e.id); assert.ok(!t.e.tags.some(g => ['floor', 'kneel', 'supine', 'sidelie', 'prop'].includes(g))); } x.data().log.push({ i: 'q' + i, t: x.now + i, x: b.items.map(t => t.e.id), h: [], p: 0, m: 1, s: stage }); } }
  for (const has of [['arms'], ['dizzy'], ['arms', 'dizzy', 'knees', 'flat', 'bones', 'bp']]) { const x = start({ has, where: 'leg' }); const b = x.w.Core.build(x.data(), 1, 'w'); assert.ok(b.items.length); for (const t of b.items) assert.ok(x.w.Core.allowed(x.data(), t.e), t.e.id); }
});
test('one minute: run for real, and three of them count as one', () => {
  const x = start(); x.tap('[data-act=place][data-v=h]'); x.tap('[data-act=mins][data-v="1"]'); for (let i = 1; i <= 3; i++) { x.tap('[data-act=start]'); const s = toEnd(x); assert.ok(s < 85, s); face(x, 0); x.tap('[data-go=home]'); assert.ok(Math.abs(x.data().plan.good - i / 3) < .01); x.now += 3 * HOUR; }
  assert.equal(x.data().log.length, 3); assert.equal(x.data().plan.dose, 0); assert.equal(x.data().log[0].pl, 'w'); assert.equal(x.said.length, 0); clean(x);
});
test('the count only goes up, and home and done show no missed days', () => { const x = start(); for (let i = 1; i <= 3; i++) { x.tap('[data-act=start]'); toEnd(x); face(x, 0); assert.ok(x.q('.tally').textContent.startsWith(String(i))); assert.equal(x.q('.week'), null); x.now += 9 * DAY; x.tap('[data-go=home]'); assert.ok(x.q('.tally').textContent.startsWith(String(i))); assert.equal(x.q('.week'), null); if (x.q('#sheet').hidden === false) x.tap('[data-act=nosign]'); } x.w.Steady.go('progress'); assert.equal(x.q('.week'), null); clean(x); });
test('a walk: the clock counts while the phone is locked or the app is closed', () => {
  const x = start(); x.tap('[data-act=walk]'); assert.equal(x.d.body.className, 'v-walk'); x.run(3); assert.match(x.text(), /0:03/); x.now += 3 * MIN; x.run(1); assert.match(x.text(), /Halfway/);
  const y = again(x, 3 * MIN); assert.equal(y.d.body.className, 'v-walk'); y.run(1); assert.match(y.text(), /That\u2019s your 5 minutes/); y.tap('[data-act=walkend]'); const z = again(y); assert.equal(z.d.body.className, 'v-after'); face(z, 0); const r = z.data().log[0]; assert.equal(z.data().log.length, 1); assert.equal(r.w, 1); assert.ok(r.m >= 6 && r.m <= 7, r.m); assert.equal(z.data().plan.good, 0); assert.match(z.text(), /A good walk/); [x, y, z].forEach(clean);
});
test('walks grow by themselves, ease off after a bad day, and never change the exercises', () => {
  const x = start({ pain: 2 }), walk = (m, p) => { x.w.Steady.go('home'); x.tap('[data-act=walk]'); x.now += m * MIN; x.tap('[data-act=walkend]'); face(x, p); }; for (let i = 0; i < 3; i++) walk(6, 2); assert.equal(x.data().walk.min, 7); assert.match(x.text(), /2 minutes longer/); walk(7, 6); assert.equal(x.data().walk.min, 5); assert.match(x.text(), /Go easy/); assert.equal(x.data().plan.dose, 0); walk(5, 2); assert.equal(x.data().plan.flare, 0);
  for (let i = 0; i < 60; i++) walk(31, 2); assert.equal(x.data().walk.min, 30); x.w.Steady.go('home'); x.tap('[data-act=walk]'); x.now += 20 * 1000; x.tap('[data-act=walkend]'); assert.equal(x.d.body.className, 'v-home'); assert.equal(x.data().log.length, 65);
  x.tap('[data-act=walk]'); const y = again(x, 15 * HOUR); assert.equal(y.d.body.className, 'v-home'); assert.equal(y.data().log.at(-1).m, 30); assert.equal(y.data().log.at(-1).p, null); [x, y].forEach(clean);
});
test('a walk in the middle of an open session leaves the session open', () => { const x = start(); x.tap('[data-act=start]'); toItem(x, 2); const y = again(x); y.tap('[data-act=walk]'); y.now += 6 * MIN; y.tap('[data-act=walkend]'); face(y, 0); y.tap('[data-go=home]'); assert.match(y.text(), /Go on/); y.tap('[data-act=start]'); assert.equal(y.w.Steady.session.i, 2); toEnd(y); face(y, 0); assert.equal(y.data().log.length, 2); clean(y); });
test('walks alone do not hide a break from the exercises', () => { const x = start(); x.tap('[data-act=start]'); toEnd(x); face(x, 0); for (let i = 0; i < 10; i++) { x.now += DAY; x.w.Steady.go('home'); if (!x.q('.note')) { x.tap('[data-act=walk]'); x.now += 6 * MIN; x.tap('[data-act=walkend]'); face(x, 0); } } x.w.Steady.go('home'); assert.ok(x.data().plan.gap); clean(x); });
test('loosening moves come by themselves, respect the check, and one that hurt stays away', () => {
  const x = start(), C = x.w.Core, d = x.data(), loose = b => b.items.filter(i => i.e.slot === 'loose').map(i => i.e.id); for (const pl of ['w', 'h']) assert.equal(loose(C.build(d, 10, pl)).length, 1); assert.equal(loose(C.build(d, 5, 'w')).length, 1); d.log.push({ i: 'a', t: x.now, x: ['w-loose1'], h: [], p: 0, m: 5, s: 1 }); assert.equal(loose(C.build(d, 5, 'w')).length, 0); assert.deepEqual([...loose(C.build(d, 10, 'w'))], ['w-loose2']);
  C.finish(d, { i: 'b', t: x.now, x: ['w-loose2'], h: ['w-loose2'], p: 0, m: 5, s: 1, pl: 'w' }); assert.deepEqual([...loose(C.build(d, 10, 'w'))], ['w-loose1']); assert.deepEqual(Object.keys(d.slot), []);
  const y = start({ has: ['bones', 'dizzy'] }); y.data().check.avoid = ['weight']; for (let i = 0; i < 8; i++) for (const pl of ['w', 'h']) for (const m of [1, 5, 10]) { const b = y.w.Core.build(y.data(), m, pl); for (const t of b.items) if (t.e.slot === 'loose') assert.ok(!t.e.tags.some(g => ['end', 'balance'].includes(g)), t.e.id); y.data().log.push({ i: '' + i, t: y.now + i, x: b.items.map(t => t.e.id), h: [], p: 0 }); } y.w.Steady.go('home'); assert.equal(y.q('[data-act=walk]'), null, 'no walk timer when unsteady'); clean(y);
});
test('entries of 1.1.1 open unchanged', () => { const old = { v: 1, role: 'do', set: { theme: 'dark', big: true, sound: false, voice: { w: true, h: true }, mins: 2, place: 'h', slow: true }, check: { at: NOON - DAY, asked: NOON - DAY, pain: 2, has: ['curve'], where: ['back'], ok: null, blocked: null, stage: 2, avoid: ['floor'], cap: 0 }, plan: { stage: 2, dose: 1, good: 2, flare: 0, n: 5, since: NOON - 9 * DAY }, slot: { wside: -1 }, seen: { 'w-brace': 4 }, log: [1, 2, 3].map(i => ({ i: 'k' + i, t: NOON - (5 - i) * DAY, m: 5, s: 2, d: 0, p: 2, pl: 'w', x: ['w-brace'], h: [] })), flags: [], share: { id: 'x', on: false }, follow: null, savedAt: 5 }; const x = open({ 'steady:data': JSON.stringify(old) }, { now: NOON }), d = x.data(); for (const k of ['role', 'set', 'plan', 'slot', 'seen', 'log', 'check', 'share']) assert.deepEqual(JSON.parse(JSON.stringify(d[k])), old[k], k); assert.match(x.text(), /2 minutes/); x.tap('[data-act=start]'); toEnd(x); face(x, 2); assert.equal(x.data().log.length, 4); assert.equal(x.data().plan.dose, 2); clean(x); });
test('the muscle lights up before the body moves, mistakes move, and the ring fills in a hold', () => {
  const x = start(); x.w.Steady.go('moves'); x.tap('[data-act=move][data-v=w-front2]'); const el = x.q('.scene'), zone = el.querySelector('.zone'), body = () => el.querySelector('.top').getAttribute('d'), still = body(); x.run(.5, null, true); assert.equal(body(), still); assert.ok(+zone.style.opacity > .5); x.run(1.5, null, true); assert.notEqual(body(), still);
  const w = x.q('[data-mode=bad] .warn'); const seen = new Set(); x.run(5, () => { seen.add(+w.style.opacity > .9 ? 'wrong' : +w.style.opacity < .1 ? 'right' : 'between'); return false; }, true); assert.deepEqual([...seen].sort(), ['between', 'right', 'wrong']);
  x.w.Steady.go('home'); x.tap('[data-act=start]'); until(x, () => { const c = x.w.Steady.clock; return c.mode === 'work' && c.steps[c.n] && c.steps[c.n].k === 'hold' && c.it.q.hold >= 3 && c.t > 1; }); assert.ok(x.q('#ring').classList.contains('on')); const o = parseFloat(x.q('#ring').lastElementChild.style.strokeDashoffset); x.run(1); assert.ok(parseFloat(x.q('#ring').lastElementChild.style.strokeDashoffset) < o); clean(x);
});

test('side-lying moves show the knee bent, so nobody copies a full side plank', () => {
  const { Fig, EX } = globalThis.Fig ? globalThis : (require('../app/figure.js'), require('../app/exercises.js'), globalThis);
  const angle = (h, k, f) => { const a = [h[0] - k[0], h[1] - k[1]], b = [f[0] - k[0], f[1] - k[1]]; return Math.acos((a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b)) * 180 / Math.PI; };
  for (const id of ['h-side1', 'h-side2', 'h-side3', 'h-side4']) for (const P of [EX.E[id].fig.a, EX.E[id].fig.b]) {
    assert.ok(angle(P.hip, P.lL.j, P.lL.p) < 115, id + ' lower knee');
    if (id === 'h-side2' || id === 'h-side3') assert.ok(angle(P.hip, P.lR.j, P.lR.p) < 125, id + ' upper knee');
  }
});
