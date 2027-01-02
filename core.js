/* The rules: starting check, which exercises to do today, and when to do more or less. No screens in here. */
(function (root) {
  'use strict';
  const DAY = 864e5, EX = root.EX;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const KEY = 'steady:data', KEEP = 'steady:previous';

  const fresh = () => ({
    v: 1, role: null,
    set: { theme: 'light', big: false, sound: true, voice: { w: false, h: true }, mins: 5, place: 'w', slow: false },
    check: null, plan: { stage: 1, dose: 0, good: 0, flare: 0, n: 0, since: 0 },
    slot: {}, seen: {}, off: {}, walk: { min: 5, good: 0, on: null, wait: null }, cur: null, log: [], flags: [], share: null, follow: null, savedAt: 0
  });
  /* Every new version only adds to what is saved, never clears it. */
  function upgrade(d) {
    const f = fresh(); if (!d || typeof d !== 'object' || !Array.isArray(d.log)) return null;
    const o = Object.assign(f, d); o.set = Object.assign(fresh().set, d.set); o.set.voice = Object.assign({ w: false, h: true }, d.set && d.set.voice);
    o.plan = Object.assign(fresh().plan, d.plan); o.flags = Array.isArray(d.flags) ? d.flags : []; o.slot = d.slot || {}; o.seen = d.seen || {}; o.off = d.off || {}; o.walk = Object.assign(fresh().walk, d.walk); o.cur = d.cur && Array.isArray(d.cur.items) ? d.cur : null;
    return o;
  }
  function load(store) {
    for (const k of [KEY, KEEP]) { try { const d = upgrade(JSON.parse(store.getItem(k))); if (d) return d; } catch (_) { /* try the previous copy */ } }
    return fresh();
  }
  function save(store, d) {
    const s = JSON.stringify(d), old = store.getItem(KEY);
    if (old && old !== s) { try { store.setItem(KEEP, old); } catch (_) { /* no room for a second copy */ } }
    store.setItem(KEY, s);
  }

  /* ---------- starting check ---------- */
  const AVOID = { knees: ['kneel', 'prop'], arms: ['shoulder', 'wrist', 'prop', 'over'], flat: ['supine'], dizzy: ['balance', 'floor'], bones: ['weight', 'end'], curve: [], bp: [] };
  /* a: {emergency, doctor, has:[], where:[], pain, stand:'easy'|'hard'|'no', wall:…, floor:…} */
  function judge(a) {
    if (a.emergency) return { blocked: 'now' };
    if (a.doctor) return { blocked: 'doctor', why: 'list' };
    if (a.pain >= 8 && !a.cleared) return { blocked: 'doctor', why: 'pain' };
    const avoid = new Set((a.has || []).flatMap(h => AVOID[h] || []));
    if (a.floor !== 'easy') avoid.add('floor');
    if (a.floor === 'no') avoid.add('kneel');
    let stage = 1;
    if (a.stand === 'easy' && a.wall === 'easy' && a.pain <= 3 && !(a.where || []).includes('leg')) stage = 2;
    return { blocked: null, stage, avoid: [...avoid], cap: (a.has || []).includes('bp') ? 8 : 0 };
  }

  /* ---------- choosing exercises ---------- */
  /* worked out again each time, so that a check answered in an older version also covers newer exercises */
  const avoids = d => { const c = d.check || {}; return new Set([...(c.avoid || []), ...(c.has || []).flatMap(h => AVOID[h] || []), ...((c.where || []).includes('leg') ? ['end'] : [])]); };
  const allowed = (d, e) => { const a = avoids(d); return !!e && !e.tags.some(t => a.has(t)); };
  /* standing: only moves that need no chair and no mat, for a one-minute session */
  function find(d, slot, place, lvl, standing) {
    const ok = e => allowed(d, e);
    if (standing) { for (let l = lvl; l >= 1; l--) { const e = EX.at(slot, 'w', l); if (e && e.st && ok(e)) return e; } return null; }
    const other = place === 'w' ? 'h' : 'w';
    for (const pl of [place, other]) for (let l = lvl; l >= 1; l--) { const e = EX.at(slot, pl, l); if (ok(e)) return e; }
    return null;
  }
  const level = (d, slot, place) => clamp(d.plan.stage + (d.slot[place + slot] || 0), 1, 4);
  function dose(d, e) {
    let [reps, hold] = e.dose[clamp(d.plan.dose, 0, 2)]; const cap = d.check && d.check.cap;
    if (cap && hold > cap && e.tags.includes('hold')) { reps = Math.min(6, Math.round(reps * hold / cap)); hold = cap; }
    return { reps, hold };
  }
  function setSeconds(e, q) { const [go, back, rest] = e.tempo; return e.sides * (q.reps * (go + q.hold + back) + (q.reps - 1) * rest) + (e.sides - 1) * 6; }
  const watchSeconds = (d, e) => (d.seen[e.id] || 0) >= 2 ? 6 : Math.round(e.tempo[0] + e.tempo[1] + 2 + Math.min(4, e.dose[0][1])) + 3;

  const ORDER = ['front', 'hips', 'back', 'side', 'post'];
  const lastDone = (d, key) => { const o = {}; for (const r of d.log) for (const id of r.x || []) { const e = EX.E[id]; if (e) o[key(e)] = Math.max(o[key(e)] || 0, r.t); } return o; };
  /* the loosening move that was done longest ago. One that hurt is left out for 30 days. */
  function loosening(d, place, standing, not) {
    const last = lastDone(d, e => e.id), all = Object.values(EX.E).filter(e => e.slot === 'loose' && e !== not && allowed(d, e) && !(d.off[e.id] && Date.now() - d.off[e.id] < 30 * DAY));
    const here = all.filter(e => standing ? e.st : e.place === place && !e.quick);
    return (here.length || standing ? here : all.filter(e => !e.quick)).sort((a, b) => (last[a.id] || 0) - (last[b.id] || 0))[0] || null;
  }
  /* as many repeats as fit into the seconds there are, or nothing */
  function fit(d, e, room) {
    const q = dose(d, e); if (e.loop) q.hold = clamp(room - e.tempo[0] - e.tempo[1], 10, 20);
    while (setSeconds(e, q) > room && q.reps > 1) q.reps--; while (setSeconds(e, q) > room && q.hold > (e.loop ? 10 : 5)) q.hold--;
    if (e.tags.includes('hold') && q.reps === 1) while (q.hold < Math.min(8, e.dose[2][1]) && setSeconds(e, { reps: 1, hold: q.hold + 1 }) <= room) q.hold++;
    return setSeconds(e, q) <= room ? q : null;
  }
  /* one minute: a standing strength move, and a loosening one if there is time for both */
  function quick(d) {
    const last = lastDone(d, e => e.slot), slots = ['side', 'back', 'front', 'post'].sort((a, b) => (last[a] || 0) - (last[b] || 0)), items = []; let left = 64;
    const put = (e, room) => { const q = e && fit(d, e, Math.min(room, left - 7)); if (!q) return false; const secs = setSeconds(e, q) + 7; items.push({ e, q, set: 1, secs }); left -= secs; return true; };
    for (const s of slots) { const e = find(d, s, 'w', level(d, s, 'w'), true); if (e && put(e, 38)) break; }
    const a = loosening(d, 'w', true); if (put(a, 30) && items.length === 1) put(loosening(d, 'w', true, a), 30);
    return { items: items.reverse(), secs: 64 - left, quick: true };
  }
  function build(d, mins, place) {
    if (mins === 1) return quick(d);
    const last = lastDone(d, e => e.slot);
    const slots = ORDER.slice().sort((a, b) => (last[a] || 0) - (last[b] || 0) || ORDER.indexOf(a) - ORDER.indexOf(b));
    const warms = place === 'h' ? ['h-brace', 'h-tilt'] : ['w-brace', 'w-rock'], avoid = [...avoids(d)];
    const warm = id => { const e = EX.E[id]; return e.tags.some(t => avoid.includes(t)) ? EX.E[id.replace('h-brace', 'w-brace').replace('h-tilt', 'w-rock')] : e; };
    const items = [], budget = mins * 60; let total = 0;
    const put = (e, set) => { const q = dose(d, e), s = setSeconds(e, q) + (set > 1 ? 12 : watchSeconds(d, e)); items.push({ e, q, set, secs: s }); total += s; };
    put(warm(warms[0]), 1); if (mins >= 10) put(warm(warms[1]), 1);
    const before = lastWork(d), had = before && (before.x || []).some(id => EX.E[id] && EX.E[id].slot === 'loose');
    if (mins >= 10 || (mins >= 5 && !had)) { const e = loosening(d, place); if (e) put(e, 1); }       // every long session, and every other five-minute one
    for (let round = 1; round <= 3; round++) for (const s of slots) {
      const e = find(d, s, place, level(d, s, place)); if (!e) continue;
      const q = dose(d, e), t = setSeconds(e, q) + (round > 1 ? 12 : watchSeconds(d, e));
      if (total + t > budget + 20 && items.length > 1) continue;
      if (round > 1 && !items.some(i => i.e === e)) continue;
      put(e, round);
    }
    const head = items.filter(i => i.e.slot === 'warm'), rest = items.filter(i => i.e.slot !== 'warm');
    rest.sort((a, b) => a.e.pos - b.e.pos || (b.e.slot === 'loose') - (a.e.slot === 'loose') || slots.indexOf(a.e.slot) - slots.indexOf(b.e.slot) || a.set - b.set);
    return { items: [...head, ...rest], secs: total };
  }
  /* the steps of one set, in order, with their seconds */
  function steps(e, q, slow) {
    const [go, back, rest] = e.tempo.map(x => x * (slow ? 1.4 : 1)), out = [];
    for (let side = 1; side <= e.sides; side++) {
      if (side > 1) out.push({ k: 'switch', s: 6, side, rep: 0 });
      for (let r = 1; r <= q.reps; r++) {
        out.push({ k: 'go', s: go, side, rep: r }); if (q.hold) out.push({ k: 'hold', s: q.hold, side, rep: r }); out.push({ k: 'back', s: back, side, rep: r });
        if (rest && r < q.reps) out.push({ k: 'rest', s: rest, side, rep: r });
      }
    }
    return out;
  }

  /* ---------- doing more or less ---------- */
  const median = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
  const usual = d => { const p = d.log.map(r => r.p).filter(x => x != null).slice(-3); return p.length ? median(p) : d.check ? d.check.pain : 0; };
  function down(d) { if (d.plan.dose > 0) d.plan.dose--; else if (d.plan.stage > 1) { d.plan.stage--; d.plan.dose = 1; d.plan.since = Date.now(); d.plan.n = 0; } d.plan.good = 0; }
  const worse = (p, rise) => rise >= 3 || (p >= 8 && rise >= 1);
  function flare(d) { d.plan.flare++; if (d.plan.flare < 2) return 'worse'; d.check.blocked = 'doctor'; d.check.why = 'worse'; return 'seen'; }
  function note(d, r) { let i = d.log.length; while (i && d.log[i - 1].t > r.t) i--; d.log.splice(i, 0, r); }   // kept in order of time
  const lastWork = d => { for (let i = d.log.length - 1; i >= 0; i--) if (!d.log[i].w) return d.log[i]; return null; };
  /* returns what happened: 'worse' | 'seen' | 'same' | 'more' | 'stage' | 'good' */
  function finish(d, r) {
    const was = usual(d), rise = r.p - was; if ((r.x || []).length) note(d, r);
    const p = d.plan; if (!p.since) p.since = r.t;
    for (const id of r.h || []) { const e = EX.E[id]; if (e && e.slot === 'loose') d.off[id] = r.t; else if (e && e.slot !== 'warm') { const k = (e.place === 'both' ? r.pl : e.place) + e.slot; d.slot[k] = clamp((d.slot[k] || 0) - 1, -3, 1); } }
    if (r.p == null) return 'same';                                  // cut short and never rated: it counts as done, and changes nothing else
    if (worse(r.p, rise)) { down(d); return flare(d); }
    p.flare = 0;
    if (rise >= 2 || (r.h || []).length || r.e) return 'same';
    const part = r.q ? 1 / 3 : 1; p.good += part; p.n += part;        // three one-minute sessions count as one
    if (p.good < 2.99) return 'good';
    if (p.dose < 2) { p.dose++; p.good = 0; return 'more'; }
    if (p.stage < 4 && p.n >= 5.99 && r.t - p.since >= 14 * DAY) {
      p.stage++; p.dose = 0; p.good = 0; p.n = 0; p.since = r.t;
      for (const k in d.slot) if (d.slot[k] > 0) d.slot[k] = 0; else if (d.slot[k] < 0) d.slot[k]++;   // an eased exercise catches up one step at a time
      return 'stage';
    }
    return 'good';
  }
  /* a walk: two more minutes after three good ones, two fewer after a bad one. It never changes the exercises. */
  function finishWalk(d, r) {
    const rise = r.p - usual(d), w = d.walk, goal = w.min; note(d, r); if (r.p == null) return 'same';
    if (worse(r.p, rise)) { w.min = Math.max(3, w.min - 2); w.good = 0; return flare(d); }
    d.plan.flare = 0; if (rise >= 2 || r.m < goal) return 'same';
    if (++w.good < 3 || w.min >= 30) return 'good'; w.min = Math.min(30, w.min + 2); w.good = 0; return 'further';
  }

  /* ---------- a session that was interrupted ---------- */
  const keep = (S, now) => ({ u: now, pl: S.pl, q: S.q ? 1 : 0, items: S.items.map(i => [i.e.id, i.q.reps, i.q.hold, i.set, Math.round(i.secs)]), i: S.i, done: S.done, hurt: S.hurt, worked: Math.round(S.worked), e: S.early ? 1 : 0, over: S.over ? 1 : 0 });
  const revive = c => ({ pl: c.pl, q: c.q, items: c.items.map(([id, reps, hold, set, secs]) => ({ e: EX.E[id], q: { reps, hold }, set, secs })), i: c.i, done: c.done.slice(), hurt: c.hurt.slice(), worked: c.worked, early: !!c.e, over: !!c.over });
  /* she can go on for the rest of that day, and for three hours past midnight */
  const fresh3 = (t, now) => now - t < 3 * 36e5 || new Date(t).toDateString() === new Date(now).toDateString();
  const alive = (c, now) => !!c && (c.done.length > 0 || c.hurt.length > 0) && fresh3(c.u, now) && c.items.every(i => EX.E[i[0]]);
  const record = (d, c, p, t) => { const r = { i: t.toString(36), t, m: Math.max(1, Math.round(c.worked / 60)), s: d.plan.stage, d: d.plan.dose, p, pl: c.pl, x: c.done, h: c.hurt }; if (c.e) r.e = 1; if (c.q) r.q = 1; return r; };
  const walked = (d, m, p, t) => ({ i: t.toString(36), t, m, s: d.plan.stage, d: d.plan.dose, p, pl: 'w', x: ['walk'], h: [], w: 1 });
  /* what was done is kept, once, and the rest is let go */
  function close(d) { const c = d.cur; if (!c) return; d.cur = null; if (c.done.length || c.hurt.length) finish(d, record(d, c, null, c.u)); }
  const minutes = (d, from, now) => { const m = Math.round((now - from) / 6e4); return m > 90 ? d.walk.min : m; };   // a walk nobody stopped counts as the one that was planned
  function closeWalk(d, now) { const w = d.walk; if (w.on) { const m = minutes(d, w.on, now); if (m >= 1) finishWalk(d, walked(d, m, null, Math.min(now, w.on + m * 6e4))); w.on = null; } if (w.wait) { finishWalk(d, walked(d, w.wait.m, null, w.wait.t)); w.wait = null; } }

  /* after a break, start lighter. Runs once for each break. */
  function comeBack(d, now) {
    const last = lastWork(d); if (!last || d.plan.gap === last.t) return null;
    const days = (now - last.t) / DAY; if (days < 8) return null;
    d.plan.gap = last.t; d.plan.good = 0; d.plan.flare = 0;
    if (days >= 28) { if (d.plan.stage > 1) { d.plan.stage--; d.plan.since = now; d.plan.n = 0; } d.plan.dose = 0; return 'long'; }
    d.plan.dose = days >= 14 ? 0 : Math.max(0, d.plan.dose - 1); return 'short';
  }
  const recheckDue = (d, now) => { const last = lastWork(d); return !!d.check && (now - (d.check.asked || d.check.at) > 90 * DAY || (!!last && now - last.t > 28 * DAY && (d.check.asked || d.check.at) < last.t + 28 * DAY)); };

  /* what someone following sees: no check answers, and a warning sign only when allowed */
  function snapshot(d, withFlags) {
    const f = d.flags[d.flags.length - 1];                          // only what the Sharing screen says, and nothing else
    return { v: 2, stage: d.plan.stage, log: d.log.slice(-800).map(r => [r.t, r.m, r.s, r.p]), flags: withFlags && f && f.k !== 'cleared' ? [{ t: f.t }] : null };
  }
  const unpack = s => ({ stage: s.stage, flags: s.flags, log: s.log.map(a => ({ t: a[0], m: a[1], s: a[2], p: a[3] })) });

  root.Core = { avoids, allowed, loosening, finishWalk, keep, revive, alive, fresh3, record, walked, close, closeWalk, minutes, DAY, KEY, KEEP, fresh, upgrade, load, save, judge, find, level, dose, setSeconds, watchSeconds, build, steps, usual, finish, comeBack, recheckDue, snapshot, unpack, clamp };
})(typeof window === 'undefined' ? globalThis : window);
