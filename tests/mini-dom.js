/* A small stand-in for a browser page, just enough for this app's tests, so they need nothing installed.
   JSDOM=./mini-dom.js node --test tests/   (from this folder's parent; jsdom itself still works too) */
const vm = require('vm');
const VOID = new Set('meta link input br hr img area base col path circle ellipse line rect use stop'.split(' ')), camel = s => s.replace(/-(\w)/g, (_, c) => c.toUpperCase()), kebab = s => s.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
const un = s => s.replace(/&(amp|lt|gt|quot|nbsp|#39|times|rarr);/g, (_, n) => ({ amp: '&', lt: '<', gt: '>', quot: '"', nbsp: '\u00a0', '#39': "'", times: '\u00d7', rarr: '\u2192' }[n])), escd = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
class Ev { constructor(t, o = {}) { Object.assign(this, { bubbles: false }, o); this.type = t; } preventDefault() { this.defaultPrevented = true; } stopPropagation() { this.stopped = true; } }
class Target {
  addEventListener(t, f) { ((this._on ||= {})[t] ||= []).push(f); } removeEventListener(t, f) { const a = this._on && this._on[t]; if (a && a.includes(f)) a.splice(a.indexOf(f), 1); }
  dispatchEvent(e) { e.target ||= this; for (let n = this; n; n = e.bubbles ? n.up || null : null) { for (const f of [...(n._on && n._on[e.type] || [])]) try { f.call(n, e); } catch (x) { (this.page || this).fail(x); } if (e.stopped) break; } return !e.defaultPrevented; }
}
class Text { constructor(t) { this.data = t; } get textContent() { return this.data; } set textContent(t) { this.data = String(t); } get html() { return escd(this.data); } }
class El extends Target {
  constructor(page, tag) { super(); this.page = page; this.tagName = tag.toUpperCase(); this.tag = tag.toLowerCase(); this.a = new Map(); this.kids = []; this.up = null;
    const el = this;
    this.dataset = new Proxy({}, { get: (_, k) => typeof k === 'string' ? el.a.get('data-' + kebab(k)) : undefined, set: (_, k, v) => { el.a.set('data-' + kebab(k), String(v)); return true; }, has: (_, k) => el.a.has('data-' + kebab(k)), deleteProperty: (_, k) => { el.a.delete('data-' + kebab(k)); return true; } });
    this.style = { setProperty(k, v) { this[k] = v; } };
    this.classList = { list: () => (el.a.get('class') || '').split(/\s+/).filter(Boolean), contains: c => el.classList.list().includes(c), add: (...c) => el.a.set('class', [...new Set([...el.classList.list(), ...c])].join(' ')), remove: (...c) => el.a.set('class', el.classList.list().filter(x => !c.includes(x)).join(' ')), toggle: (c, on) => { const n = on === undefined ? !el.classList.contains(c) : !!on; el.classList[n ? 'add' : 'remove'](c); return n; } };
  }
  getAttribute(k) { return this.a.has(k) ? this.a.get(k) : null; } setAttribute(k, v) { this.a.set(k, String(v)); } removeAttribute(k) { this.a.delete(k); } hasAttribute(k) { return this.a.has(k); }
  get id() { return this.a.get('id') || ''; } set id(v) { this.a.set('id', v); } get className() { return this.a.get('class') || ''; } set className(v) { this.a.set('class', v); }
  get hidden() { return this.a.has('hidden'); } set hidden(v) { v ? this.a.set('hidden', '') : this.a.delete('hidden'); } get open() { return this.a.has('open'); } set open(v) { v ? this.a.set('open', '') : this.a.delete('open'); }
  get value() { return this._v ?? this.a.get('value') ?? (this.tag === 'textarea' ? this.textContent : ''); } set value(v) { this._v = String(v); }
  get children() { return this.kids.filter(k => k instanceof El); } get firstElementChild() { return this.children[0] || null; } get lastElementChild() { return this.children.at(-1) || null; } get nextElementSibling() { const c = this.up ? this.up.children : []; return c[c.indexOf(this) + 1] || null; } get lastChild() { return this.kids.at(-1) || null; } get childNodes() { return this.kids; } get firstChild() { return this.kids[0] || null; } get parentNode() { return this.up; } get parentElement() { return this.up; }
  get textContent() { return this.kids.map(k => k.textContent).join(''); } set textContent(t) { this.kids.forEach(k => { k.up = null; }); this.kids = String(t) ? [new Text(String(t))] : []; }
  get html() { return `<${this.tag}${[...this.a].map(([k, v]) => ` ${k}="${escd(v).replace(/"/g, '&quot;')}"`).join('')}>${this.innerHTML}</${this.tag}>`; } get innerHTML() { return this.kids.map(k => k.html).join(''); } get outerHTML() { return this.html; }
  set innerHTML(h) { this.kids.forEach(k => { k.up = null; }); this.kids = []; parse(this.page, this, String(h)); }
  append(...n) { for (let x of n) { if (typeof x === 'string') x = new Text(x); else if (x.up) x.remove(); x.up = this; this.kids.push(x); } } appendChild(n) { this.append(n); return n; } remove() { if (this.up) { this.up.kids = this.up.kids.filter(k => k !== this); this.up = null; } }
  contains(n) { for (; n; n = n.up) if (n === this) return true; return false; } *walk() { for (const k of this.children) { yield k; yield* k.walk(); } }
  matches(s) { return s.split(',').some(p => hit(this, steps(p.trim()))); } closest(s) { for (let n = this; n instanceof El; n = n.up) if (n.matches(s)) return n; return null; }
  querySelector(s) { for (const e of this.walk()) if (e.matches(s)) return e; return null; } querySelectorAll(s) { return [...this.walk()].filter(e => e.matches(s)); }
  click() { if (!this.a.has('disabled')) this.dispatchEvent(new Ev('click', { bubbles: true })); } focus() { this.page.activeElement = this; } blur() {} scrollIntoView() {} getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }; }
  get clientWidth() { return 0; } get clientHeight() { return 0; } get offsetWidth() { return 0; }
}
const cache = new Map();
function steps(s) {                                                  // "a > b [c=d]" becomes the parts to match, last one first
  if (cache.has(s)) return cache.get(s); const out = [], re = /\s*(>)\s*|(\s+)|((?:[\w-]+|\*|[#.][\w-]+|\[[\w-]+(?:\^?=(?:"[^"]*"|[^\]]*))?\])+)/y; let m, rel = ' ', i = 0;
  while (i < s.length) { re.lastIndex = i; if (!(m = re.exec(s))) throw new Error('selector not supported: ' + s); i = re.lastIndex; if (m[1]) rel = '>'; else if (m[3]) { const t = []; for (const p of m[3].matchAll(/^([\w-]+|\*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:(\^?=)("[^"]*"|[^\]]*))?\]/g)) t.push(p[1] ? e => p[1] === '*' || e.tag === p[1].toLowerCase() : p[2] ? e => e.id === p[2] : p[3] ? e => e.classList.contains(p[3]) : e => { const v = e.a.get(p[4]), w = p[6] && p[6].replace(/^"|"$/g, ''); return v !== undefined && (!p[5] || (p[5] === '=' ? v === (w || '') : v.startsWith(w))); }); out.unshift({ t, rel }); rel = ' '; } }
  cache.set(s, out); return out;
}
function hit(e, st, i = 0) { if (!st[i].t.every(f => f(e))) return false; if (i === st.length - 1) return true; for (let n = e.up; n instanceof El; n = n.up) { if (hit(n, st, i + 1)) return true; if (st[i].rel === '>') return false; } return false; }
function parse(page, root, h) {
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/giy; let at = root, i = 0, m;
  while (i < h.length) { re.lastIndex = i; if (!(m = re.exec(h))) throw new Error('broken markup near: ' + h.slice(i, i + 80)); i = re.lastIndex;
    if (m[1]) { const t = m[1].toLowerCase(); if (VOID.has(t)) continue; if (at === root || at.tag !== t) throw new Error(`</${t}> closes <${at.tag}> near: ` + h.slice(Math.max(0, i - 80), i)); at = at.up; }
    else if (m[2]) { const e = new El(page, m[2]); for (const p of m[3].matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) e.a.set(p[1], un(p[2] ?? p[3] ?? p[4] ?? '')); e.up = at; at.kids.push(e); if (!m[4] && !VOID.has(e.tag)) at = e; }
    else if (m[5]) { const t = new Text(un(m[5])); t.up = at; at.kids.push(t); } }
  if (at !== root) throw new Error(`<${at.tag}> is never closed`);
}
class VirtualConsole { constructor() { this.h = {}; } on(k, f) { this.h[k] = f; } }
class JSDOM {
  constructor(html, o = {}) {
    const kept = new Map(), win = new Target(), fail = x => o.virtualConsole.h.jsdomError({ detail: x }), doc = new El(null, '#document'); doc.page = doc; doc.fail = fail; doc.up = win; win.fail = fail;
    parse(doc, doc, html); doc.documentElement = doc.children[0]; doc.body = doc.querySelector('body'); doc.head = doc.querySelector('head'); doc.activeElement = doc.body; doc.createElement = t => new El(doc, t); doc.createElementNS = (_, t) => new El(doc, t); doc.title = '';
    const localStorage = { getItem: k => kept.has(k) ? kept.get(k) : null, setItem: (k, v) => { kept.set(String(k), String(v)); }, removeItem: k => { kept.delete(k); }, key: i => [...kept.keys()][i] ?? null, get length() { return kept.size; }, clear: () => kept.clear() };
    const g = { document: doc, localStorage, navigator: { userAgent: o.userAgent || 'test', onLine: true, language: 'en' }, location: Object.assign(new URL(o.url), { reload() {} }), console, setTimeout, clearTimeout, setInterval, clearInterval, URL, Blob, File, Event: Ev, addEventListener: win.addEventListener.bind(win), removeEventListener: win.removeEventListener.bind(win), dispatchEvent: win.dispatchEvent.bind(win), AbortController, TextEncoder, TextDecoder, btoa, atob, performance, queueMicrotask, innerWidth: 390, innerHeight: 844, devicePixelRatio: 1 };
    vm.createContext(g); const w = vm.runInContext('globalThis', g); w.window = w; w.self = w; w.eval = s => vm.runInContext(s, g); this.window = w;
  }
}
module.exports = { JSDOM, VirtualConsole };
