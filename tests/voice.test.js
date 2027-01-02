/* Which voice is used, and the small list to choose from. How a voice sounds can only be heard on a real phone. */
const test = require('node:test'), assert = require('node:assert'), { open, onboard } = require('./harness');
const v = (name, lang, uri = '') => ({ name, lang, voiceURI: uri || 'com.apple.voice.compact.' + lang + '.' + name, localService: true, default: true }), clean = x => assert.deepEqual(x.errors, []);
/* the order an iPhone may list them in: joke and robotic voices mixed in, one voice twice */
const IPHONE = [v('Albert', 'en-US', 'com.apple.speech.synthesis.voice.Albert'), v('Anna', 'de-DE'), v('Arthur', 'en-GB'), v('Bad News', 'en-US', 'com.apple.speech.synthesis.voice.BadNews'), v('Daniel', 'en-GB'), v('Daniel', 'fr-FR'), v('Eddy (English (US))', 'en-US', 'com.apple.eloquence.en-US.Eddy'), v('Fred', 'en-US', 'com.apple.speech.synthesis.voice.Fred'), v('Karen', 'en-AU'), v('Moira', 'en-IE'), v('Rishi', 'en-IN'), v('Samantha', 'en-US'), v('Samantha', 'en-US'), v('Tessa', 'en-ZA'), v('Whisper', 'en-US', 'com.apple.speech.synthesis.voice.Whisper')];
const start = (o, a) => { const x = open(undefined, o); onboard(x, a); x.tap('[data-go=home]'); return x; }, names = x => x.all('[data-act=vname]').map(b => b.dataset.v), used = x => x.uttered.at(-1), chosen = x => x.all('[data-act=vname][aria-pressed=true]').map(b => b.dataset.v);

test('an iPhone: the gentle voice is used by itself, never a joke or robotic one', () => {
  const x = start({ voices: IPHONE }); x.tap('[data-act=place][data-v=h]'); x.tap('[data-act=start]'); assert.equal(used(x).voice.name, 'Samantha'); assert.equal(used(x).lang, 'en-US'); assert.ok(used(x).rate < .95 && used(x).rate >= .85); assert.ok(used(x).pitch > 1 && used(x).pitch <= 1.1);
  x.run(1500, () => x.d.body.className === 'v-after'); assert.ok(x.uttered.length > 10); assert.ok(x.uttered.every(u => u.voice.name === 'Samantha')); clean(x);
});
test('the list: five at most, good ones only, each once', () => { const x = start({ voices: IPHONE }); x.w.Steady.go('more'); assert.deepEqual(names(x), ['Samantha', 'Moira', 'Karen', 'Tessa', 'Daniel']); assert.deepEqual(chosen(x), ['Samantha']); assert.match(x.text(), /Irish/); clean(x); });
test('one tap plays a voice and keeps it, also after the app is closed', () => {
  const x = start({ voices: IPHONE }); x.w.Steady.go('more'); const n = x.uttered.length; x.tap('[data-act=vname][data-v=Moira]'); assert.equal(x.uttered.length, n + 1); assert.equal(used(x).voice.name, 'Moira'); assert.equal(used(x).lang, 'en-IE'); assert.deepEqual(chosen(x), ['Moira']);
  const y = open(x.store(), { voices: IPHONE }); y.w.Steady.go('more'); assert.deepEqual(chosen(y), ['Moira']); y.w.Steady.go('home'); y.tap('[data-act=place][data-v=h]'); y.tap('[data-act=start]'); assert.equal(used(y).voice.name, 'Moira');
  const z = open(x.store(), { voices: [v('Samantha', 'en-US'), v('Karen', 'en-AU')] }); z.w.Steady.go('more'); assert.deepEqual(chosen(z), ['Samantha'], 'a voice that is gone gives way to the next one'); [x, y, z].forEach(clean);
});
test('voices that load late are picked up, and with none the phone uses its own', () => {
  const x = start({ voices: [] }); x.w.Steady.go('more'); assert.deepEqual(names(x), []); x.voicesArrive(IPHONE); assert.equal(names(x).length, 5);
  const y = start({ voices: [] }); y.tap('[data-act=place][data-v=h]'); y.tap('[data-act=start]'); assert.ok(y.said.length); assert.equal(used(y).voice, undefined); assert.equal(used(y).lang, 'en-US'); [x, y].forEach(clean);
});
test('the better copy of a voice wins, and other phones work too', () => {
  const x = start({ voices: [v('Samantha', 'en-US'), v('Samantha (Enhanced)', 'en-US', 'com.apple.voice.enhanced.en-US.Samantha'), v('Karen', 'en-AU')] }); x.w.Steady.go('more'); assert.deepEqual(names(x), ['Samantha', 'Karen']); x.tap('[data-act=vname][data-v=Samantha]'); assert.match(used(x).voice.name, /Enhanced/);
  const y = start({ voices: [v('English United Kingdom', 'en_GB', 'a'), v('English United States', 'en_US', 'b'), { name: 'Online', lang: 'en-US', voiceURI: 'c', localService: false }] }); y.w.Steady.go('more'); assert.deepEqual(names(y), ['English United States', 'English United Kingdom']); y.tap('[data-act=vname][data-v="English United States"]'); assert.equal(used(y).lang, 'en-US');
  const z = start({ voices: [v('Albert', 'en-US', 'com.apple.speech.synthesis.voice.Albert')] }); z.w.Steady.go('more'); assert.deepEqual(names(z), []); [x, y, z].forEach(clean);
});
test('the list hides when the voice is off, and a stuck voice is woken', () => {
  const x = start({ voices: IPHONE }); x.w.Steady.go('more'); x.tap('[data-act=vh]'); assert.deepEqual(names(x), []); x.tap('[data-act=vw]'); assert.equal(names(x).length, 5); x.w.speechSynthesis.paused = true; x.tap('[data-act=vname][data-v=Karen]'); assert.equal(x.w.speechSynthesis.paused, false); clean(x);
});
test('the choice is not in what is shared', () => { const x = start({ voices: IPHONE }); x.w.Steady.go('more'); x.tap('[data-act=vname][data-v=Tessa]'); assert.doesNotMatch(JSON.stringify(x.w.Core.snapshot(x.data(), true)), /Tessa/); });
test('entries, settings and the sharing link of 1.2.0 stay', () => {
  const NOON = new Date(2027, 0, 5, 12).getTime(), old = { v: 1, role: 'do', set: { theme: 'dark', big: true, sound: false, voice: { w: true, h: false }, mins: 2, place: 'h', slow: true }, check: { at: NOON - 864e5, asked: NOON - 864e5, pain: 2, has: ['curve'], where: ['back'], ok: null, blocked: null, stage: 2, avoid: [], cap: 0 }, plan: { stage: 2, dose: 1, good: 2, flare: 0, n: 5, since: NOON - 9 * 864e5 }, slot: { wside: -1 }, seen: { 'w-brace': 4 }, off: { 'w-loose1': NOON }, walk: { min: 7, good: 1, on: null, wait: null }, cur: null, log: [1, 2, 3].map(i => ({ i: 'k' + i, t: NOON - (5 - i) * 864e5, m: 5, s: 2, d: 0, p: 2, pl: 'w', x: ['w-brace'], h: [] })), flags: [], share: { id: 'abc', on: true, write: 'w', pub: 'p', seq: 3, since: 1, sent: 1 }, follow: null, savedAt: 5 };
  const x = open({ 'steady:data': JSON.stringify(old) }, { now: NOON, voices: IPHONE }); const same = () => { for (const k of ['role', 'set', 'plan', 'slot', 'seen', 'off', 'walk', 'log', 'check', 'share']) assert.deepEqual(JSON.parse(JSON.stringify(x.data()[k])), old[k], k); }; same();
  x.w.Steady.go('more'); x.tap('[data-act=vname][data-v=Karen]'); old.set.vname = 'Karen'; same(); clean(x);
});
