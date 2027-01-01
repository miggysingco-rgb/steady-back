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
    slot: {}, seen: {}, log: [], flags: [], share: null, follow: null, savedAt: 0
  });
  /* Every new version only adds to what is saved, never clears it. */
  function upgrade(d) {
    const f = fresh(); if (!d || typeof d !== 'object' || !Array.isArray(d.log)) return null;
    const o = Object.assign(f, d); o.set = Object.assign(fresh().set, d.set); o.set.voice = Object.assign({ w: false, h: true }, d.set && d.set.voice);
    o.plan = Object.assign(fresh().plan, d.plan); o.flags = Array.isArray(d.flags) ? d.flags : []; o.slot = d.slot || {}; o.seen = d.seen || {};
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
  const AVOID = { knees: ['kneel', 'prop'], arms: ['shoulder', 'wrist', 'prop', 'over'], flat: ['supine'], dizzy: ['balance', 'floor'], bones: ['weight'], curve: [], bp: [] };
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
  function find(d, slot, place, lvl) {
    const avoid = (d.check && d.check.avoid) || [], ok = e => e && !e.tags.some(t => avoid.includes(t));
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
  function build(d, mins, place) {
    const last = {}; for (const r of d.log) for (const id of r.x || []) { const e = EX.E[id]; if (e) last[e.slot] = Math.max(last[e.slot] || 0, r.t); }
    const slots = ORDER.slice().sort((a, b) => (last[a] || 0) - (last[b] || 0) || ORDER.indexOf(a) - ORDER.indexOf(b));
    const warms = place === 'h' ? ['h-brace', 'h-tilt'] : ['w-brace', 'w-rock'], avoid = (d.check && d.check.avoid) || [];
    const warm = id => { const e = EX.E[id]; return e.tags.some(t => avoid.includes(t)) ? EX.E[id.replace('h-brace', 'w-brace').replace('h-tilt', 'w-rock')] : e; };
    const items = [], budget = mins * 60; let total = 0;
    const put = (e, set) => { const q = dose(d, e), s = setSeconds(e, q) + (set > 1 ? 12 : watchSeconds(d, e)); items.push({ e, q, set, secs: s }); total += s; };
    put(warm(warms[0]), 1); if (mins >= 10) put(warm(warms[1]), 1);
    for (let round = 1; round <= 3; round++) for (const s of slots) {
      const e = find(d, s, place, level(d, s, place)); if (!e) continue;
      const q = dose(d, e), t = setSeconds(e, q) + (round > 1 ? 12 : watchSeconds(d, e));
      if (total + t > budget + 20 && items.length > 1) continue;
      if (round > 1 && !items.some(i => i.e === e)) continue;
      put(e, round);
    }
    const head = items.filter(i => i.e.slot === 'warm'), rest = items.filter(i => i.e.slot !== 'warm');
    rest.sort((a, b) => a.e.pos - b.e.pos || slots.indexOf(a.e.slot) - slots.indexOf(b.e.slot) || a.set - b.set);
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
  const usual = d => { const p = d.log.slice(-3).map(r => r.p).filter(x => x != null); return p.length ? median(p) : d.check ? d.check.pain : 0; };
  function down(d) { if (d.plan.dose > 0) d.plan.dose--; else if (d.plan.stage > 1) { d.plan.stage--; d.plan.dose = 1; d.plan.since = Date.now(); d.plan.n = 0; } d.plan.good = 0; }
  /* returns what happened: 'worse' | 'seen' | 'same' | 'more' | 'stage' | 'good' */
  function finish(d, r) {
    const was = usual(d), rise = r.p - was; d.log.push(r);
    const p = d.plan; if (!p.since) p.since = r.t;
    for (const id of r.h || []) { const e = EX.E[id]; if (e && e.slot !== 'warm') { const k = (e.place === 'both' ? r.pl : e.place) + e.slot; d.slot[k] = clamp((d.slot[k] || 0) - 1, -3, 1); } }
    if (rise >= 3 || (r.p >= 8 && rise >= 1)) {
      p.flare++; down(d);
      if (p.flare >= 2) { d.check.blocked = 'doctor'; d.check.why = 'worse'; return 'seen'; }
      return 'worse';
    }
    p.flare = 0;
    if (rise >= 2 || (r.h || []).length || r.e) return 'same';
    p.good++; p.n++;
    if (p.good < 3) return 'good';
    if (p.dose < 2) { p.dose++; p.good = 0; return 'more'; }
    if (p.stage < 4 && p.n >= 6 && r.t - p.since >= 14 * DAY) {
      p.stage++; p.dose = 0; p.good = 0; p.n = 0; p.since = r.t;
      for (const k in d.slot) if (d.slot[k] > 0) d.slot[k] = 0; else if (d.slot[k] < 0) d.slot[k]++;   // an eased exercise catches up one step at a time
      return 'stage';
    }
    return 'good';
  }
  /* after a break, start lighter. Runs once for each break. */
  function comeBack(d, now) {
    const last = d.log[d.log.length - 1]; if (!last || d.plan.gap === last.t) return null;
    const days = (now - last.t) / DAY; if (days < 8) return null;
    d.plan.gap = last.t; d.plan.good = 0; d.plan.flare = 0;
    if (days >= 28) { if (d.plan.stage > 1) { d.plan.stage--; d.plan.since = now; d.plan.n = 0; } d.plan.dose = 0; return 'long'; }
    d.plan.dose = days >= 14 ? 0 : Math.max(0, d.plan.dose - 1); return 'short';
  }
  const recheckDue = (d, now) => { const last = d.log[d.log.length - 1]; return !!d.check && (now - (d.check.asked || d.check.at) > 90 * DAY || (!!last && now - last.t > 28 * DAY && (d.check.asked || d.check.at) < last.t + 28 * DAY)); };

  /* what someone following sees: no check answers, and a warning sign only when allowed */
  function snapshot(d, withFlags) {
    return { v: 1, stage: d.plan.stage, dose: d.plan.dose, start: d.check ? d.check.pain : null, log: d.log.slice(-800).map(r => [r.t, r.m, r.s, r.p, r.pl, (r.h || []).length, r.e ? 1 : 0]), flags: withFlags ? d.flags.slice(-20) : null };
  }
  const unpack = s => ({ stage: s.stage, dose: s.dose, start: s.start, flags: s.flags, log: s.log.map(a => ({ t: a[0], m: a[1], s: a[2], p: a[3], pl: a[4], hn: a[5], e: a[6] })) });

  root.Core = { DAY, KEY, KEEP, fresh, upgrade, load, save, judge, find, level, dose, setSeconds, watchSeconds, build, steps, usual, finish, comeBack, recheckDue, snapshot, unpack, clamp };
})(typeof window === 'undefined' ? globalThis : window);
