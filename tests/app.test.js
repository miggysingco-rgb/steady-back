const test = require('node:test'), assert = require('node:assert'), { open, onboard } = require('./harness'), DAY = 864e5;
const session = (x, p) => { x.tap('[data-act=start]'); const s = x.run(1500, () => x.d.body.className === 'v-after'); x.tap(`[data-act=score][data-v="${p}"]`); return s; };
const clean = x => assert.deepEqual(x.errors, []);

test('first run to first finished session, then reopen with everything kept', () => {
  const x = open(); onboard(x, { pain: 4, where: 'back', stand: 'hard', has: ['curve'] });
  assert.match(x.text(), /You start at step 1/); assert.match(x.text(), /scoliosis/i); x.tap('[data-go=home]');
  const s = session(x, 4); assert.ok(s > 200 && s < 360, 'five minute session took ' + s); assert.match(x.text(), /Done/); assert.equal(x.data().log.length, 1); assert.equal(x.data().log[0].p, 4);
  const y = open(x.store(), { now: x.now + DAY }); assert.equal(y.d.body.className, 'v-home'); assert.equal(y.data().log.length, 1); clean(x); clean(y);
});
test('a session needs only Start and one pain tap', () => { const x = open(); onboard(x); x.tap('[data-go=home]'); let taps = 0; x.d.addEventListener('click', () => taps++); session(x, 0); assert.equal(taps, 2); });
for (const mins of [2, 5, 10]) for (const place of ['w', 'h']) test(`${mins} min, ${place}: every screen of a session`, () => { const x = open(); onboard(x); x.tap('[data-go=home]'); x.tap(`[data-act=place][data-v=${place}]`); if (mins !== 5) x.tap(`[data-act=mins][data-v="${mins}"]`); const s = session(x, 0); assert.ok(Math.abs(s / 60 - mins) < mins * .3 + .3, s / 60 + ' min'); if (place === 'h') assert.ok(x.said.length > 5); else assert.equal(x.said.length, 0); clean(x); });
test('an emergency sign stops everything, also after a restart', () => {
  const x = open(); x.tap('[data-act=role]'); x.tap('[data-act=noinstall]'); x.tap('[data-act=yes]'); assert.match(x.text(), /Get emergency care now/);
  const y = open(x.store()); assert.match(y.text(), /Get emergency care now/); assert.equal(y.q('[data-act=start]'), null); y.w.Steady.go('home'); assert.equal(y.q('[data-act=start]'), null); assert.equal(y.q('[data-act=cleared]'), null);
  y.tap('[data-act=recheck]'); assert.match(y.text(), /any of these now/); clean(y);
});
test('a doctor sign stops, then goes on at step 1 once examined', () => {
  const x = open(); x.tap('[data-act=role]'); x.tap('[data-act=noinstall]'); x.tap('[data-act=none]'); x.tap('[data-act=yes]'); assert.match(x.text(), /See a doctor/); x.tap('[data-act=cleared]');
  x.tap('[data-act=next]'); x.tap('[data-act=where][data-v=""]'); x.tap('[data-act=pain][data-v="0"]'); for (const k of ['stand', 'wall', 'floor']) x.tap(`[data-act=${k}][data-v=easy]`); assert.equal(x.data().plan.stage, 1); x.tap('[data-go=home]'); assert.ok(x.q('[data-act=start]')); clean(x);
});
test('very bad pain in the check stops too, and can go on once examined', () => { const x = open(); onboard(x, { pain: 8 }); assert.match(x.text(), /Pain this strong/); x.tap('[data-act=cleared]'); x.tap('[data-act=stand][data-v=no]'); x.tap('[data-act=wall][data-v=no]'); x.tap('[data-act=floor][data-v=no]'); assert.equal(x.data().plan.stage, 1); assert.ok(x.data().check.avoid.includes('floor')); clean(x); });
test('it hurts: easier, skip, stop, warning sign', () => {
  const x = open(); onboard(x); x.tap('[data-go=home]'); x.tap('[data-act=start]'); x.run(600, () => x.w.Steady.session.i === 1 && x.w.Steady.clock.mode === 'work'); const was = x.w.Steady.clock.e.id;
  x.tap('[data-act=hurts]'); const t = x.w.Steady.clock.t; x.run(5); assert.equal(x.w.Steady.clock.t, t, 'paused behind the sheet'); x.tap('[data-act=hurt-easier]'); assert.notEqual(x.w.Steady.clock.e.id, was); assert.ok(x.w.Steady.clock.e.lvl < 2);
  x.run(900, () => x.d.body.className === 'v-after'); x.tap('[data-act=score][data-v="0"]'); const slots = Object.values(x.data().slot); assert.deepEqual(slots, [-1], 'one level easier next time, once'); assert.match(x.text(), /keep it as it is/);
  x.tap('[data-go=home]'); x.tap('[data-act=start]'); x.run(300, () => x.w.Steady.session.i === 1); x.tap('[data-act=hurts]'); x.tap('[data-act=newsign]'); x.tap('[data-act=sign][data-v=now]'); assert.match(x.text(), /Get emergency care now/); assert.equal(x.data().log.length, 2); assert.equal(x.data().flags.at(-1).k, 'now'); clean(x);
});
test('two bad days in a row stop the sessions', () => { const x = open(); onboard(x, { pain: 2 }); x.tap('[data-go=home]'); session(x, 2); x.tap('[data-go=home]'); session(x, 6); assert.match(x.text(), /Go easy/); x.tap('[data-go=home]'); session(x, 8); assert.match(x.text(), /twice in a row/); clean(x); x.tap('[data-act=cleared]'); assert.ok(x.q('[data-act=start]')); });
test('a repeat check that finds a doctor sign asks the rest again before going on', () => { const x = open(); onboard(x, { floor: 'no' }); x.tap('[data-go=home]'); x.w.Steady.go('more'); x.tap('[data-act=recheck]'); x.tap('[data-act=none]'); x.tap('[data-act=yes]'); x.tap('[data-act=cleared]'); assert.equal(x.d.body.className, 'v-check'); clean(x); });
test('good weeks move up, a long break eases back and asks again', () => {
  const x = open(); onboard(x, { stand: 'hard' }); x.tap('[data-go=home]'); let up = 0; for (let i = 0; i < 16; i++) { session(x, 0); if (/moved up/.test(x.text())) up = i + 1; x.now += 1.5 * DAY; x.tap('[data-go=home]'); } assert.ok(up >= 9, 'moved up after ' + up); assert.equal(x.data().plan.stage, 2);
  x.now += 30 * DAY; x.w.Steady.go('home'); assert.match(x.text(), /a little lighter/); assert.equal(x.data().plan.stage, 1); x.tap('[data-act=start]'); assert.match(x.text(), /any of these now/); x.tap('[data-act=nosign]'); assert.equal(x.d.body.className, 'v-session'); clean(x);
});
test('leaving the app pauses; end, skip, harder, slower, watch again', () => {
  const x = open(); onboard(x); x.tap('[data-go=home]'); x.tap('[data-act=start]'); x.run(30); Object.defineProperty(x.d, 'hidden', { value: true, configurable: true }); x.d.dispatchEvent(new x.w.Event('visibilitychange')); assert.match(x.text(), /Paused/); x.tap('[data-act=slow]'); assert.equal(x.data().set.slow, true);
  for (const a of ['watch', 'harder', 'easier', 'skip', 'skip']) { x.tap('[data-act=pause]'); if (x.q('#sheet').hidden) x.tap('[data-act=pause]'); x.tap(`#sheet [data-act=${a}]`); } x.tap('[data-act=end]'); x.tap('#sheet [data-act=stop]'); assert.ok(['v-after', 'v-home'].includes(x.d.body.className)); clean(x);
});
test('every quiet page opens, in both looks', () => { const x = open(); onboard(x); x.tap('[data-go=home]'); session(x, 2); for (const t of ['dark', 'light']) { x.data().set.theme = t; for (const v of ['home', 'more', 'plan', 'moves', 'share', 'progress', 'ready']) x.w.Steady.go(v); for (const id in x.w.EX.E) { x.w.Steady.go('moves'); x.tap(`[data-act=move][data-v=${id}]`); } } x.w.Steady.go('plan'); for (const a of x.all('a[href^="#"]')) assert.ok(x.q(a.getAttribute('href')), a.outerHTML); assert.doesNotMatch(x.text(), /undefined|NaN|null/); clean(x); });
test('saved entries from an older version and a damaged copy both open', () => { const x = open({ 'steady:data': '{broken', 'steady:previous': JSON.stringify({ v: 1, role: 'do', check: { at: 1, asked: Date.now(), pain: 2, avoid: [], stage: 1 }, log: [{ i: 'a', t: Date.now() - DAY, m: 5, s: 1, d: 0, p: 2, pl: 'w', x: [], h: [] }] }) }); assert.equal(x.d.body.className, 'v-home'); assert.equal(x.data().log.length, 1); clean(x); });
