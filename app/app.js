/* The screens. One Start button, a session to follow along with, and one tap at the end. */
(function () {
  'use strict';
  const { Core, EX, Fig, INFO, Sync } = window, $ = s => document.querySelector(s), app = $('#app'), sheet = $('#sheet');
  const store = window.localStorage;
  let D = Core.load(store), touched = false, view = 'home', figs = [], S = null, K = null, raf = 0, offlineReady = false;
  const now = () => Date.now(), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const save = () => { D.savedAt = now(); try { Core.save(store, D); } catch (_) { toast('This phone could not save. Free some space, then try again.'); } };
  const toast = t => { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => { e.className = ''; }, 5000); };
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const day = t => new Date(t).toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short' });
  const ago = t => { const m = Math.round((now() - t) / 6e4); return m < 2 ? 'just now' : m < 60 ? m + ' minutes ago' : m < 1440 ? Math.round(m / 60) + (m < 90 ? ' hour ago' : ' hours ago') : day(t); };

  /* ---------- small drawings ---------- */
  const I = {
    gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>', back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>', pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3.6"/>', hurt: '<path d="M13 3L6 13h5l-1 8 8-11h-5z"/>', skip: '<path d="M6 6l8 6-8 6zM18 6v12"/>',
    again: '<path d="M5 12a7 7 0 1 0 2.4-5.3M5 4v4h4"/>', voice: '<path d="M4 10v4h3.5L12 18V6L7.500 10zM15.5 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>', mute: '<path d="M4 10v4h3.5L12 18V6L7.500 10zM16 10l5 5M21 10l-5 5"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', link: '<circle cx="8" cy="9" r="3"/><circle cx="17" cy="10" r="2.400"/><path d="M2.500 19c.6-3.500 2.700-5 5.500-5s4.900 1.500 5.500 5M15 14.500c3-.4 5.200 1 5.800 4"/>', chair: '<path d="M7 3v9h9v8M7 12v8M7 8"/>', mat: '<path d="M3 17h18M4.500 13.500a2 2 0 1 0 0-.01M8 14h5l3-4 3 4"/>',
    list: '<path d="M5 6h14M5 12h14M5 18h9"/>', chart: '<path d="M4 19V5M4 19h16M7 14l4-4 3 2 5-6"/>', easy: '<path d="M12 5v14M6 13l6 6 6-6"/>', hard: '<path d="M12 19V5M6 11l6-6 6 6"/>', walk: '<circle cx="13" cy="4.200" r="1.700" fill="currentColor"/><path d="M8 11.500l3.200-3.300h2.300l1.600 3 3 1.300M12.300 8.500L11 14l3.300 2.800.9 4.200M11 14l-1.200 3.500L6.500 21"/>', later: '<path d="M14 4h5v16h-5M4 12h10M10.500 8.500L14 12l-3.500 3.500"/>', slow: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>'
  };
  const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const face = v => { const q = (5 - v) / 5, y = 27 + (q < 0 ? 3 : 0), b = v >= 6 ? 3 : v === 4 ? 1.2 : 0;
    return `<svg class="face" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><path d="M12 ${14 + b * .5}l5 ${-b}M28 ${14 + b * .5}l-5 ${-b}"/><circle class="eye" cx="14.500" cy="19" r="1.900"/><circle class="eye" cx="25.500" cy="19" r="1.900"/><path d="M12.500 ${y}Q20 ${y + q * 8} 27.500 ${y}"/>${v >= 9 ? '<path d="M11 23.500q-2 3 0 4.500q2-1.500 0-4.500M29 23.500q-2 3 0 4.500q2-1.500 0-4.500"/>' : ''}</svg>`; };
  const WORDS = { 0: 'No pain', 2: 'A little', 4: 'Some', 6: 'A lot', 8: 'Very bad', 10: 'Worst' };
  const faces = (act, sel) => `<div class="faces">${[0, 2, 4, 6, 8, 10].map(v => `<button class="facebtn f${v}" data-act="${act}" data-v="${v}" ${sel === v ? 'aria-pressed="true"' : ''}>${face(v)}<b>${v}</b><span>${WORDS[v]}</span></button>`).join('')}</div>`;
  const stairs = stage => `<div class="stairs" role="img" aria-label="Step ${stage} of 4: ${INFO.stages[stage - 1].name}">${INFO.stages.map((s, i) => `<div class="stair s${i + 1} ${i + 1 < stage ? 'past' : i + 1 === stage ? 'here' : ''}">${i + 1 === stage ? '<i class="me"></i>' : ''}<b>${i + 1}</b></div>`).join('')}</div>`;
  const week = log => { const t = new Date(); t.setHours(0, 0, 0, 0); let h = ''; for (let i = 6; i >= 0; i--) { const a = new Date(t); a.setDate(a.getDate() - i); const b = new Date(a); b.setDate(b.getDate() + 1); const on = log.some(r => r.t >= +a && r.t < +b); h += `<span class="${on ? 'on' : ''}${i ? '' : ' today'}"><i>${on ? ic('check') : ''}</i>${a.toLocaleDateString('en', { weekday: 'narrow' })}</span>`; } return `<div class="week" role="img" aria-label="${new Set(log.filter(r => r.t > +t - 6 * 864e5).map(r => new Date(r.t).toDateString())).size} days with a session in the last 7 days">${h}</div>`; };
  /* a count that only goes up. There is no row of missed days. */
  const tally = (n, was) => `<div class="tally"><b${was ? ' class="up"' : ''}>${n.toLocaleString('en')}</b><span>${n === 1 ? 'session' : 'sessions'}<br>done</span></div>`;
  const mins = n => n + (n === 1 ? ' minute' : ' minutes');
  const bodyPic = z => `<svg viewBox="0 0 60 120" aria-hidden="true"><g class="bp"><circle cx="30" cy="12" r="8"/><path d="M18 25q12-6 24 0l4 30-5 1-3-19-1 21h-14l-1-21-3 19-5-1z"/><path d="M22 57h16l1 30-2 27h-5l-2-44-2 44h-5l-2-27z"/></g>${{ back: '<path class="spot" d="M24 42h12v12H24z"/>', thigh: '<path class="spot" d="M24 42h12v12H24z"/><path class="spot" d="M31 58h7l1 24h-7z"/>', leg: '<path class="spot" d="M24 42h12v12H24z"/><path class="spot" d="M31 58h7l1 29-2 26h-5z"/>' }[z]}</svg>`;

  /* ---------- moving pictures on ordinary screens ---------- */
  function mountFigs() {
    figs = [...app.querySelectorAll('[data-fig]'), ...sheet.querySelectorAll('[data-fig]')].map(h => {
      const e = EX.E[h.dataset.fig], mode = h.dataset.mode || 'loop', bad = mode === 'bad', moves = (mode === 'loop' || bad) && !still();
      const f = new Fig.Figure(h, e, bad ? { bad: 1, k: moves ? 0 : 1 } : mode === 'right' ? { bad: 1, right: 1, k: 0 } : { k: mode === 'start' || (mode === 'loop' && moves) ? 0 : 1 });
      return moves ? { f, e, bad, t: 0 } : null;
    }).filter(Boolean);
  }
  const { part, pose, slip, swing } = Fig;
  let prev = 0;
  function frame(ts) {
    const speed = window.__speed || 1, dt = Math.min(.1, (ts - prev) / 1000 || 0) * speed; prev = ts;
    for (const x of figs) { x.t += dt; if (x.bad) x.f.set(slip(x.t), 1); else x.f.set(...pose(x.e, x.t)); }
    if (K && !K.paused) tick(dt); else if (view === 'walk') strolling();
    raf = requestAnimationFrame(frame);
  }

  /* the ring that fills around the picture */
  let ringL = 0;
  function ring() {
    const el = $('#ring'); if (!el) return; const w = el.clientWidth || 300, h = el.clientHeight || 300, m = 6, q = 20, x = w - m, y = h - m;
    const d = `M${w / 2} ${m}H${x - q}A${q} ${q} 0 0 1 ${x} ${m + q}V${y - q}A${q} ${q} 0 0 1 ${x - q} ${y}H${m + q}A${q} ${q} 0 0 1 ${m} ${y - q}V${m + q}A${q} ${q} 0 0 1 ${m + q} ${m}Z`;
    ringL = 2 * (w - 2 * m - 2 * q) + 2 * (h - 2 * m - 2 * q) + 2 * Math.PI * q; el.setAttribute('viewBox', `0 0 ${w} ${h}`);
    for (const p of el.children) p.setAttribute('d', d); el.lastElementChild.style.strokeDasharray = ringL;
  }
  const fill = k => { const el = $('#ring'); if (!el) return; el.classList.toggle('on', k != null); if (k != null) el.lastElementChild.style.strokeDashoffset = ringL * (1 - Core.clamp(k, 0, 1)); };
  const RING = '<svg id="ring" class="ring" aria-hidden="true"><path/><path/></svg>';
  window.addEventListener('resize', ring);

  /* ---------- pages ---------- */
  const top = (title, back = 'home') => `<header class="bar"><button class="round" data-go="${back}" aria-label="Back">${ic('back')}</button><h1>${title}</h1></header>`;
  const P = {};
  function go(v, keep) {
    if (!D.role) v = 'welcome'; else if (D.role === 'do') { if (!D.check && !['check', 'more', 'plan', 'moves'].includes(v)) v = 'check'; else if (D.check && D.check.blocked && ['home', 'session', 'walk', 'after'].includes(v)) v = 'blocked'; else if (v === 'home') v = waiting(); } else if (v === 'home') v = 'follow';
    view = v; document.documentElement.dataset.theme = D.set.theme === 'auto' ? (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : D.set.theme;
    document.documentElement.classList.toggle('big', !!D.set.big); document.body.className = 'v-' + v;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = document.documentElement.dataset.theme === 'dark' ? '#0F1C24' : '#E9F1F3';
    app.innerHTML = P[v](); mountFigs(); if (!keep) { window.scrollTo(0, 0); app.focus({ preventScroll: true }); }
  }

  /* what was under way when the app was closed: a walk, the question after it, or the question after a session */
  function waiting() {
    const c = D.cur, w = D.walk, t = now(); let changed = false;
    if (c && !S && !Core.alive(c, t)) { Core.close(D); changed = true; }
    if ((w.wait && !Core.fresh3(w.wait.t, t)) || (w.on && t - w.on > 12 * 36e5)) { Core.closeWalk(D, t); changed = true; }
    if (changed) { save(); push(); if (D.check.blocked) return 'blocked'; }
    if (w.on) return 'walk'; if (w.wait) return 'after';
    if (D.cur && D.cur.over && !S) { S = Core.revive(D.cur); return 'after'; }
    return 'home';
  }

  P.welcome = () => `<section class="col fill"><div class="hero"><div class="scene" data-fig="h-hips1"></div></div><h1 class="big">A steadier back, a few minutes at a time</h1>
    <div class="stack end"><button class="primary" data-act="role" data-v="do">${ic('play')}I will exercise</button><button class="quiet" data-act="role" data-v="follow">${ic('link')}I will follow someone else</button><button class="text" data-act="restore">I have a backup file</button></div></section>`;

  const ios = /iP(hone|ad|od)/.test(navigator.userAgent);
  P.install = () => `<section class="col fill"><h1 class="big">First, put it on your Home Screen</h1><p>Then it opens like any app, with or without internet, and your entries stay in it.</p>
    <ol class="how">${ios ? '<li><svg viewBox="0 0 24 24" class="ic"><path d="M12 15V3M8 6.500L12 3l4 3.500M6 10H5v11h14V10h-1"/></svg><span>Tap <b>Share</b> in Safari</span></li><li><svg viewBox="0 0 24 24" class="ic"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/></svg><span>Tap <b>Add to Home Screen</b></span></li><li><i class="logo"></i><span>Open <b>Steady</b> from there</span></li>'
      : `<li><svg viewBox="0 0 24 24" class="ic"><circle cx="12" cy="5" r="1.600" fill="currentColor"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/><circle cx="12" cy="19" r="1.600" fill="currentColor"/></svg><span>Open your browser\u2019s menu</span></li><li><svg viewBox="0 0 24 24" class="ic"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/></svg><span>Tap <b>Add to Home screen</b> or <b>Install</b></span></li><li><i class="logo"></i><span>Open <b>Steady</b> from there</span></li>`}</ol>
    <div class="stack end">${deferred ? '<button class="primary" data-act="install">Install now</button>' : ''}<button class="${deferred ? 'quiet' : 'primary'}" data-act="noinstall">Carry on here</button></div></section>`;

  P.home = () => {
    const gap = Core.comeBack(D, now()); if (gap) save();
    const c = D.cur, b = c ? Core.revive(c) : Core.build(D, D.set.mins, D.set.place), rest = c ? b.items.slice(b.i) : b.items, star = (rest.find(i => i.e.slot !== 'warm') || rest[0]).e, other = [1, 2, 5, 10].filter(m => m !== D.set.mins);
    const walk = Core.allowed(D, EX.E.walk) ? `<button class="quiet walk" data-act="walk">${ic('walk')}<span>Walk<small>${D.walk.min} min</small></span></button>` : '';
    return `<section class="col fill home"><header class="bar plain"><span class="name">Steady</span>${D.share && D.share.on ? `<button class="chip" data-go="share">${ic('link')}Sharing on</button>` : ''}<button class="round" data-go="more" aria-label="More">${ic('gear')}</button></header>
      <div class="scene tall" data-fig="${star.id}"></div>
      ${gap && !c ? `<p class="note">Good to see you. Today starts a little lighter.</p>` : ''}
      <button class="start" data-act="start">${ic('play')}<span>${c ? 'Go on' : 'Start'}<small>${c ? `about ${mins(Math.max(1, Math.round(rest.reduce((n, i) => n + i.secs, 0) / 60)))} left` : mins(D.set.mins)}</small></span></button>
      ${c ? `<div class="prog big" role="img" aria-label="${b.i} of ${b.items.length} exercises done">${b.items.map((_, i) => `<i class="${i < b.i ? 'full' : ''}"><b></b></i>`).join('')}</div><button class="quiet enough" data-act="enough">That\u2019s enough for today</button>`
        : `<div class="lens">${other.map(m => `<button class="quiet" data-act="mins" data-v="${m}">${m} min</button>`).join('')}</div>
      ${D.set.mins === 1 ? `<p class="anywhere">${ic('check')}Standing, in any clothes</p>` : `<div class="seg" role="group" aria-label="Where you are">${[['w', 'chair', 'Chair or wall'], ['h', 'mat', 'Floor or bed']].map(([v, i, t]) => `<button data-act="place" data-v="${v}" aria-pressed="${D.set.place === v}">${ic(i)}${t}</button>`).join('')}</div>`}`}
      <div class="foot"><button class="progress-link" data-go="progress" aria-label="Your progress">${tally(D.log.length)}${stairs(D.plan.stage)}</button>${walk}</div>
      <button class="text warn-link" data-act="newsign">New numbness, weakness or fever?</button></section>`;
  };

  /* ----- starting check ----- */
  let A = null;
  const ask = (pic, title, sub, act) => `<h1 class="big">${title}</h1>${sub ? `<p>${sub}</p>` : ''}<div class="scene mid" data-fig="${pic}"></div><div class="stack end">${[['easy', 'Yes, easily'], ['hard', 'With difficulty'], ['no', 'No']].map(([v, t]) => `<button class="quiet" data-act="${act}" data-v="${v}">${t}</button>`).join('')}</div>`;
  const words = (title, list, cls) => `<h1 class="big">${title}</h1><ul class="signs ${cls}">${list.map(x => `<li>${x}</li>`).join('')}</ul><div class="stack end"><button class="quiet" data-act="none">None of these</button><button class="quiet danger" data-act="yes">Yes, at least one</button></div>`;
  const Q = [
    () => words('Do you have any of these now?', INFO.emergency, 'red'),
    () => words('Or any of these?', INFO.doctor, 'amber'),
    () => `<h1 class="big">Anything that gets in the way?</h1><p>Tap all that fit. The app leaves out what doesn\u2019t suit you.</p><div class="ticks">${INFO.has.map(([k, t]) => `<button data-act="has" data-v="${k}" aria-pressed="${A.has.includes(k)}"><i>${ic('check')}</i>${t}</button>`).join('')}</div><div class="stack end"><button class="primary" data-act="next">${A.has.length ? 'Next' : 'None of these'}</button></div>`,
    () => `<h1 class="big">Where does it hurt most days?</h1><div class="bodies">${[['back', 'Back'], ['thigh', 'Back and thigh'], ['leg', 'Down past the knee']].map(([v, t]) => `<button data-act="where" data-v="${v}">${bodyPic(v)}<span>${t}</span></button>`).join('')}</div><button class="text" data-act="where" data-v="">It doesn\u2019t hurt now</button>`,
    () => `<h1 class="big">How is your back today?</h1>${faces('pain')}`,
    () => ask('w-hips2', 'Can you stand up without your hands?', '', 'stand'),
    () => ask('w-front2', 'Can you hold this for 20 seconds?', 'Forearms on a wall, body straight. Try it now if it\u2019s safe to.', 'wall'),
    () => ask('h-back2', 'Can you get down to the floor and back up?', '', 'floor')
  ];
  P.check = () => { A = A || { i: 0, has: [], where: [] }; return `<section class="col fill"><header class="bar plain">${A.i ? `<button class="round" data-act="qback" aria-label="Back">${ic('back')}</button>` : '<span class="round"></span>'}<div class="dots" role="img" aria-label="Question ${A.i + 1} of 8">${Q.map((_, i) => `<i class="${i <= A.i ? 'on' : ''}"></i>`).join('')}</div><span class="round"></span></header>${Q[A.i]()}</section>`; };
  function answered(next) { if (next) A.i++; if (A.i < Q.length) return go('check'); finishCheck(); }
  function finishCheck() {
    const r = Core.judge(A), ok = A.cleared ? now() : null; D.check = Object.assign({ at: now(), asked: now(), pain: A.pain || 0, has: A.has, where: A.where, ok }, r);
    if (r.blocked) return block(r.blocked, r.why);
    if (A.cleared) D.check.stage = 1;
    D.plan = Object.assign(D.plan, { stage: D.check.stage, dose: 0, good: 0, flare: 0, n: 0, since: now() }); D.slot = {}; A = null; save(); go('ready');
  }
  function block(kind, why) { Core.close(D); Core.closeWalk(D, now()); D.check = Object.assign(D.check || { at: now(), asked: now(), pain: 0, has: [], where: [] }, { blocked: kind, why }); D.flags.push({ t: now(), k: kind }); save(); push(); go('blocked'); }
  P.ready = () => `<section class="col fill"><h1 class="big">You start at step ${D.plan.stage}</h1>${stairs(D.plan.stage)}<p>It moves up by itself when your back is ready, and eases off when it isn\u2019t.</p>
    <p class="note">${D.check.has.includes('curve') ? 'With scoliosis, show the plan to your own physician or physiotherapist before the first session.' : 'Show the plan to your own physician or physiotherapist if you have one.'} This app is a guide and not a diagnosis.</p>
    <div class="stack end"><button class="primary" data-go="home">${ic('check')}Ready</button><button class="quiet" data-go="plan">See the plan</button></div></section>`;
  P.blocked = () => { const nowk = D.check.blocked === 'now', w = D.check.why;
    return `<section class="col fill stop ${nowk ? 'red' : 'amber'}"><div class="stopsign">${nowk ? '!' : ic('pause')}</div><h1 class="big">${nowk ? 'Stop. Get emergency care now.' : w === 'worse' ? 'Your back has been clearly worse twice in a row' : 'See a doctor before you exercise'}</h1>
    <p>${nowk ? 'These can be signs of pressure on the nerves of your spine or another emergency. Call your emergency number or go to the nearest emergency department. Waiting can cause lasting harm.' : w === 'worse' ? 'Stop the sessions for now and have your back examined before you go on.' : w === 'pain' ? 'Pain this strong needs an examination first.' : 'What you chose needs to be examined first. Most causes are treatable, and it changes what is safe for you.'}</p>
    <div class="stack end">${nowk ? '' : '<button class="quiet" data-act="cleared">I\u2019ve been examined and may exercise</button>'}<button class="text" data-act="recheck">I chose the wrong answer</button><button class="text" data-go="more">More</button></div></section>`; };

  /* ---------- a session ---------- */
  let audio = null, lock = null, voices = [], spoken = null;
  /* Clear, gentle voices a phone may have built in, softest first, and where they sound from. The first one found is used; More, Look and sound offers the first five. */
  const GENTLE = { Ava: 'American', Zoe: 'American', Allison: 'American', Samantha: 'American', Moira: 'Irish', Karen: 'Australian', Tessa: 'South African', Serena: 'British', Daniel: 'British', Kate: 'British', Stephanie: 'British', Martha: 'British', Nicky: 'American', Catherine: 'Australian', Fiona: 'Scottish', Matilda: 'Australian' };
  /* joke voices and robotic ones, which iPhones list next to the good ones */
  const ROUGH = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|hysterical|organ|superstar|princess|trinoids|whisper|wobble|deranged|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|fred|junior|kathy|ralph|espeak)\b/i;
  const plain = v => String(v.name || '').replace(/\s*\(.*$/, '').trim(), grade = v => (t => /premium/i.test(t) ? 2 : /enhanced/i.test(t) ? 1 : 0)(v.name + ' ' + v.voiceURI);
  function readVoices() {
    let all = []; try { all = [...speechSynthesis.getVoices()].filter(v => /^en/i.test(v.lang) && v.localService !== false); } catch (_) { /* no voices */ }
    const good = Object.keys(GENTLE).map(n => all.filter(v => plain(v) === n).sort((a, b) => grade(b) - grade(a))[0]).filter(Boolean);      // phones may list one voice twice
    const rest = all.filter(v => !ROUGH.test(plain(v)) && !/eloquence|speech\.synthesis\.voice/i.test(v.voiceURI || '')).sort((a, b) => /US$/i.test(b.lang) - /US$/i.test(a.lang));
    voices = (good.length ? good : rest.filter((v, i) => rest.findIndex(x => plain(x) === plain(v)) === i)).slice(0, 5);
  }
  const voice = () => voices.find(v => plain(v) === D.set.vname) || voices[0];
  if (window.speechSynthesis) { readVoices(); try { speechSynthesis.addEventListener('voiceschanged', () => { const n = voices.length; readVoices(); if (view === 'more' && n !== voices.length) go('more', true); }); } catch (_) { /* older phones */ } }
  const where = () => S ? S.pl : D.set.place, talking = () => !!window.speechSynthesis && D.set.voice[where()];
  function say(t, cut) {                                             // a little slower and lighter than the phone's own pace
    try {
      const sy = speechSynthesis; if (!voices.length) readVoices(); if (cut && (sy.speaking || sy.pending)) sy.cancel(); if (sy.paused) sy.resume();
      const u = spoken = new SpeechSynthesisUtterance(t), v = voice(); u.lang = v ? v.lang.replace('_', '-') : 'en-US'; if (v) u.voice = v; u.rate = .9; u.pitch = 1.05; sy.speak(u);
    } catch (_) { /* no voice on this phone */ }
  }
  const speak = (t, cut) => { if (t && talking()) say(t, cut); };
  function tone(f, len = .14, vol = .12) { if (!D.set.sound || !audio) return; try { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len); } catch (_) { /* silent */ } }
  async function awake(on) { try { if (on && navigator.wakeLock && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!on && lock) { await lock.release(); lock = null; } } catch (_) { lock = null; } }

  let then = null;
  function ready(f) {                                                // the warning signs are asked again after a long gap, before anything starts
    if (Core.recheckDue(D, now())) { then = f; openSheet('recheck'); return false; }
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (_) { audio = null; }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    return true;
  }
  function begin() {
    if (!ready(begin)) return;
    if (Core.alive(D.cur, now()) && !D.cur.over) S = Core.revive(D.cur);
    else { const b = Core.build(D, D.set.mins, D.set.place); S = { items: b.items, i: 0, done: [], hurt: [], worked: 0, pl: b.quick ? 'w' : D.set.place, q: !!b.quick }; }
    awake(true); go('session'); S.items.forEach((_, i) => { if (i < S.i) mark(i); }); loadItem();
  }
  /* written down after every exercise, so nothing is lost when the phone closes the app */
  function hold() { if (S) { D.cur = Core.keep(S, now()); save(); } }
  function drop() { K = null; S = null; awake(false); try { speechSynthesis.cancel(); } catch (_) { /* no voice */ } closeSheet(); go('home'); }   // the home page closes what is too old, or hardly begun
  function leave() { hold(); drop(); }

  P.session = () => `<section class="player"><div class="prog">${S.items.map((_, i) => `<i data-i="${i}"><b></b></i>`).join('')}</div>
    <header class="bar plain"><button class="round" data-act="end" aria-label="End session">${ic('close')}</button><h1 id="pname"></h1><button class="round" data-act="voice" id="pvoice" aria-label="Voice"></button></header>
    <div class="stage"><div id="pfig"></div>${RING}<div id="side" class="side"></div><div id="breath" class="breath" aria-hidden="true"><i></i><span></span></div></div>
    <div class="now"><div id="word" class="word"></div><div class="count"><div id="num" class="num"></div><div id="reps" class="reps"></div></div><p id="cue" class="cue"></p><div id="forms" class="forms"></div></div>
    <footer class="ctl"><button class="quiet" data-act="hurts">${ic('hurt')}It hurts</button><button class="primary" data-act="pause" id="ppause"></button><div id="nextup" class="nextup"></div></footer></section>`;
  function loadItem(again) {
    const it = S.items[S.i], e = it.e; K = { it, e, steps: Core.steps(e, it.q, D.set.slow), n: -1, t: 0, mode: 'watch', w: 0, paused: false, flip: false };
    const first = (D.seen[e.id] || 0) < 2, one = e.tempo[0] + e.tempo[1] + Math.min(3, Math.max(.6, it.q.hold));
    K.watch = it.set > 1 && !again ? 10 : first || again ? Math.max(8, one + 4) : 7; K.hold = Math.min(3, Math.max(.6, it.q.hold));
    $('#pname').textContent = e.name; $('#cue').textContent = e.setup || e.cue; $('#pvoice').innerHTML = ic(talking() ? 'voice' : 'mute'); $('#pvoice').setAttribute('aria-pressed', talking());
    K.fig = new Fig.Figure($('#pfig'), e, { k: 0 }); $('#reps').innerHTML = ''; $('#side').textContent = ''; $('.player').className = 'player watch'; ring(); fill(null);
    $('#forms').innerHTML = e.fig.bad ? `<figure><div data-fig="${e.id}" data-mode="right"></div><figcaption class="ok">${ic('check')}Like this</figcaption></figure><figure><div data-fig="${e.id}" data-mode="bad"></div><figcaption class="no">${ic('close')}${e.fig.bad.why}</figcaption></figure>` : '';
    mountFigs(); const nx = S.items.slice(S.i + 1).find(x => x.e !== e); $('#nextup').innerHTML = nx ? `<span>Next</span><div data-fig="${nx.e.id}" data-mode="still"></div>` : '<span>Last one</span>'; if (nx) new Fig.Figure($('#nextup div'), nx.e, { k: 1 });
    setPause(); word(it.set > 1 && !again ? 'Rest, then once more' : 'Watch'); speak(it.set > 1 && !again ? 'Rest. Then once more.' : e.name + '. ' + (e.setup || e.cue), true);
    if (e.kit && it.set === 1) { $('#cue').textContent = e.setup || 'You need a light bag or a full bottle, 2 to 3 kg.'; }
  }
  const word = (t, say) => { $('#word').textContent = t; if (say) $('#say').textContent = t; };
  const num = t => { if (K.shown !== t) { K.shown = t; $('#num').textContent = t; } };
  const setPause = () => { $('#ppause').innerHTML = K.mode === 'watch' && !K.paused ? ic('play') + 'Go now' : K.paused ? ic('play') + 'Go on' : ic('pause') + 'Pause'; };
  function tick(dt) {
    const it = K.it, e = K.e; K.t += dt; S.worked += dt;
    if (K.mode === 'watch') {
      K.w += dt; K.fig.set(...pose(e, K.w, K.hold)); const left = Math.ceil(K.watch - K.w); num(left > 0 ? left : '');
      if (left <= 3 && left > 0 && K.beep !== left) { K.beep = left; word('Your turn'); tone(440, .09, .08); }
      if (K.w >= K.watch) startWork(); return bar();
    }
    const s = K.steps[K.n]; if (!s || K.t >= s.s) return nextStep();
    const p = K.t / s.s, long = s.k === 'hold' && it.q.hold >= 3;
    if (e.loop) K.fig.set(s.k === 'hold' ? swing(e, K.t) : 0, 1); else K.fig.set(...part(e, s.k, p, s.s));
    fill(long ? p : null); num(long || s.k === 'switch' || s.k === 'rest' ? Math.ceil(s.s - K.t) : ''); breathe(s, p); bar();
  }
  function startWork() { K.mode = 'work'; K.n = -1; K.t = 0; $('.player').className = 'player work'; $('#forms').innerHTML = ''; figs = []; $('#cue').textContent = K.e.cue; setPause(); nextStep(); }
  function nextStep() {
    const old = K.steps[K.n]; K.n++; K.t = 0; const s = K.steps[K.n], e = K.e; if (!s) return itemDone();
    const W = e.words; $('.player').dataset.k = s.k;
    if (s.k === 'switch') { word('Other side', 1); speak('Other side'); tone(520); K.fig = new Fig.Figure($('#pfig'), e, { k: 0, flip: true }); }
    else if (s.k === 'go') { word(W[0], 1); if (s.rep <= 2) speak(W[0]); tone(587); } else if (s.k === 'hold') { word(W[1] || 'Hold', 1); if (s.rep <= 2) speak(W[1]); tone(740); }
    else if (s.k === 'back') { word(W[2], 1); if (s.rep <= 2) speak(W[2]); tone(494); } else word('Rest', 1);
    if (!old || old.side !== s.side || old.rep !== s.rep) $('#reps').innerHTML = Array.from({ length: K.it.q.reps }, (_, i) => `<i class="${i + 1 < s.rep ? 'done' : i + 1 === s.rep ? 'here' : ''}"></i>`).join('');
    $('#side').textContent = e.sides > 1 ? (s.side === 1 ? 'First side' : 'Second side') : '';
  }
  function breathe(s, p) {                                           // in as you get ready, out with the effort, and steady through a hold
    const b = $('#breath'); let out, z; if (K.e.breath) { out = s.k === 'back'; z = out ? 1 - p : p; }
    else if (s.k === 'go') { out = true; z = 1 - p; } else if (s.k === 'back') { out = false; z = p; } else if (s.k === 'hold') { const c = (K.t % 5) / 5; out = c >= .4; z = out ? 1 - (c - .4) / .6 : c / .4; if (s.s < 3) { out = true; z = 0; } } else { out = false; z = p; }
    b.firstChild.style.transform = `scale(${.55 + .45 * z})`; const t = out ? 'out' : 'in'; if (b.dataset.t !== t) { b.dataset.t = t; b.lastChild.textContent = out ? 'Breathe out' : 'Breathe in'; }
  }
  function bar() { const el = $(`.prog i[data-i="${S.i}"] b`); if (!el) return; let d = 0, a = 0; K.steps.forEach((s, i) => { a += s.s; if (i < K.n) d += s.s; }); el.style.width = (K.mode === 'watch' ? 0 : Math.min(100, 100 * (d + K.t) / a)) + '%'; }
  function itemDone() { const e = K.e; S.done.push(e.id); D.seen[e.id] = (D.seen[e.id] || 0) + 1; mark(); S.i++; hold(); if (S.i < S.items.length) { tone(660, .2); loadItem(); } else ended(false); }
  const mark = (i = S.i) => { const el = $(`.prog i[data-i="${i}"]`); if (el) el.className = 'full'; };
  function skipItem() { mark(); S.i++; hold(); if (S.i < S.items.length) loadItem(); else ended(false); }
  function swap(by, once) {                                                // an easier or harder version of this exercise, now and next time
    const e = K.e, pl = where(); if (!e.lvl) return by < 0 ? skipItem() : (toast('This one has no harder version.'), resume()); const key = (e.place === 'both' ? pl : e.place) + e.slot, lv = Core.clamp(e.lvl + by, 1, 4);
    const t = Core.find(D, e.slot, e.place === 'both' ? pl : e.place, lv, S.q); if (!t || t === e) return by < 0 ? skipItem() : (toast('This is the hardest version for now.'), resume());
    if (!once) { D.slot[key] = Core.clamp(t.lvl - D.plan.stage, -3, 1); save(); } const q = Core.dose(D, t); if (S.q) q.reps = Math.min(q.reps, K.it.q.reps); S.items = S.items.map((x, i) => i >= S.i && x.e === e ? { e: t, q, set: x.set, secs: x.secs } : x); hold(); loadItem(true);
  }
  function pause() { if (!K) return; K.paused = true; try { speechSynthesis.cancel(); } catch (_) { /* no voice */ } setPause(); }
  function resume() { closeSheet(); if (K) { K.paused = false; setPause(); awake(true); } }
  function ended(early) { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (_) { /* no voice */ } K = null; awake(false); S.early = early; S.over = true; tone(660, .18); setTimeout(() => tone(880, .3), 180); closeSheet(); if (early && !S.done.length) return leave(); hold(); go('after'); }
  P.after = () => `<section class="col fill"><h1 class="big">How is your back now?</h1>${faces('score')}<button class="text warn-link" data-act="newsign">New numbness or weakness?</button></section>`;
  let counted = false;
  function score(p) {
    const w = D.walk.wait; counted = false;
    if (w) { D.walk.wait = null; res = Core.finishWalk(D, Core.walked(D, w.m, p, now())); if (res === 'good') res = 'walk'; }
    else if (S) { const c = Core.keep(S, now()); S = null; D.cur = null; res = Core.finish(D, Core.record(D, c, p, now())); } else return go('home');
    counted = true; if (res === 'seen') D.flags.push({ t: now(), k: 'worse' }); save(); push(); go(res === 'seen' ? 'blocked' : 'done');
  }

  /* ---------- a walk: the clock does the counting, so the phone can be locked ---------- */
  P.walk = () => `<section class="player strolls"><header class="bar plain"><span class="round"></span><h1>Walk</h1><span class="round"></span></header>
    <div class="stage"><div id="pfig" data-fig="walk"></div>${RING}</div>
    <div class="now"><div id="num" class="num"></div><p id="cue" class="cue"></p></div><button class="primary" data-act="walkend">${ic('check')}I\u2019m back</button></section>`;
  let said = '';
  function stroll() { if (!ready(stroll)) return; if (!D.walk.on) { D.walk.on = now(); save(); } said = ''; awake(true); go('walk'); ring(); }
  function strolling() {
    if (!$('.strolls')) return; if (!ringL || !$('#ring').lastElementChild.getAttribute('d')) ring();
    const s = (now() - D.walk.on) / 1000, goal = D.walk.min * 60, at = s >= goal ? 'done' : s >= goal / 2 ? 'half' : 'go', t = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    if ($('#num').textContent !== t) { $('#num').textContent = t; fill(s / goal); }
    if (at !== said) { const first = !said; said = at; $('#cue').textContent = { go: 'Any pace where you can still talk. You can lock your phone, the time keeps going.', half: 'Halfway. A good moment to turn back.', done: `That\u2019s your ${mins(D.walk.min)}. Stop or go on, as you like.` }[at]; if (!first) { tone(at === 'done' ? 880 : 660, .5, .2); announce(at === 'done' ? 'Walk done' : 'Halfway'); } }
  }
  const announce = t => { $('#say').textContent = t; };
  function walkend() { const t = now(), m = Core.minutes(D, D.walk.on, t); D.walk.on = null; awake(false); if (m < 1) { save(); toast('Less than a minute, so it isn\u2019t counted.'); return go('home'); } D.walk.wait = { t, m }; save(); go('after'); }
  let res = 'good';
  const SAY = { good: ['Done', 'Same again next time.'], more: ['Done', 'Your back is coping well. Next time adds a little.'], stage: ['You moved up a step', 'New exercises next time. Watch each one first.'], same: ['Done', 'We\u2019ll keep it as it is next time.'], walk: ['Done', 'A good walk. Same again next time.'], further: ['Done', 'Your next walk is 2 minutes longer.'], worse: ['Done. Go easy today', 'Next time is lighter. If it\u2019s still worse tomorrow, have your back examined.'] };
  P.done = () => `<section class="col fill done r-${res}"><div class="tick">${ic('check')}</div><h1 class="big">${SAY[res][0]}</h1><p>${SAY[res][1]}</p>${tally(D.log.length, counted)}${stairs(D.plan.stage)}<div class="stack end"><button class="primary" data-go="home">Close</button>${offerWalk() ? `<button class="quiet" data-act="walk">${ic('walk')}Walk ${mins(D.walk.min)}</button>` : ''}</div></section>`;
  const offerWalk = () => res !== 'worse' && !D.cur && Core.allowed(D, EX.E.walk) && !D.log.some(r => r.w && now() - r.t < 20 * 36e5);

  /* ---------- sheets ---------- */
  const SH = {
    pause: () => `<h2>Paused</h2><div class="pair"><button class="primary" data-act="resume">${ic('play')}Go on</button><button class="quiet" data-act="leave">${ic('later')}<span>I have to go<small>${S && S.done.length ? 'Go on from here later today' : 'Start again when you can'}</small></span></button></div><div class="grid">${[['watch', 'again', 'Watch again'], ['slow', 'slow', D.set.slow ? 'Normal speed' : 'Slower'], ['easier', 'easy', 'Easier'], ['harder', 'hard', 'Harder'], ['skip', 'skip', 'Skip this'], ['stop', 'close', 'End here']].map(([a, i, t]) => `<button class="quiet" data-act="${a}">${ic(i)}${t}</button>`).join('')}</div>`,
    hurts: () => `<h2>What would help?</h2><button class="primary" data-act="hurt-easier">${ic('easy')}Make it easier</button><div class="grid"><button class="quiet" data-act="hurt-skip">${ic('skip')}Skip it</button><button class="quiet" data-act="hurt-stop">${ic('close')}Stop for today</button></div><button class="quiet danger" data-act="newsign">Sharp, down my leg, numb or weak</button><button class="text" data-act="resume">I\u2019m fine, go on</button>`,
    newsign: () => `<h2>Do you have any of these now?</h2><h3 class="red">Emergency</h3><ul class="signs red">${INFO.emergency.map(x => `<li>${x}</li>`).join('')}</ul><button class="quiet danger" data-act="sign" data-v="now">Yes, one of these</button><h3>Needs a doctor first</h3><ul class="signs amber">${INFO.doctor.map(x => `<li>${x}</li>`).join('')}</ul><button class="quiet" data-act="sign" data-v="doctor">Yes, one of these</button><button class="primary" data-act="nosign">No, none of these</button>`,
    recheck: () => SH.newsign()
  };
  let sheetName = '';
  function openSheet(n) { sheetName = n; if (K) pause(); sheet.innerHTML = `<div class="panel" role="dialog" aria-modal="true" tabindex="-1">${SH[n]()}</div>`; sheet.hidden = false; sheet.firstChild.focus(); }
  function closeSheet() { sheetName = ''; sheet.hidden = true; sheet.innerHTML = ''; }

  /* ---------- progress, for both people ---------- */
  function chart(log, start) {
    const r = log.filter(x => x.p != null).slice(-30); if (r.length < 2) return `<p class="note">The line starts after two sessions.</p>`;
    const W = 340, H = 190, l = 30, b = 24, x = i => l + 8 + i * (W - l - 20) / (r.length - 1), y = v => 10 + (10 - v) * (H - b - 14) / 10, d = r.map((q, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(q.p).toFixed(1)).join('');
    return `<figure class="chart" data-chart><figcaption>Pain after each session, 0 to 10</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Pain after the last ${r.length} sessions, from ${r[0].p} to ${r[r.length - 1].p}">${[0, 5, 10].map(v => `<path class="grid" d="M${l} ${y(v)}H${W - 6}"/><text x="${l - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join('')}<path class="area" d="${d}L${x(r.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z"/><path class="line" d="${d}"/><circle class="end" cx="${x(r.length - 1)}" cy="${y(r[r.length - 1].p)}" r="5"/><text x="${l + 4}" y="${H - 4}">${day(r[0].t).replace(/^\w+, /, '')}</text><text x="${W - 6}" y="${H - 4}" text-anchor="end">${day(r[r.length - 1].t).replace(/^\w+, /, '')}</text>${r.map((q, i) => `<rect class="hit" tabindex="0" data-tip="${esc(day(q.t))}: ${q.p}" data-x="${x(i)}" data-y="${y(q.p)}" x="${x(i) - (W - l) / r.length / 2}" y="0" width="${(W - l) / r.length}" height="${H}"/>`).join('')}<g class="tip" hidden></g></svg></figure>`;
  }
  const board = (s, mine) => { const n = s.log.length, days = new Set(s.log.map(r => new Date(r.t).toDateString())).size;
    return `${stairs(s.stage)}<p class="stepname">Step ${s.stage}: ${INFO.stages[s.stage - 1].name}</p>${mine ? '' : week(s.log)}<div class="tiles"><div><span>Sessions</span><b>${n}</b></div><div><span>Days</span><b>${days}</b></div><div><span>Minutes</span><b>${s.log.reduce((a, r) => a + (r.m || 0), 0).toLocaleString('en')}</b></div></div>${chart(s.log)}
    ${n ? `<details><summary>Every session</summary><table><thead><tr><th>Day</th><th>Minutes</th><th>Step</th><th>Pain</th>${mine ? '<th></th>' : ''}</tr></thead><tbody>${s.log.slice(-60).reverse().map(r => `<tr><td>${day(r.t)}</td><td>${r.m}</td><td>${r.s}</td><td>${r.p == null ? 'not rated' : r.p}</td>${mine ? `<td><button class="tiny" data-act="del" data-v="${r.i}" aria-label="Delete the session of ${day(r.t)}">${ic('close')}</button></td>` : ''}</tr>`).join('')}</tbody></table></details>` : ''}`; };
  P.progress = () => `<section class="col">${top('Progress')}${D.log.length ? board({ stage: D.plan.stage, log: D.log }, true) : `${stairs(D.plan.stage)}<p class="note">Your first session will show here.</p>`}</section>`;

  /* ---------- following ---------- */
  let syncing = false, syncErr = '';
  P.follow = () => { const f = D.follow, s = f && f.data ? Core.unpack(f.data) : null, head = `<header class="bar plain"><span class="name">${esc(f && f.name || 'Following')}</span><button class="round" data-act="pull" aria-label="Check for news">${ic('again')}</button><button class="round" data-go="more" aria-label="More">${ic('gear')}</button></header>`;
    if (!f) return `<section class="col fill">${head}<h1 class="big">See someone\u2019s progress here</h1><ol class="how"><li><b class="n">1</b>Make a code on this phone</li><li><b class="n">2</b>Send it to them</li><li><b class="n">3</b>They paste it in their app, under More, then Sharing</li></ol><div class="stack end">${Sync.ready() ? '<button class="primary" data-act="mkcode">Make a code</button>' : '<p class="note">Automatic updates aren\u2019t set up yet. They can send you a progress file instead.</p>'}<button class="quiet" data-act="openfile">Open a progress file</button></div></section>`;
    const wait = f.code ? `<div class="code"><p>Send this code. It works once, for 7 days.</p><output>${f.code}</output><div class="row two"><button class="primary" data-act="sendcode">Send</button><button class="quiet" data-act="copycode">Copy</button></div></div>` : '';
    return `<section class="col">${head}${wait}${f.state === 'off' ? '<p class="note">Sharing was turned off, and what was stored is gone.</p>' : ''}${s ? `<p class="when">${f.file ? 'From a file made ' : 'Updated '}${ago(f.at)}${syncErr ? '. ' + syncErr : ''}</p>${s.flags && s.flags.length && now() - s.flags[s.flags.length - 1].t < 14 * 864e5 ? `<p class="alert">A warning sign was reported ${ago(s.flags[s.flags.length - 1].t)}. Check in with them.</p>` : ''}${board(s, false)}` : !f.code && f.state !== 'off' ? '<p class="note">Nothing has arrived yet.</p>' : syncErr ? `<p class="note">${syncErr}</p>` : ''}</section>`; };
  async function pull(quiet) { if (syncing || !D.follow || !D.follow.id || !Sync.ready()) return; syncing = true; try { await Sync.fetchProgress(D); syncErr = ''; save(); } catch (e) { syncErr = e.code === 'offline' ? 'No connection right now' : e.code === 'gone' ? 'This link has ended. Make a new code.' : 'Couldn\u2019t check just now'; if (!quiet) toast(syncErr); } syncing = false; if (view === 'follow' && !document.querySelector('details[open]')) go('follow', true); }
  let pushing = false, again = false;
  async function push() {
    if (!D.share || !Sync.ready()) return; if (pushing) { again = true; return; } pushing = true;
    try { const r = await Sync.send(D); save(); if (r === 'off') P.share.gone = true; if (view === 'share' && r !== 'same' && !($('#code') && $('#code').value)) go('share', true); if (r === 'ended') toast('Sharing has ended on the other phone.'); } catch (e) { if (e.code === 'busy') again = true; /* otherwise it goes out next time there is a connection */ }
    pushing = false; if (again) { again = false; setTimeout(push, 400); }
  }

  const on = () => !!(D.share && D.share.on);
  P.share = () => { const s = D.share, on = s && s.on, f = on ? s.flags : P.share.f;
    const flag = `<button class="tickrow" data-act="flags" aria-pressed="${!!f}"><i>${ic('check')}</i>Also tell them if I report a warning sign</button>`;
    return `<section class="col">${top('Sharing', 'more')}${on ? `<div class="onstate">${ic('link')}<b>Sharing is on</b><p>Since ${day(s.since)}. ${s.sent ? 'Last sent ' + ago(s.sent) + '.' : 'It sends when there is internet.'}</p></div>` : s && s.wipe ? '<p class="note">Sharing is off. What was stored will be removed when this phone has internet.</p>' : P.share.gone ? '<p class="note">Sharing is off, and what was stored is gone.</p>' : '<p>Let one person see how you\u2019re doing, in their own copy of this app.</p>'}
      <div class="lists"><div><h3>They see</h3><ul class="yes"><li>Days and minutes</li><li>Pain after each session</li><li>Your step</li></ul></div><div><h3>They don\u2019t see</h3><ul class="nope"><li>Your starting check</li><li>Your conditions</li></ul></div></div>${flag}
      ${on ? '<button class="quiet danger" data-act="unshare">Turn off and remove what\u2019s stored</button>' : ''}${on && !P.share.more ? '<button class="text" data-act="newcode">They sent me a new code</button>' : Sync.ready() ? `<label class="field">Their code<textarea id="code" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="SB-"></textarea></label><div class="row two"><button class="quiet" data-act="pastecode">Paste</button><button class="primary" data-act="share">Turn on</button></div>` : ''}
      <button class="${Sync.ready() ? 'text' : 'primary'}" data-act="sendfile">Send a progress file</button><p class="small">${Sync.ready() ? 'Your progress is locked on this phone before it leaves. Only their phone can open it.' : 'Automatic sharing isn\u2019t set up. A progress file shows the same things, and you send it yourself.'}</p></section>`; };

  /* ---------- the quiet place ---------- */
  const row = (go, i, t, s) => `<button class="item" data-go="${go}">${ic(i)}<span>${t}${s ? `<small>${s}</small>` : ''}</span></button>`;
  const sw = (act, t, on) => `<button class="tickrow" data-act="${act}" aria-pressed="${!!on}"><i>${ic('check')}</i>${t}</button>`;
  const voicePick = () => voices.length < 2 || !(D.set.voice.w || D.set.voice.h) ? '' : `<h3>Which voice</h3><div class="voices" role="group" aria-label="Which voice">${voices.map(v => { const n = esc(plain(v)); return `<button class="tickrow" data-act="vname" data-v="${n}" aria-pressed="${v === voice()}"><i>${ic('check')}</i><span>${n}${GENTLE[plain(v)] ? `<small>${GENTLE[plain(v)]}</small>` : ''}</span></button>`; }).join('')}</div><p class="small">Tap one to hear it. No sound? Turn the volume up and silent mode off.</p>`;
  P.more = () => `<section class="col">${top('More')}${D.role === 'do' ? row('progress', 'chart', 'Progress') + row('moves', 'play', 'All exercises') + row('plan', 'list', 'The plan and its sources') + row('share', 'link', 'Sharing', D.share && D.share.on ? 'On' : 'Off') : row('plan', 'list', 'The plan and its sources') + row('moves', 'play', 'All exercises')}
    <h2>Look and sound</h2><div class="seg">${[['light', 'Light'], ['dark', 'Dark'], ['auto', 'Like the phone']].map(([v, t]) => `<button data-act="theme" data-v="${v}" aria-pressed="${D.set.theme === v}">${t}</button>`).join('')}</div>${sw('big', 'Extra large text', D.set.big)}${D.role === 'do' ? sw('sound', 'Soft tones', D.set.sound) + sw('vw', 'Voice with chair or wall', D.set.voice.w) + sw('vh', 'Voice on the floor or bed', D.set.voice.h) + voicePick() : ''}
    <h2>Your entries</h2><p class="small">They stay on this phone${D.share && D.share.on ? ', and the person you chose sees your progress' : ''}. Keep a copy in case you lose it.</p><div class="row two"><button class="quiet" data-act="backup">Save a backup</button><button class="quiet" data-act="restore">Open a backup</button></div>
    ${D.role === 'do' ? `<button class="text" data-act="recheck">Redo the starting check</button><button class="text" data-act="swap" data-v="follow">Follow someone on this phone</button>` : `${D.follow && Sync.ready() ? '<button class="text" data-act="mkcode">Make a new code</button>' : ''}<button class="text" data-act="name">Name who you follow</button><button class="text" data-act="swap" data-v="do">Use this phone to exercise</button>`}<button class="text danger" data-act="erase">Erase everything on this phone</button>
    <p class="small">Steady ${window.APP_CONFIG.version}. ${offlineReady ? 'Saved on this phone: it works with no internet.' : 'Not saved for offline use yet.'} A guide, not a diagnosis.</p></section>`;
  const card = e => `<button data-act="move" data-v="${e.id}"><div data-fig="${e.id}" data-mode="still"></div><span>${e.name}</span></button>`;
  P.moves = () => `<section class="col">${top('All exercises', 'more')}${INFO.stages.map((s, i) => `<h2>Step ${i + 1}: ${s.name}</h2><div class="cards">${Object.values(EX.E).filter(e => (e.lvl || (e.slot === 'warm' ? 1 : 0)) === i + 1).map(card).join('')}</div>`).join('')}<h2>Loosening and walking</h2><div class="cards">${Object.values(EX.E).filter(e => e.slot === 'loose' || e.slot === 'walk').map(card).join('')}</div></section>`;
  let cur = 'w-brace';
  P.move = () => { const e = EX.E[cur]; return `<section class="col">${top(e.name, 'moves')}<div class="scene tall" data-fig="${e.id}"></div>${e.fig.bad ? `<div class="forms"><figure><div data-fig="${e.id}" data-mode="right"></div><figcaption class="ok">${ic('check')}Like this</figcaption></figure><figure><div data-fig="${e.id}" data-mode="bad"></div><figcaption class="no">${ic('close')}${e.fig.bad.why}</figcaption></figure></div>` : ''}<ol class="steps">${e.steps.map(s => `<li>${s}</li>`).join('')}</ol><dl><dt>You feel it in</dt><dd>${e.feel}</dd><dt>Watch out</dt><dd>${e.watch}</dd>${e.size ? `<dt>More room or support</dt><dd>${e.size}</dd>` : ''}</dl></section>`; };
  const cite = a => a.map(n => `<a href="#src${n}">${n}</a>`).join(', ');
  const amount = e => { const f = ([r, h]) => `${r} \u00d7 ${h ? h + ' s' : 'slow'}`; return f(e.dose[0]) + ' to ' + f(e.dose[2]) + (e.sides > 1 ? ' each side' : ''); };
  P.plan = () => `<section class="col plan">${top('The plan', D.check || D.role === 'follow' ? 'more' : 'check')}<p>Four steps, a few minutes at a time, for the front, back and sides of the trunk, the hips and the upper back. Show this page to your physician or physiotherapist.</p>
    ${INFO.stages.map((s, i) => `<h2>Step ${i + 1}: ${s.name}</h2><p>${s.why} <span class="cite">Sources ${cite(s.src)}</span></p><table><thead><tr><th>Exercise</th><th>Repeats \u00d7 hold</th></tr></thead><tbody>${Object.values(EX.E).filter(e => e.lvl === i + 1).map(e => `<tr><td>${e.name}<small>${EX.SLOTS[e.slot].name}, ${e.place === 'h' ? 'floor or bed' : 'chair, wall or desk'}</small></td><td>${amount(e)}</td></tr>`).join('')}</tbody></table>`).join('')}
    ${INFO.more.map(m => `<h2>${m.name}</h2><p>${m.why} <span class="cite">${m.src.length > 1 ? 'Sources' : 'Source'} ${cite(m.src)}</span></p>${m.name === 'Loosening' ? `<table><thead><tr><th>Exercise</th><th>Repeats \u00d7 hold</th></tr></thead><tbody>${Object.values(EX.E).filter(e => e.slot === 'loose').map(e => `<tr><td>${e.name}<small>${e.quick ? 'one-minute sessions only' : e.place === 'h' ? 'floor or bed' : 'standing'}${e.tags.includes('end') ? ', left out with osteoporosis or pain past the knee' : ''}</small></td><td>${amount(e)}</td></tr>`).join('')}</tbody></table>` : ''}`).join('')}
    <h2>When it changes</h2><dl>${INFO.rules.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p>${INFO.rulesWhy} <span class="cite">Sources ${cite([14, 15])}</span></p>
    <h2>Where the evidence is thin</h2><ul>${INFO.thin.map(x => `<li>${x}</li>`).join('')}</ul><p class="cite">Sources ${cite([4, 5, 6, 8, 16])}</p><ul>${INFO.moreThin.map(x => `<li>${x}</li>`).join('')}</ul><p class="cite">Sources ${cite([18, 19, 21, 22, 23])}</p>
    <h2>Warning signs</h2><h3 class="red">Emergency</h3><ul>${INFO.emergency.map(x => `<li>${x}</li>`).join('')}</ul><h3>Examined first</h3><ul>${INFO.doctor.map(x => `<li>${x}</li>`).join('')}</ul><p class="cite">Source ${cite([13])}</p>
    <h2>Sources</h2><ol class="sources">${INFO.sources.map(([t, d], i) => `<li id="src${i + 1}">${t} <a href="https://doi.org/${d}" target="_blank" rel="noopener noreferrer">doi.org/${d}</a></li>`).join('')}</ol><p class="small">Found through PubMed. Links need internet.</p></section>`;

  /* ---------- files ---------- */
  async function give(name, obj, title) {
    const text = JSON.stringify(obj), file = (() => { try { return new File([text], name, { type: 'application/json' }); } catch (_) { return null; } })();
    try { if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return true; } } catch (e) { if (e && e.name === 'AbortError') return false; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
  }
  const pick = cb => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { try { cb(JSON.parse(await i.files[0].text())); } catch (_) { toast('That file couldn\u2019t be read.'); } }; i.click(); };
  const stamp = () => new Date().toISOString().slice(0, 10);

  /* ---------- taps ---------- */
  const T = {
    role: v => { D.role = v; if (v === 'follow') D.set.theme = 'auto'; save(); if (v === 'do' && !standalone()) { view = 'install'; app.innerHTML = P.install(); document.body.className = 'v-install'; return; } go('home'); },
    install: async () => { if (deferred) { deferred.prompt(); deferred = null; } }, noinstall: () => go('home'),
    start: begin, mins: v => { D.set.mins = +v; save(); go('home', true); }, place: v => { D.set.place = v; save(); go('home', true); },
    none: () => answered(true), yes: () => { A.i === 0 ? (A = null, block('now')) : (A.doctor = true, block('doctor', 'list')); },
    next: () => answered(true), has: v => { A.has = A.has.includes(v) ? A.has.filter(x => x !== v) : [...A.has, v]; go('check', true); }, where: v => { A.where = v ? [v] : []; answered(true); }, pain: v => { A.pain = +v; answered(true); },
    stand: v => { A.stand = v; answered(true); }, wall: v => { A.wall = v; answered(true); }, floor: v => { A.floor = v; answered(true); }, qback: () => { A.i--; go('check'); },
    cleared: () => { const c = D.check; D.flags.push({ t: now(), k: 'cleared' });
      if (!Array.isArray(c.avoid)) { A = { i: c.why === 'pain' ? 5 : 2, has: c.has || [], where: c.where || [], pain: c.pain || 0, cleared: true }; D.check = null; save(); push(); return go('check'); }
      c.blocked = null; c.why = null; c.ok = c.asked = now(); Object.assign(D.plan, { stage: Math.max(1, D.plan.stage - 1), dose: 0, flare: 0, good: 0, n: 0, since: now() }); save(); push(); go('home'); },
    walk: stroll, walkend, leave, enough: () => { S = Core.revive(D.cur); S.early = S.over = true; hold(); go('after'); },
    recheck: () => { Core.close(D); Core.closeWalk(D, now()); A = null; D.check = null; save(); go('check'); },
    newsign: () => openSheet('newsign'), nosign: () => { const was = sheetName; closeSheet(); if (D.check) { D.check.asked = now(); save(); } if (K) resume(); else if (was === 'recheck') (then || begin)(); }, sign: v => { closeSheet(); hold(); K = null; S = null; awake(false); block(v, 'list'); },
    pause: () => { if (K.paused) return resume(); if (K.mode === 'watch') return startWork(); openSheet('pause'); }, resume, watch: () => { closeSheet(); loadItem(true); }, slow: () => { D.set.slow = !D.set.slow; save(); closeSheet(); loadItem(true); },
    easier: () => { closeSheet(); swap(-1); }, harder: () => { closeSheet(); swap(1); }, skip: () => { closeSheet(); skipItem(); }, stop: () => ended(true), end: () => openSheet('pause'),
    hurts: () => openSheet('hurts'), 'hurt-easier': () => { S.hurt.push(K.e.id); hold(); closeSheet(); swap(-1, true); }, 'hurt-skip': () => { S.hurt.push(K.e.id); closeSheet(); skipItem(); }, 'hurt-stop': () => { S.hurt.push(K.e.id); S.done.length || S.done.push(K.e.id); ended(true); },
    voice: () => { const p = where(); D.set.voice[p] = !D.set.voice[p]; save(); $('#pvoice').innerHTML = ic(talking() ? 'voice' : 'mute'); $('#pvoice').setAttribute('aria-pressed', talking()); if (talking()) speak('Voice on', true); else try { speechSynthesis.cancel(); } catch (_) { /* no voice */ } },
    score: v => score(+v), del: v => { if (confirm('Delete this session?')) { D.log = D.log.filter(r => r.i !== v); save(); push(); go('progress', true); } },
    theme: v => { D.set.theme = v; save(); go(view, true); }, big: () => { D.set.big = !D.set.big; save(); go(view, true); }, sound: () => { D.set.sound = !D.set.sound; save(); go(view, true); }, vw: () => { D.set.voice.w = !D.set.voice.w; save(); go(view, true); }, vh: () => { D.set.voice.h = !D.set.voice.h; save(); go(view, true); },
    vname: v => { D.set.vname = v; save(); say('Hello. Breathe in, and slowly out. Well done.', true); go(view, true); },
    backup: async () => { const c = JSON.parse(JSON.stringify(D)); c.share = null; c.cur = null; c.walk.on = c.walk.wait = null; if (c.follow) c.follow = null; if (await give(`steady-backup-${stamp()}.json`, { steady: 'backup', data: c }, 'Steady backup')) { D.backupAt = now(); save(); } },
    restore: () => pick(j => { const d = j && j.steady === 'backup' && Core.upgrade(j.data); if (!d) return toast('That isn\u2019t a Steady backup.'); if (D.log.length && !confirm(`Replace the ${D.log.length} sessions on this phone with the ${d.log.length} in the backup?`)) return; d.share = D.share; d.follow = D.follow; D = d; save(); toast('Backup opened.'); go('home'); }),
    erase: () => { if (confirm('Erase all entries on this phone? This can\u2019t be undone.')) { const s = D.share; D = Core.fresh(); if (s) { D.share = s; Sync.stopSharing(D); } store.removeItem(Core.KEEP); save(); store.removeItem(Core.KEEP); push(); A = null; go('home'); } },
    swap: v => { D.role = v; save(); go('home'); }, move: v => { cur = v; go('move'); },
    flags: () => { if (D.share && D.share.on) { D.share.flags = !D.share.flags; save(); push(); } else P.share.f = !P.share.f; const c = $('#code'), t = c && c.value; go('share', true); if (t) $('#code').value = t; },
    pastecode: async () => { try { $('#code').value = await navigator.clipboard.readText(); } catch (_) { $('#code').focus(); toast('Press and hold in the box, then Paste.'); } },
    share: async () => { const t = $('#code').value; try { await Sync.startSharing(D, t, on() ? D.share.flags : P.share.f); P.share.more = P.share.gone = false; save(); toast('Sharing is on.'); go('share', true); push(); } catch (e) { toast(e.code === 'offline' ? 'You need internet for this step.' : e.code === 'used' ? 'That code was already used. Ask for a new one.' : e.code === 'gone' ? 'That code has run out. Ask for a new one.' : 'That code isn\u2019t complete. Copy the whole code.'); } },
    newcode: () => { P.share.more = true; go('share', true); $('#code').focus(); },
    unshare: () => { Sync.stopSharing(D); save(); go('share', true); push(); }, sendfile: () => give(`steady-progress-${stamp()}.json`, { steady: 'progress', at: now(), data: Core.snapshot(D, D.share ? D.share.flags : P.share.f) }, 'Steady progress'),
    openfile: () => pick(j => { if (!j || j.steady !== 'progress' || !j.data || !Array.isArray(j.data.log)) return toast('That isn\u2019t a progress file.'); D.follow = Object.assign(D.follow || {}, { data: j.data, at: +j.at || now(), file: true, code: null }); save(); go('follow'); }),
    mkcode: async () => { try { await Sync.startFollowing(D, P.setup); save(); go('follow'); } catch (e) { if (e.code === 'setup') { const c = prompt(P.setup ? 'That setup code didn\u2019t match. Try again.' : 'Setup code'); P.setup = c || null; if (c) return T.mkcode(); return; } toast(e.code === 'offline' ? 'You need internet to make a code.' : e.code === 'full' ? 'There are too many open links. Try again in a week.' : 'Couldn\u2019t make a code just now.'); } },
    sendcode: async () => { try { await navigator.share({ text: D.follow.code }); } catch (e) { if (!e || e.name !== 'AbortError') T.copycode(); } }, copycode: async () => { try { await navigator.clipboard.writeText(D.follow.code); toast('Copied.'); } catch (_) { toast('Press and hold the code to copy it.'); } },
    pull: () => pull(), name: () => { const n = prompt('Name or nickname, kept on this phone only', D.follow && D.follow.name || ''); if (n != null) { D.follow = D.follow || null; if (D.follow) { D.follow.name = n.slice(0, 30); save(); } go('home'); } }, reload: () => update()
  };
  document.addEventListener('touchstart', () => {}, { passive: true });     // lets Safari show a button going down under the thumb
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-act],[data-go]'); touched = true; if (!b) { if (ev.target === sheet && sheetName === 'pause') resume(); return; } if (b.dataset.go) go(b.dataset.go); else T[b.dataset.act](b.dataset.v); });
  const tip = ev => { const h = ev.target.closest && ev.target.closest('.hit'), g = document.querySelector('.chart .tip'); if (!g) return; if (!h) { g.setAttribute('hidden', ''); return; } const x = +h.dataset.x, y = +h.dataset.y; g.removeAttribute('hidden'); g.innerHTML = `<path d="M${x} 10V166"/><circle cx="${x}" cy="${y}" r="5"/><text x="${Math.max(70, Math.min(280, x))}" y="${y > 40 ? y - 14 : y + 26}" text-anchor="middle">${h.dataset.tip}</text>`; };
  document.addEventListener('pointerover', tip); document.addEventListener('focusin', tip);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { if (K) resume(); else closeSheet(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (K && !K.paused) openSheet('pause'); hold(); } else { if (S && D.cur && !Core.fresh3(D.cur.u, now())) drop(); else if (view === 'home' && D.role === 'do' && sheet.hidden) go('home', true); if (D.role === 'follow') pull(true); push(); if (reg) reg.update().catch(() => {}); } });
  window.addEventListener('online', () => { push(); if (D.role === 'follow') pull(true); });
  setInterval(() => { if (!document.hidden && D.role === 'follow' && view === 'follow') pull(true); }, 60000);

  /* ---------- new versions: fetched in the background, switched at a quiet moment ---------- */
  let deferred = null, reg = null, switching = false;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (view === 'install') app.innerHTML = P.install(); });
  function update() { if (reg && reg.waiting) { switching = true; reg.waiting.postMessage('switch'); } }
  const quietMoment = () => !K && !S && sheet.hidden && !A && (!touched || view === 'home' || view === 'follow');
  function offered() { if (quietMoment()) update(); else if (reg && reg.waiting) setTimeout(offered, 4000); }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.__noSW) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { offlineReady = true; if (had || switching) location.reload(); });
    window.addEventListener('load', async () => { try { reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); if (reg.waiting && navigator.serviceWorker.controller) offered();
      reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offered(); }); }); await navigator.serviceWorker.ready; offlineReady = true; } catch (_) { /* the app still works while there is internet */ } });
  }

  window.Steady = { get data() { return D; }, go, pull, push, get session() { return S; }, get clock() { return K; } };
  go('home'); raf = requestAnimationFrame(frame); push(); if (D.role === 'follow') pull(true);
})();
