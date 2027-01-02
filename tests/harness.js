/* Opens the real app in jsdom with a clock the test controls. */
const fs = require('fs'), path = require('path'), { JSDOM, VirtualConsole } = require(process.env.JSDOM || 'jsdom'), { webcrypto } = require('crypto');
const APP = process.env.STEADY_APP || path.join(__dirname, '../app');
exports.open = (stored, o = {}) => {
  const A = (o.app || APP) + '/', errors = [], vc = new VirtualConsole(); vc.on('jsdomError', e => errors.push(String(e.detail && e.detail.stack || e.stack || e))); vc.on('error', e => errors.push(String(e)));
  const html = fs.readFileSync(A + 'index.html', 'utf8').replace(/<script src="([^"]+)"><\/script>/g, '').replace(/<link[^>]+>/g, '');
  const dom = new JSDOM(html, { url: 'https://example.test/steady/', runScripts: 'outside-only', pretendToBeVisual: false, virtualConsole: vc, userAgent: o.ua }), w = dom.window;
  let t = o.now || Date.now(), raf = null, ts = 0; const said = [], uttered = [], heard = [];
  w.Date.now = () => t; w.requestAnimationFrame = f => { raf = f; return 1; }; w.scrollTo = () => {}; w.matchMedia = q => ({ matches: !!(o.media && q.includes(o.media)) }); w.confirm = () => o.confirm !== false; w.prompt = () => o.prompt || null;
  Object.defineProperty(w, 'crypto', { value: webcrypto }); w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.Uint8Array = Uint8Array; w.ArrayBuffer = ArrayBuffer;
  w.SpeechSynthesisUtterance = function (x) { this.text = x; }; w.speechSynthesis = { getVoices: () => o.voices || [{ lang: 'en-US', localService: true }], addEventListener: (_, f) => heard.push(f), speak: u => { said.push(u.text); uttered.push(u); }, cancel() {}, resume() { this.paused = false; } };
  w.fetch = o.fetch || (async () => { throw new TypeError('offline'); }); if (stored) for (const k in stored) w.localStorage.setItem(k, stored[k]);
  for (const f of ['config.js', 'figure.js', 'exercises.js', 'info.js', 'core.js', 'sync.js', 'app.js']) { let s = fs.readFileSync(A + f, 'utf8'); if (f === 'app.js') w.eval('{ const o = Fig.Figure.prototype.set; let n = 0; Fig.Figure.prototype.set = function (...a) { if (!window.__play || n++ % 10 === 0) return o.apply(this, a); }; }'); if (f === 'config.js') s += `\nAPP_CONFIG.sync='${o.sync || ''}'`; w.eval(s); }
  const x = { w, d: w.document, errors, said, uttered, voicesArrive: v => { o.voices = v; heard.forEach(f => f()); }, get now() { return t; }, set now(v) { t = v; },
    q: s => w.document.querySelector(s), all: s => [...w.document.querySelectorAll(s)], text: () => (w.document.querySelector('#sheet').hidden ? '' : w.document.querySelector('#sheet').textContent + ' ') + w.document.querySelector('#app').textContent.replace(/\s+/g, ' '),
    tap: s => { const e = typeof s === 'string' ? w.document.querySelector(s) : s; if (!e) throw new Error('nothing to tap: ' + s + ' on ' + w.document.body.className + ': ' + x.text().slice(0, 200)); e.click(); },
    run: (sec, until, all) => { let n = 0; w.__play = !all; for (let i = 0; i < sec * 10; i++) { ts += 99.9; t += 100; n += .1; const f = raf; f(ts); if (until && until()) break; } w.__play = false; return n; },
    store: () => { const r = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); r[k] = w.localStorage.getItem(k); } return r; }, data: () => w.Steady.data, wait: (ms = 30) => new Promise(r => setTimeout(r, ms)) };
  return x;
};
exports.onboard = (x, a = {}) => {
  x.tap('[data-act=role][data-v=do]'); if (x.q('[data-act=noinstall]')) x.tap('[data-act=noinstall]');
  x.tap('[data-act=none]'); x.tap('[data-act=none]'); for (const h of a.has || []) x.tap(`[data-act=has][data-v=${h}]`); x.tap('[data-act=next]');
  x.tap(`[data-act=where][data-v="${a.where || ''}"]`); x.tap(`[data-act=pain][data-v="${a.pain || 0}"]`); if (x.d.body.className === 'v-blocked') return;
  for (const k of ['stand', 'wall', 'floor']) x.tap(`[data-act=${k}][data-v=${a[k] || 'easy'}]`);
};
