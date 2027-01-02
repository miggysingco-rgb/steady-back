/* Draws the moving person. Every exercise gives two poses (start and end);
   bone lengths never change, because the knees and elbows are solved from where the feet and hands are. */
(function (root) {
  'use strict';
  const L = { trunk: 32, neck: 13, thigh: 25, shank: 24, upper: 17, fore: 15 };
  const rad = d => d * Math.PI / 180;
  const vec = d => [Math.cos(rad(d)), -Math.sin(rad(d))];          // 90 = up
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const cw = v => [-v[1], v[0]];                                    // a quarter turn clockwise on screen
  const lerp = (a, b, k) => a + (b - a) * k;
  const mix = (a, b, k) => {
    if (a == null) return b; if (b == null) return a;
    if (typeof a === 'number') return lerp(a, b, k);
    if (Array.isArray(a)) return a.map((x, i) => mix(x, b[i], k));
    if (typeof a === 'object') { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = key === 'toe' ? lerp(a.toe || 0, b.toe || 0, k) : mix(a[key], b[key], k); return o; }
    return a;
  };
  function bend(r, p, l1, l2, side) {
    let dx = p[0] - r[0], dy = p[1] - r[1], d = Math.hypot(dx, dy) || 0.001;
    const full = l1 + l2 - 0.05, over = d > full ? d - full : 0;
    if (over) { dx *= full / d; dy *= full / d; d = full; }
    const u = [dx / d, dy / d], a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const j = add(add(r, u, a), [-u[1], u[0]], h * side);
    return { j, e: [r[0] + dx, r[1] + dy], over };
  }
  const n = x => (Math.round(x * 100) / 100);
  const pt = p => n(p[0]) + ' ' + n(p[1]);
  const disc = (c, r) => `M${n(c[0] - r)} ${n(c[1])}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
  /* a smooth closed outline through the points */
  function blob(ps) {
    let d = `M${pt(ps[0])}`; const m = ps.length, g = (i) => ps[(i + m) % m];
    for (let i = 0; i < m; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${pt(add(b, [c[0] - a[0], c[1] - a[1]], 1 / 6))} ${pt(add(c, [e[0] - b[0], e[1] - b[1]], -1 / 6))} ${pt(c)}`; }
    return d + 'Z';
  }
  /* muscle outline along a bone: rows of [how far along, half width at the front, half width at the back] */
  function muscle(a, b, rows, front) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], q = [-u[1] * front, u[0] * front];
    const len = Math.max(d, 1), at = (s, w) => add(add(a, u, s * len), q, w);
    return blob([...rows.map(r => at(r[0], r[1])), ...rows.slice().reverse().map(r => at(r[0], -r[2]))]);
  }
  const line = (a, b, rows, front) => {                              // a small fold at the knee
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], q = [-u[1] * front, u[0] * front];
    const P = rows.map(r => add(add(a, u, r[0] * d), q, r[1])); return `M${pt(P[0])}Q${pt(P[1])} ${pt(P[2])}`;
  };
  const THIGH = [[-0.14, 6, 7.4], [0.12, 7.4, 7.5], [0.42, 7.2, 6.8], [0.72, 5.9, 5.3], [0.94, 4.9, 4.5], [1.08, 3.4, 3.2]];
  const SHANK = [[-0.1, 3.4, 3.1], [0.06, 4.7, 4.3], [0.3, 4, 5.5], [0.56, 3.3, 4.4], [0.84, 2.7, 2.8], [1.04, 2.6, 2.6]];
  const UPPER = [[-0.14, 3.4, 3.8], [0.06, 4.9, 4.9], [0.34, 4.5, 4.6], [0.62, 4, 4], [0.9, 3.3, 3.3], [1.08, 2.4, 2.6]];
  const SLEEVE = [[-0.2, 3.6, 4.2], [0.04, 5.6, 5.7], [0.36, 5.5, 5.6], [0.62, 5.3, 5.3]];
  const FORE = [[-0.12, 2.5, 2.5], [0.08, 3.4, 3.5], [0.34, 3.5, 3.4], [0.7, 2.7, 2.6], [1, 2.2, 2.2]];

  function arm(part, sh, s, t, far) {
    let p = s.p; const b = s.b == null ? 1 : s.b;
    if (s.r) p = add(add(sh, cw(t), s.r[0]), t, s.r[1]);
    const k = s.j ? { j: s.j, e: p, over: 0 } : bend(sh, p, L.upper, L.fore, b);
    const sk = far ? 'skin-far' : 'skin', f = -(b || 1);
    part(sk, disc(k.e, 3.4)); part(sk, muscle(k.j, k.e, FORE, f));
    part(sk, muscle(sh, k.j, UPPER, f));
    part(far ? 'sleeve-far' : 'sleeve', muscle(sh, k.j, SLEEVE, f));
    return k;
  }
  function leg(part, hp, s, far, front) {
    const b = s.b == null ? -1 : s.b;
    let k = s.j ? { j: s.j, e: s.p, over: 0 } : bend(hp, s.p, L.thigh, L.shank, b);
    if (front && !s.j) k = { j: add(hp, [k.e[0] - hp[0], k.e[1] - hp[1]], L.thigh / (L.thigh + L.shank)), e: k.e, over: k.over };
    const f = vec(s.toe || 0), c = far ? '-far' : '', l = s.back ? '-far' : c;   // back: the shin points away from us, so it is darker
    part('shoe' + l, front && s.toe == null
      ? blob([add(k.e, [-3.4, -1]), add(k.e, [3.4, -1]), add(k.e, [4.8, 3.6]), add(k.e, [-4.8, 3.6])])
      : (() => { const o = add(k.e, cw(f), 0.4), P = (x, y) => add(add(o, f, x), cw(f), y); return blob([P(-4, -2.6), P(2.5, -3.2), P(8, -0.4), P(10.6, 1.6), P(10, 3.5), P(2, 3.6), P(-4.4, 3.5), P(-5, 0.5)]); })());
    part('sock' + l, muscle(add(k.j, [k.e[0] - k.j[0], k.e[1] - k.j[1]], 0.86), k.e, [[-0.1, 2.9, 2.9], [0.5, 2.9, 2.9], [1.2, 3, 3]], b));
    part('leg' + l, muscle(k.j, k.e, SHANK, b));
    part('leg' + c, muscle(hp, k.j, THIGH, b));
    part('crease' + c, line(hp, k.j, [[0.9, 1.6], [1, 3], [1.06, 0.8]], b));
    return k;
  }

  /* spine: a smooth curve from the hip through the waist to the shoulders */
  function solve(P) {
    const parts = [], part = (c, d) => parts.push({ c, d });
    const t = vec(P.t), fr = cw(t), hip = P.hip, chest = add(hip, t, L.trunk), c = P.c == null ? 1 : P.c, br = P.br || 0;
    const head = add(chest, vec(P.t + (P.h || 0)), L.neck), hd = vec(P.t + (P.h || 0)), hf = cw(hd);
    const at = (s, w) => { const k = s / L.trunk, bow = k > 0 && k < 1 ? Math.sin(Math.PI * k) * c : 0; return add(add(hip, t, s), fr, bow + w); };
    let near, far, kn, kf, zone = '';
    if (P.v === 'front') {
      const sw = 10, hw = 5.6, R = add(chest, fr, sw), Lf = add(chest, fr, -sw), HR = add(hip, fr, hw), HL = add(hip, fr, -hw);
      kf = leg(part, HL, P.lL, false, true);
      kn = leg(part, HR, P.lR, false, true);
      const F = (s, w) => add(add(hip, t, s), fr, w + (s > 0 && s < L.trunk ? Math.sin(Math.PI * s / L.trunk) * (P.bw || 0) : 0));   // bw: the trunk bends sideways
      const body = blob([F(37, -3.5), F(34.5, -8), F(29, -9.8), F(22, -9.6), F(12, -8.6), F(0, -10.6), F(0, 10.6), F(12, 8.6), F(22, 9.6), F(29, 9.8), F(34.5, 8), F(37, 3.5)]);
      const hips = blob([F(6, -8.6), F(0, -11), F(-7, -11), F(-9, 0), F(-7, 11), F(0, 11), F(6, 8.6)]);
      part('skin', muscle(chest, head, [[-0.1, 6, 6], [0.3, 4, 4], [0.8, 3.6, 3.6]], 1));
      const aL = s => arm(part, Lf, s, t, false), aR = s => arm(part, R, s, t, false);
      const trunk = () => {
        part('leg', hips); part('top', body);
      };
      if (P.armsBehind) { far = aL(P.aL); near = aR(P.aR); trunk(); } else { trunk(); far = aL(P.aL); near = aR(P.aR); }
      part('hair', blob([add(add(head, hd, 8.6), hf, 0), add(add(head, hd, 5), hf, 6.6), add(add(head, hd, -1), hf, 7.4), add(add(head, hd, -6), hf, 5), add(add(head, hd, -6), hf, -5), add(add(head, hd, -1), hf, -7.4), add(add(head, hd, 5), hf, -6.6)])); part('skin', blob([add(add(head, hd, 4), hf, -4.6), add(add(head, hd, 4), hf, 4.6), add(add(head, hd, -2), hf, 5.8), add(add(head, hd, -7), hf, 2.6), add(add(head, hd, -7), hf, -2.6), add(add(head, hd, -2), hf, -5.8)]));
      const s = P.zside || 1;
      zone = P.zone === 'hip' ? `M${pt(F(4, 10.5))}L${pt(F(-7, 11.5))}` : P.zone === 'shoulder' ? `M${pt(F(27, -7))}Q${pt(F(23, 0))} ${pt(F(27, 7))}`
        : `M${pt(F(21, 9.6 * s))}Q${pt(F(12, 6.4 * s))} ${pt(F(3, 9 * s))}`;
    } else {
      const A = P.an, B = P.af || P.an, sh = at(L.trunk - 2, 0);
      far = arm(part, sh, B, t, true);
      kf = leg(part, hip, P.lf || P.ln, true);
      part('skin', muscle(at(30, 0), head, [[-0.1, 5.4, 5.4], [0.3, 4, 4.4], [0.9, 3.4, 4]], 1));
      kn = leg(part, hip, P.ln, false);
      part('leg', blob([at(5, 7.4), at(0, 7.4), at(-6, 6), at(-8, 0), at(-7, -7), at(-2, -10.2), at(5, -8.2)]));
      part('top', blob([at(35.5, 2.6), at(31, 7), at(25, 9.4), at(20, 8.6), at(13, 7.6 + br), at(3, 8 + br * 0.5), at(-1.5, 1), at(0, -9.6), at(6, -8.2), at(12, -7.2), at(20, -8.2), at(27, -9), at(33, -6.6), at(36, -2.6)]));
      const Q = (x, y) => add(add(head, hf, x), hd, y);
      const tie = Q(-6.4, 3.4), low = tie[1] + 15 > 134;                // the ponytail hangs down, or lies on the floor
      const g = low ? [Math.sign(hd[0]) || 1, 0] : [0, 1], o = low ? [0, 0] : hf[1] > 0.45 ? [-Math.sign(hd[0]) * 0.95, 0.1] : [-Math.max(0.6, Math.abs(hf[0])) * Math.sign(hf[0] || 1), 0], G = (x, y) => add(add(tie, g, y), o, x);
      part('hair', blob(low ? [G(0, -1), [G(0, 4)[0], tie[1] - 1.5], [G(0, 11)[0], 131], [G(0, 14)[0], 133.5], [G(0, 8)[0], 134], [G(0, 0)[0], Math.min(134, tie[1] + 4)]] : [G(-0.5, -2.5), G(3.6, -1.6), G(6, 3), G(6, 9), G(3.4, 14), G(2.6, 8), G(0, 3)]));
      part('hair', disc(Q(-0.9, 1.2), 7.2));
      part('skin', blob([Q(0, 5), Q(4, 5), Q(6, 1.6), Q(7.6, -0.8), Q(5.8, -2), Q(5.2, -5.6), Q(1.6, -6.8), Q(-2.6, -3), Q(-2.4, 2)]));
      near = arm(part, sh, A, t, false);
      const path = (...r) => { let d = `M${pt(at(...r[0]))}`; for (let i = 1; i < r.length; i++) d += `L${pt(at(...r[i]))}`; return d; };
      const run = (s0, s1, w) => { const r = []; for (let i = 0; i <= 8; i++) { const s = lerp(s0, s1, i / 8); r.push([s, w(s)]); } return path(...r); };
      zone = P.zone === 'back' ? run(3, 25, s => -7.2 - 1.4 * Math.abs(s - 13) / 13) : P.zone === 'hip' ? run(-6.4, 4, s => -8.6 + 0.16 * (s + 1) * (s + 1) * 0.5)
        : P.zone === 'shoulder' ? run(17, 32, s => s > 28 ? -6.8 : -8) : run(3, 21, s => 6.9 + br * 0.9);
    }
    const warn = P.warn === 'leg' ? kn.e : P.warn === 'knee' ? kn.j : at(14, 0);
    return { parts, zone, warn, near: near.e, far: far.e, over: Math.max(near.over, far.over, kn.over, kf.over), joints: { knee: kn.j, kneeFar: kf.j, elbow: near.j, elbowFar: far.j, head, chest } };
  }

  const FLOOR = 136;
  function prop(p) {
    switch (p.k) {
      case 'wall': return `<rect class="wall" x="${p.s === 'l' ? p.x - 8 : p.x}" y="14" width="8" height="${FLOOR - 14}"/>`;
      case 'backwall': return `<rect class="backwall" x="${p.x}" y="14" width="${p.w}" height="${FLOOR - 14}"/>`;
      case 'chair': return `<g class="wood"><rect x="${p.x - 14}" y="112" width="32" height="5" rx="2"/><rect x="${p.x - 16}" y="72" width="4.5" height="64" rx="2"/><rect x="${p.x + 12}" y="116" width="4" height="20" rx="1.5"/></g>`;
      case 'desk': return `<g class="wood"><rect x="${p.x}" y="${p.y}" width="${p.w || 72}" height="5" rx="2"/><rect x="${p.x + (p.w || 72) - 12}" y="${p.y + 4}" width="4.5" height="${FLOOR - p.y - 4}"/><rect x="${p.x + 20}" y="${p.y + 4}" width="4.5" height="${FLOOR - p.y - 4}"/></g>`;
      case 'mat': return `<rect class="mat" x="${p.x}" y="${FLOOR}" width="${p.w}" height="4" rx="2"/>`;
      case 'deep': { const r = p.x + p.w, b = p.back, y = p.front || FLOOR; return `<path class="mat-top" d="M${p.x} ${y}L${p.x + 9} ${b}H${r - 5}L${r} ${y}Z"/><rect class="mat" x="${p.x}" y="${y}" width="${p.w}" height="4" rx="1.5"/>`; }   // a mat seen a little from above, with room for what lies behind
      case 'pillow': return `<rect class="pillow" x="${p.x}" y="${p.y}" width="${p.w || 20}" height="${p.hh || 7}" rx="${Math.min(3.4, (p.hh || 7) / 2)}"/>`;
    }
    return '';
  }
  const bagPath = h => { const x = h[0], y = h[1]; return `M${n(x - 2)} ${n(y + 1)}l-3 7h-3.5a2 2 0 0 0-2 2.2l1 12a2.4 2.4 0 0 0 2.4 2.3h14.2a2.4 2.4 0 0 0 2.4-2.3l1-12a2 2 0 0 0-2-2.2H${n(x + 5)}l-3-7`; };
  const boxPath = h => `M${n(h[0] - 1)} ${n(h[1] - 8)}h6.5a2.4 2.4 0 0 1 2.4 2.4v11a2.4 2.4 0 0 1-2.4 2.4h-6.5a2.4 2.4 0 0 1-2.4-2.4v-11a2.4 2.4 0 0 1 2.4-2.4Z`;
  const arrow = a => {
    const [p, q] = a, d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], w = [-u[1], u[0]], b = add(q, u, -5);
    return `<path class="arrow" d="M${pt(p)}L${pt(add(q, u, -3))}"/><path class="arrow-head" d="M${pt(q)}L${pt(add(b, w, 3.6))}L${pt(add(b, w, -3.6))}Z"/>`;
  };
  /* one walking cycle, p from 0 to 1: each foot rolls back on the floor, then swings forward above it */
  function gait(p) {
    const foot = q => { q = (q % 1 + 1) % 1; if (q < .6) { const k = q / .6; return { p: [100 + lerp(13, -14, k), 132 - (k > .8 ? (k - .8) * 12 : 0)], toe: k < .12 ? 14 * (1 - k / .12) : k > .7 ? -42 * (k - .7) / .3 : 0 }; }
      const k = (q - .6) / .4; return { p: [100 + lerp(-14, 13, ease(k)), 132 - 2.4 * (1 - k) - 6 * Math.sin(Math.PI * k)], toe: lerp(-42, 14, ease(k)) }; };
    const sw = Math.cos(p * Math.PI * 2), hand = d => ({ r: [1 + 10 * d, -29 + 2.4 * Math.abs(d) + (d > 0 ? 2 * d : 0)] });
    return { v: 'side', hip: [100, 84.6 - .9 * Math.cos(p * Math.PI * 4 + Math.PI)], t: 88, c: 1, h: 0, ln: foot(p), lf: foot(p + .5), an: hand(-sw), af: hand(sw) };
  }
  /* missing numbers are filled in, so that moving between two poses never jumps */
  const whole = P => { const o = Object.assign({ h: 0, br: 0, bw: 0 }, P); if (o.c == null) o.c = 1; if (o.v !== 'front' && !o.af) o.af = o.an; if (o.v !== 'front' && !o.lf) o.lf = o.ln; return o; };
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);

  /* a figure that can be set to any point between start (0) and end (1) */
  class Figure {
    constructor(host, ex, opt) {
      this.opt = opt || {}; const o = this.opt, src = ex.fig;
      const f = this.f = Object.assign({}, src, o.bad ? { arrows: null } : null);
      if (o.bad) { f.a = Object.assign({}, src.b, src.bad.from ? src.bad.p : null, src.bad.from, { v: src.a.v }); f.b = Object.assign({}, src.b, src.bad.p, { v: src.a.v }); }   // from the right way into the mistake
      f.a = whole(f.a); f.b = whole(f.b);
      const box = f.box || [10, 12, 200, 130], s0 = solve(Object.assign({}, o.bad ? f.b : f.a, { zone: f.zone, zside: f.zside, armsBehind: f.armsBehind }));
      host.innerHTML = `<svg class="fig" viewBox="${box.join(' ')}" role="img" aria-label="${ex.name}${o.bad ? o.right ? ', the right way' : ', the wrong way: ' + src.bad.why : ''}">` +
        `<g ${o.flip ? `transform="translate(${2 * box[0] + box[2]} 0) scale(-1 1)"` : ''}>` +
        `<path class="floor" d="M-60 ${f.line || FLOOR}H300"/>${(f.props || []).map(prop).join('')}` +
        `<g class="body">${s0.parts.map(p => `<path class="${p.c}"/>`).join('')}<path class="hold-thing"/><path class="zone"/></g>` +
        `${(f.arrows || []).map(arrow).join('')}${o.bad ? `<circle class="warn" cx="${n(s0.warn[0])}" cy="${n(s0.warn[1])}" r="17"/>` : ''}</g></svg>`;
      this.svg = host.firstElementChild;
      this.paths = [...this.svg.querySelectorAll('.body > path')];
      this.zone = this.paths.pop(); this.thing = this.paths.pop(); this.warn = this.svg.querySelector('.warn');
      this.set(o.k == null ? 1 : o.k, 1);
    }
    /* k: how far into the move. glow: how lit the working muscle is. pulse: thicker for a moment as it lights up */
    set(k, glow, pulse) {
      if (this.warn) this.warn.style.opacity = ease(k * 2.5 - 1.5);                                      // the red ring comes with the mistake
      const f = this.f, P = f.gait ? gait(k) : mix(f.a, f.b, k);
      P.v = f.a.v; P.zone = f.zone; P.zside = f.zside; P.armsBehind = f.armsBehind;
      if (f.march) { P.ln = mix(f.a.ln, f.b.ln, ease(k * 2)); P.lf = mix(f.a.lf, f.b.lf, ease(k * 2 - 1)); }   // one foot is always down
      const s = solve(P);
      for (let i = 0; i < this.paths.length; i++) this.paths[i].setAttribute('d', s.parts[i].d);
      this.zone.setAttribute('d', s.zone);
      this.zone.style.opacity = glow == null ? k : glow; this.zone.style.strokeWidth = 4 + 3 * (pulse || 0);
      if (f.hold) { this.thing.setAttribute('d', f.hold === 'box' ? boxPath(s.near) : bagPath(s.near)); this.thing.classList.toggle('bag', f.hold !== 'box'); }
      this.solved = s;
    }
  }

  /* ---------- timing ---------- */
  /* One part of a move, p from 0 to 1. The muscle lights up first, for up to 0.7 s, and then the body moves.
     Gives how far into the move, how lit the muscle is, and the short pulse as it lights up. */
  function part(e, kind, p, secs) {
    if (e.breath) return kind === 'go' ? [ease(p), 0, 0] : kind === 'hold' ? [1, 0, 0] : kind === 'back' ? [1 - ease(p), Math.min(1, p * 2.5), 0] : [0, 1 - p, 0];   // firm on the breath out
    if (kind === 'go') { const lead = Math.min(.7, secs * .3) / secs; return [ease((p - lead) / (1 - lead)), Math.min(1, p / lead), Math.max(0, 1 - Math.abs(p - lead) * secs / .35)]; }
    if (kind === 'hold') return [1, .85 + .15 * Math.cos(p * secs * 3), 0];
    return kind === 'back' ? [1 - ease(p), 1 - p, 0] : [0, 0, 0];
  }
  const swing = (e, t) => e.fig.gait ? t / e.loop : .5 - .5 * Math.cos(t * Math.PI * 2 / e.loop);
  function pose(e, t, hold) {                                        // where everything is, t seconds into one repeat
    if (e.loop) return [swing(e, t), 1, 0];
    const [go, back, rest] = e.tempo, h = hold == null ? Math.min(2.4, Math.max(.6, e.dose[0][1])) : hold, gap = Math.max(.8, rest * .6); t %= go + h + back + gap;
    return t < go ? part(e, 'go', t / go, go) : t < go + h ? part(e, 'hold', (t - go) / h, h) : t < go + h + back ? part(e, 'back', (t - go - h) / back, back) : part(e, 'rest', (t - go - h - back) / gap, gap);
  }
  const slip = t => { t %= 5; return t < 1.1 ? 0 : t < 2 ? ease((t - 1.1) / .9) : t < 3.5 ? 1 : t < 4.3 ? 1 - ease((t - 3.5) / .8) : 0; };   // the right way, into the mistake, and back
  root.Fig = { Figure, part, pose, slip, swing, solve, mix, ease, gait, whole, FLOOR, L };
})(typeof window === 'undefined' ? globalThis : window);
