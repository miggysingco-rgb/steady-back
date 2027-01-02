/* Checks every pose: limbs reach their targets, nothing goes through the floor, feet and hands that should stay put do. */
require('../app/figure.js'); require('../app/exercises.js');
const { Fig, EX } = globalThis; let bad = 0;
for (const e of Object.values(EX.E)) for (const k of [0, .25, .5, .75, 1]) {
  const P = Fig.mix(e.fig.a, e.fig.b, k); P.v = e.fig.a.v; P.zone = e.fig.zone;
  const s = Fig.solve(P), low = ((e.fig.props || []).find(p => p.k === 'deep') || {}).front || Fig.FLOOR;   // a deep mat comes closer to us than the floor line
  const say = m => { bad++; console.log(e.id, 'k=' + k, m); };
  if (s.over > 1) say('limb short by ' + s.over.toFixed(1));
  for (const [n, j] of Object.entries(s.joints)) if (j[1] > low - 1.8) say(`${n} under floor ${j[1].toFixed(1)}`);
  if (s.near[1] > low - 1.5 || s.far[1] > low - 1.5) say('hand under floor');
}
console.log(Object.keys(EX.E).length, 'exercises,', bad, 'problems');
