/* The exercise ladders. Each slot has four steps for a chair, wall or desk (w) and four for the floor or a bed (h).
   tempo: seconds to go, back and rest. dose: three settings of [repeats, hold seconds], lightest first. */
(function (root) {
  'use strict';
  const { Fig } = root;
  const mat = { k: 'mat', x: 34, w: 130 }, pil = { k: 'pillow', x: 47, y: 130, w: 22 };
  const SIT = { hip: [90, 104], foot: [115, 132] };
  const sit = (o) => Object.assign({ v: 'side', hip: SIT.hip, t: 90, ln: { p: SIT.foot }, lf: { p: [119, 132] } }, o);
  const chair = [{ k: 'chair', x: 88 }];
  const supA = { v: 'side', hip: [104, 126], t: 180, c: 2, an: { p: [102, 130.5], b: -1 }, ln: { p: [135, 132] }, lf: { p: [138, 132] } };
  const sup = o => Object.assign({}, supA, o);
  const quad = o => Object.assign({ v: 'side', hip: [84, 105.5], t: 7.4, c: 1, h: 4, an: { p: [115.8, 132.4] }, af: { p: [119, 132.4] }, ln: { p: [60.5, 130], toe: 180 }, lf: { p: [63, 130], toe: 180 } }, o);
  const quadProps = [{ k: 'mat', x: 34, w: 120 }, { k: 'pillow', x: 54, y: 134, w: 38, hh: 4 }];
  const bridge = { hip: [99.1, 110], t: 211, h: -31, c: 0, an: { p: [101, 131], b: -1 } };
  const LIFT = [[[121, 101], [121, 88]]];
  /* lying on the side, seen from the front: the knees are bent, so the shins go back from the knees, and we see them lying behind on the mat */
  const shinBack = { lL: { j: [140, 130.5], p: [149, 109.5], toe: 8, back: 1 }, lR: { j: [140.5, 121.5], p: [149.5, 100.5], toe: 8, back: 1 } };
  const deepMat = w => [{ k: 'deep', x: 58, w, back: 103, front: 139 }];
  const stand = o => Object.assign({ v: 'side', hip: [100, 83.4], t: 90, ln: { p: [100, 132] }, lf: { p: [104, 132] } }, o);

  const E = {};
  const ex = (id, o) => { E[id] = Object.assign({ id, sides: 1, tags: [] }, o); };

  /* ---------- warm up ---------- */
  ex('w-brace', {
    breath: 1, slot: 'warm', place: 'w', pos: 1, name: 'Breathe and brace, sitting', tempo: [4, 5, 1], words: ['Breathe in', '', 'Breathe out, firm up'], dose: [[5, 0], [5, 0], [5, 0]],
    steps: ['Sit tall near the front of the chair, feet flat and a comfortable width apart.', 'Breathe in and let your belly and lower ribs widen.', 'Breathe out slowly and gently firm your whole middle, as if someone were about to nudge you. About a third of your full effort.'],
    cue: 'Firm all the way round. Keep breathing.', feel: 'A light, even tightening around your waist, front, sides and back.', watch: 'Do not suck your belly in or hold your breath.',
    fig: { box: [40, 30, 130, 112], zone: 'belly', a: sit({ br: 0, t: 90, an: { p: [101, 90] } }), b: sit({ br: 3.4, t: 90, an: { p: [103.4, 90] } }), props: chair }
  });
  ex('h-brace', {
    breath: 1, slot: 'warm', place: 'h', pos: 1, tags: ['supine'], name: 'Breathe and brace, lying', tempo: [4, 5, 1], words: ['Breathe in', '', 'Breathe out, firm up'], dose: [[5, 0], [5, 0], [5, 0]],
    steps: ['Lie on your back with your knees bent, feet flat and your head on a pillow.', 'Breathe in and let your belly and lower ribs widen.', 'Breathe out slowly and gently firm your whole middle. About a third of your full effort.'],
    cue: 'Firm all the way round. Keep breathing.', feel: 'A light, even tightening around your waist.', watch: 'Do not push your back hard into the floor or hold your breath.', size: 'If lying flat feels heavy on your breathing, prop your upper body on two or three pillows.',
    fig: { box: [28, 62, 146, 80], zone: 'belly', a: sup({ br: 0, an: { p: [93, 114] } }), b: sup({ br: 3.4, an: { p: [93, 111.6] } }), props: [mat, pil] }
  });
  ex('w-rock', {
    slot: 'warm', place: 'w', pos: 1, name: 'Pelvic rock, sitting', tempo: [2, 2, 0], words: ['Roll up tall', '', 'Roll back'], dose: [[8, 1], [8, 1], [8, 1]],
    steps: ['Sit near the front of the chair, hands on your thighs.', 'Roll your pelvis forward until you sit tall with a small hollow in your low back.', 'Roll it back to a gentle slump. Stay in the easy part of the movement.'],
    cue: 'Small and easy. Find the middle.', feel: 'Your low back loosening as it moves.', watch: 'Do not force either end of the movement.',
    fig: { box: [40, 30, 130, 112], zone: 'back', a: sit({ t: 99, c: -5, h: -16, an: { p: [104, 99.5] } }), b: sit({ t: 87, c: 5, h: 2, an: { p: [108, 99.5] } }), props: chair }
  });
  ex('h-tilt', {
    slot: 'warm', place: 'h', pos: 1, tags: ['supine'], name: 'Pelvic tilt, lying', tempo: [2, 2, 1], words: ['Flatten gently', 'Hold', 'Let go'], dose: [[6, 2], [6, 3], [8, 3]],
    steps: ['Lie on your back, knees bent, feet flat.', 'Tilt your pelvis so that your low back gently meets the floor.', 'Let it go back to where it rests.'],
    cue: 'Gentle. Your hips stay down.', feel: 'Low belly working, low back loosening.', watch: 'Do not push through your feet or lift your hips.', size: 'A pillow under your head keeps your neck easy.',
    fig: { box: [28, 62, 146, 80], zone: 'belly', a: sup({ c: 4 }), b: sup({ c: -1, t: 181, hip: [104, 125.4] }), props: [mat, pil] }
  });

  /* ---------- front of the trunk ---------- */
  ex('w-front1', {
    slot: 'front', lvl: 1, place: 'w', pos: 1, tags: ['hold'], name: 'Hands to thighs press', tempo: [2, 1, 3], words: ['Press down', 'Hold', 'Ease off'], dose: [[5, 5], [6, 6], [6, 8]],
    steps: ['Sit tall, feet flat, palms on the tops of your thighs.', 'Brace, then press your palms down into your thighs while your legs hold firm.', 'Breathe out as you press. Ease off slowly.'],
    cue: 'Press down. Sit tall. Keep breathing.', feel: 'Your belly firming. Your arms do the pushing.', watch: 'Do not round forward or shrug.',
    fig: { box: [40, 30, 130, 112], zone: 'belly', a: sit({ t: 94, an: { p: [106, 99.5] } }), b: sit({ t: 88, an: { p: [109, 99.5] } }), props: chair, arrows: [[[134, 78], [134, 96]]] }
  });
  ex('w-front2', {
    st: 1, slot: 'front', lvl: 2, place: 'w', pos: 2, tags: ['hold', 'shoulder'], name: 'Wall plank', tempo: [3, 2, 5], words: ['Lean in', 'Hold', 'Push away'], dose: [[3, 8], [4, 10], [5, 10]],
    steps: ['Stand facing a wall. Put your forearms on it, elbows just below shoulder height.', 'Step your feet back until your body makes one straight, leaning line.', 'Brace and hold that line while you breathe. Walk your feet in to make it easier.'],
    cue: 'One straight line, ears to heels.', feel: 'Your belly and the fronts of your shoulders.', watch: 'Do not let your low back sag toward the wall.', size: 'Stand with your feet wider for a steadier base.',
    fig: { bad: { p: { hip: [122, 90], t: 74, c: 10 }, why: 'Back sagging' }, zone: 'belly', box: [60, 12, 130, 130], a: { v: 'side', hip: [106, 84.1], t: 78, an: { p: [138, 46] }, ln: { p: [96, 132] }, lf: { p: [95.5, 132] } }, b: { v: 'side', hip: [116.5, 87.5], t: 65.2, an: { p: [146, 45.5] }, ln: { p: [96, 132] }, lf: { p: [95.5, 132] } }, props: [{ k: 'wall', x: 149.5 }] }
  });
  ex('w-front3', {
    st: 1, slot: 'front', lvl: 3, place: 'w', pos: 3, tags: ['hold', 'shoulder', 'wrist'], name: 'Desk plank', tempo: [3, 3, 6], words: ['Move into line', 'Hold', 'Step in'], dose: [[3, 8], [4, 10], [5, 12]],
    steps: ['Put your hands on a heavy desk or counter that cannot slide, arms straight.', 'Walk your feet back until your body is one straight line.', 'Brace and hold, breathing out softly. Step in to rest.'],
    cue: 'Hips level with the line. Breathe.', feel: 'Your belly, front of hips and shoulders.', watch: 'Stop the hold when your hips start to drop.', size: 'A higher surface, such as a kitchen counter, makes this lighter.',
    fig: { bad: { p: { hip: [107, 99], t: 58, c: 11 }, why: 'Hips dropping' }, zone: 'belly', box: [50, 12, 150, 130], a: { v: 'side', hip: [87, 86], t: 20, h: 4, an: { p: [136, 95.5] }, ln: { p: [70, 131] }, lf: { p: [69, 131] } }, b: { v: 'side', hip: [101.5, 93.6], t: 50, h: 0, an: { p: [136, 95.5] }, ln: { p: [70, 131] }, lf: { p: [69, 131] } }, props: [{ k: 'desk', x: 131, y: 99, w: 62 }] }
  });
  ex('w-front4', {
    st: 1, slot: 'front', lvl: 4, place: 'w', pos: 3, sides: 2, tags: ['hold', 'shoulder', 'wrist', 'balance'], name: 'Desk plank with leg lift', tempo: [2, 2, 2], words: ['Lift one leg', 'Hold', 'Lower'], dose: [[4, 3], [5, 3], [6, 4]],
    steps: ['Get into the desk plank: hands on a heavy desk, body in one straight line.', 'Brace, then lift one straight leg a little way behind you.', 'Keep your hips level. Lower and repeat on the same side.'],
    cue: 'Hips stay level. Only the leg moves.', feel: 'Your belly and the buttock of the lifting leg.', watch: 'Do not let your back arch to get the leg higher.', size: 'A small lift is enough. Two inches counts.',
    fig: { bad: { p: { hip: [106, 98], t: 57, c: 11, ln: { p: [58, 101], toe: -10 } }, why: 'Back arching' }, zone: 'belly', box: [40, 12, 160, 130], a: { v: 'side', hip: [101.5, 93.6], t: 50, an: { p: [136, 95.5] }, ln: { p: [70, 131] }, lf: { p: [69, 131] } }, b: { v: 'side', hip: [101.5, 93.6], t: 50, an: { p: [136, 95.5] }, ln: { p: [60.5, 119], toe: -25 }, lf: { p: [69, 131] } }, props: [{ k: 'desk', x: 131, y: 99, w: 62 }] }
  });
  ex('h-front1', {
    slot: 'front', lvl: 1, place: 'h', pos: 1, sides: 2, tags: ['supine'], name: 'Heel slide', tempo: [3, 3, 1], words: ['Slide out', 'Pause', 'Slide back'], dose: [[5, 1], [6, 1], [8, 1]],
    steps: ['Lie on your back, knees bent, feet flat. Brace gently.', 'Slide one heel away along the floor until the leg is nearly straight.', 'Slide it back. Your back and pelvis stay still the whole time.'],
    cue: 'Only the leg moves. Breathe out as it slides.', feel: 'Low belly, working quietly.', watch: 'If your low back lifts away from the floor, slide less far.', size: 'A sock on a smooth floor makes the slide easier.',
    fig: { box: [28, 62, 146, 80], bad: { p: { hip: [104, 126], c: 12, an: { p: [92, 103], b: 1 } }, why: 'Back lifting off' }, zone: 'belly', a: sup({}), b: sup({ ln: { p: [151, 131], toe: 72 } }), props: [{ k: 'mat', x: 34, w: 140 }, pil] }
  });
  ex('h-front2', {
    slot: 'front', lvl: 2, place: 'h', pos: 1, sides: 2, tags: ['supine'], name: 'Lying march', tempo: [2, 3, 1], words: ['Lift one foot', 'Hold', 'Lower'], dose: [[5, 2], [6, 2], [8, 3]],
    steps: ['Lie on your back, knees bent, feet flat. Brace gently.', 'Lift one foot, knee bent, until the knee is above your hip.', 'Lower it slowly until the foot is down. Your pelvis does not rock.'],
    cue: 'Slow on the way down. Pelvis still.', feel: 'Low belly.', watch: 'If your back arches, lift only an inch or two.', size: 'Let the knee open out to the side a little to make room for your belly.',
    fig: { box: [28, 62, 146, 80], bad: { p: { hip: [104, 126], c: 12, an: { p: [92, 103], b: 1 } }, why: 'Back lifting off' }, zone: 'belly', a: sup({}), b: sup({ ln: { p: [127, 102], toe: 25 } }), props: [mat, pil] }
  });
  ex('h-front3', {
    slot: 'front', lvl: 3, place: 'h', pos: 1, sides: 2, tags: ['supine', 'over'], name: 'Opposite arm and leg, lying', tempo: [3, 3, 1], words: ['Reach and lower', 'Pause', 'Come back'], dose: [[4, 1], [5, 1], [6, 2]],
    steps: ['Lie on your back. Lift both knees above your hips, one at a time, and point your arms at the ceiling.', 'Brace. Lower one heel toward the floor as the opposite arm reaches back.', 'Come back to the middle and repeat on the same side.'],
    cue: 'Ribs down. Breathe out as you reach.', feel: 'The whole front of your trunk.', watch: 'Go only as low as you can with your back still.', size: 'Keep your arms still and move only the legs to make it lighter.',
    fig: { bad: { p: { hip: [104, 126], c: 12, an: { p: [92, 103], b: 1 } }, why: 'Back lifting off' }, zone: 'belly', box: [26, 60, 146, 82], a: sup({ an: { p: [73, 94.5] }, af: { p: [71, 94.5] }, ln: { p: [127, 101], toe: 25 }, lf: { p: [129, 101], toe: 25 } }), b: sup({ an: { p: [73, 94.5] }, af: { p: [44, 113] }, ln: { p: [143, 130], toe: 55 }, lf: { p: [129, 101], toe: 25 } }), props: [mat, pil] }
  });
  ex('h-front4', {
    slot: 'front', lvl: 4, place: 'h', pos: 3, tags: ['hold', 'kneel', 'shoulder', 'floor'], name: 'Plank from the knees', tempo: [3, 3, 8], words: ['Move into line', 'Hold', 'Hips back'], dose: [[3, 8], [4, 10], [4, 15]],
    steps: ['Kneel on a folded towel and rest on your forearms, elbows under your shoulders.', 'Move forward until knees, hips and shoulders make one straight line.', 'Brace and breathe. Push your hips back to rest.'],
    cue: 'Long line from knees to ears. Breathe.', feel: 'The whole front of your trunk, and your shoulders.', watch: 'End the hold when your low back starts to sag.', size: 'If the floor is hard to get to, use the desk plank. It trains the same thing.',
    fig: { bad: { p: { hip: [94, 125], t: 19, c: 11 }, why: 'Hips sagging' }, zone: 'belly', box: [32, 66, 140, 76], a: { v: 'side', hip: [86, 113], t: 0, c: 0, h: 8, an: { p: [139, 131.5] }, ln: { p: [47, 129], toe: 180 } }, b: { v: 'side', hip: [94, 122], t: 15, c: 1, h: 8, an: { p: [139, 131.5] }, ln: { p: [47, 127], toe: 180 } }, props: [{ k: 'mat', x: 34, w: 125 }, { k: 'pillow', x: 56, y: 134, w: 26, hh: 4 }] }
  });

  /* ---------- back of the trunk ---------- */
  ex('w-back1', {
    slot: 'back', lvl: 1, place: 'w', pos: 1, name: 'Tall lean, sitting', tempo: [3, 3, 1], words: ['Lean from the hips', 'Hold', 'Sit up'], dose: [[5, 2], [6, 3], [8, 4]],
    steps: ['Sit near the front of the chair, feet flat, hands resting on your thighs.', 'Brace. Tip forward from your hips with a long, straight back.', 'Hold, then sit up again by moving at the hips.'],
    cue: 'Chest and pelvis move as one piece.', feel: 'The muscles either side of your spine, lightly.', watch: 'Do not round your back to get lower.', size: 'Set your knees wider apart to make room to lean.',
    fig: { box: [40, 30, 130, 112], bad: { p: { c: -10, h: -28 }, why: 'Back rounding' }, zone: 'back', a: sit({ t: 90, an: { p: [108, 99.5] } }), b: sit({ t: 64, h: 2, an: { p: [113, 100] } }), props: chair }
  });
  ex('w-back2', {
    st: 1, slot: 'back', lvl: 2, place: 'w', pos: 2, name: 'Hip hinge to the wall', tempo: [3, 3, 1], words: ['Push hips back', 'Hold', 'Stand tall'], dose: [[6, 1], [8, 2], [8, 3]],
    steps: ['Stand with your back to a wall, heels about a foot away from it, hands on your thighs.', 'Brace. Push your hips back to touch the wall, sliding your hands down your thighs.', 'Keep your back long and your knees soft. Stand up by pushing the floor away with your strong legs.'],
    cue: 'Hips go back, back stays long.', feel: 'Buttocks, backs of your thighs and the muscles along your spine.', watch: 'Do not bend at the waist. The fold is at your hips.', size: 'A wider stance gives your belly room.',
    fig: { bad: { p: { hip: [80, 87], t: 42, c: -11, h: -26 }, why: 'Bending at the waist' }, zone: 'back', box: [40, 12, 130, 130], a: { v: 'side', hip: [85, 84.5], t: 89, an: { p: [91, 82] }, ln: { p: [84, 132] }, lf: { p: [88, 132] } }, b: { v: 'side', hip: [74.5, 88], t: 45, h: 4, an: { p: [91, 95] }, ln: { p: [84, 132] }, lf: { p: [88, 132] } }, props: [{ k: 'wall', x: 62, s: 'l' }] }
  });
  ex('w-back3', {
    st: 1, slot: 'back', lvl: 3, place: 'w', pos: 3, sides: 2, tags: ['balance'], name: 'Leg reach at the desk', tempo: [2, 2, 1], words: ['Reach back', 'Hold', 'Lower'], dose: [[4, 3], [5, 4], [6, 5]],
    steps: ['Lean on a heavy desk with straight arms, back long, feet under your hips.', 'Brace. Reach one leg straight back until your toes just leave the floor.', 'Hold without letting your pelvis twist, then lower.'],
    cue: 'Long leg, level hips.', feel: 'The buttock of the lifting leg and your low back muscles.', watch: 'Do not swing the leg or arch your back.', size: 'Keep a little more weight on your arms if balance is hard.',
    fig: { bad: { p: { c: 11, ln: { p: [50, 103], toe: -15 } }, why: 'Leg too high, back arching' }, zone: 'back', box: [40, 12, 150, 130], a: { v: 'side', hip: [92, 85], t: 48, h: 2, an: { p: [121, 92] }, ln: { p: [90, 132] }, lf: { p: [93, 132] } }, b: { v: 'side', hip: [92, 85], t: 46, h: 2, an: { p: [121, 92] }, ln: { p: [57, 118], toe: -48 }, lf: { p: [93, 132] } }, props: [{ k: 'desk', x: 116, y: 95.5, w: 68 }] }
  });
  ex('w-back4', {
    slot: 'back', lvl: 4, place: 'w', pos: 4, tags: ['weight'], kit: 'bag', name: 'Hip hinge with a bag', tempo: [3, 3, 2], words: ['Push hips back', 'Hold', 'Stand tall'], dose: [[6, 1], [8, 1], [10, 1]],
    steps: ['Hold a light bag in front of your thighs with both hands. Start with 2 to 3 kg.', 'Brace. Push your hips back and let the bag slide down close to your legs, to about knee height.', 'Stand tall by pushing the floor away.'],
    cue: 'Bag close to your legs. Back long.', feel: 'Buttocks, backs of your thighs and along your spine.', watch: 'Put the bag down if your back rounds.', size: 'Hold the bag at arm length between wide feet if your belly gets in the way.',
    fig: { bad: { p: { hip: [82, 87], t: 44, c: -11, h: -26, an: { p: [107, 95] } }, why: 'Back rounding' }, zone: 'back', hold: 'bag', box: [40, 12, 130, 130], a: { v: 'side', hip: [88, 84], t: 89, an: { p: [99, 81] }, ln: { p: [88, 132] }, lf: { p: [92, 132] } }, b: { v: 'side', hip: [76, 88.5], t: 46, h: 4, an: { p: [103, 96] }, ln: { p: [88, 132] }, lf: { p: [92, 132] } } }
  });
  ex('h-back1', {
    slot: 'back', lvl: 1, place: 'h', pos: 1, tags: ['supine', 'hold'], name: 'Press down, lying', tempo: [2, 1, 3], words: ['Press down', 'Hold', 'Ease off'], dose: [[5, 5], [6, 6], [6, 8]],
    steps: ['Lie on your back, knees bent, arms by your sides with palms down.', 'Brace. Press your heels and the backs of your arms into the floor.', 'Your hips stay down. Breathe, then ease off slowly.'],
    cue: 'Press heels and arms down. Hips stay put.', feel: 'Buttocks, back of your shoulders and along your spine.', watch: 'Do not hold your breath.', size: 'On a soft bed, press a little more gently.',
    fig: { box: [28, 62, 146, 80], zone: 'hip', a: sup({}), b: sup({ c: 1 }), props: [mat, pil], arrows: [[[90, 102], [90, 116]], [[144, 110], [144, 125]]] }
  });
  ex('h-back2', {
    slot: 'back', lvl: 2, place: 'h', pos: 3, sides: 2, tags: ['kneel', 'floor', 'wrist'], name: 'Leg slide on hands and knees', tempo: [3, 3, 1], words: ['Slide back', 'Hold', 'Slide in'], dose: [[4, 3], [5, 4], [6, 5]],
    steps: ['Kneel on a folded towel, hands under your shoulders, knees under your hips.', 'Brace. Slide one foot straight back along the floor, toes down.', 'Hold with your back level, then slide it in.'],
    cue: 'Your back is a flat table.', feel: 'Low back muscles and the buttock of the moving leg.', watch: 'Do not let your belly and back sag.', size: 'Set your knees a little wider. Rest on your fists or forearms if your wrists complain.',
    fig: { bad: { p: { c: 13 }, why: 'Back sagging' }, zone: 'back', box: [18, 62, 146, 80], a: quad({}), b: quad({ ln: { p: [41, 128.5], toe: -75 } }), props: quadProps }
  });
  ex('h-back3', {
    slot: 'back', lvl: 3, place: 'h', pos: 3, sides: 2, tags: ['kneel', 'floor', 'wrist'], name: 'Leg lift on hands and knees', tempo: [2, 2, 1], words: ['Lift the leg', 'Hold', 'Lower'], dose: [[4, 4], [5, 6], [5, 8]],
    steps: ['Kneel on a folded towel, hands under your shoulders, knees under your hips.', 'Brace. Reach one leg back and lift it no higher than your hip.', 'Hold with both hips facing the floor, then lower.'],
    cue: 'Reach long, not high.', feel: 'Along your spine and the buttock of the lifted leg.', watch: 'If your back arches, lower the leg until it stops.', size: 'The leg reach at the desk trains the same muscles with no kneeling.',
    fig: { bad: { p: { c: 13, ln: { p: [42, 88], toe: -50 } }, why: 'Leg too high, back arching' }, zone: 'back', box: [18, 62, 146, 80], a: quad({}), b: quad({ ln: { p: [36.5, 109], toe: -85 } }), props: quadProps }
  });
  ex('h-back4', {
    slot: 'back', lvl: 4, place: 'h', pos: 3, sides: 2, tags: ['kneel', 'floor', 'wrist', 'shoulder'], name: 'Bird dog', tempo: [3, 3, 2], words: ['Reach out', 'Hold', 'Come in'], dose: [[3, 5], [4, 8], [4, 10]],
    steps: ['Kneel on a folded towel, hands under your shoulders, knees under your hips.', 'Brace. Reach one leg back and the opposite arm forward, both no higher than your body.', 'Hold steady, then come back with control.'],
    cue: 'Long and level. Nothing tips.', feel: 'Along your spine, buttock and the back of the reaching shoulder.', watch: 'Lower the arm first if you start to wobble.', size: 'Keep your reaching hand on a chair seat for support if you need it.',
    fig: { bad: { p: { c: 13, ln: { p: [42, 86], toe: -50 } }, why: 'Leg too high, back sagging' }, zone: 'back', box: [18, 62, 146, 80], a: quad({}), b: quad({ ln: { p: [36.5, 106], toe: -85 }, af: { p: [146, 95] } }), props: quadProps }
  });

  /* ---------- sides of the trunk ---------- */
  ex('w-side1', {
    st: 1, slot: 'side', lvl: 1, place: 'w', pos: 2, sides: 2, tags: ['hold'], name: 'Side press into the wall', tempo: [2, 1, 3], words: ['Press out', 'Hold', 'Ease off'], dose: [[3, 5], [4, 6], [4, 8]],
    steps: ['Stand side-on to a wall, close to it, with your near elbow bent and your forearm pointing forward.', 'Stand tall, feet close together, and brace.', 'Press the forearm sideways into the wall. Your body does not move.'],
    cue: 'Press, and stay perfectly upright.', feel: 'Your waist on both sides.', watch: 'Do not lean or shrug into the wall.',
    fig: { zone: 'side', zside: 1, box: [50, 12, 130, 130], a: { v: 'front', hip: [120, 84], t: 90, aL: { p: [103, 80], b: -1 }, aR: { j: [138, 67], p: [137, 74] }, lL: { p: [114, 132] }, lR: { p: [126, 132] } }, b: { v: 'front', hip: [120, 84], t: 90, aL: { p: [103, 80], b: -1 }, aR: { j: [142, 66], p: [142.5, 75] }, lL: { p: [114, 132] }, lR: { p: [126, 132] } }, props: [{ k: 'wall', x: 145 }], arrows: [[[153, 70], [169, 70]]] }
  });
  ex('w-side2', {
    st: 1, slot: 'side', lvl: 2, place: 'w', pos: 2, sides: 2, tags: ['hold', 'shoulder'], name: 'Wall side plank', tempo: [3, 2, 4], words: ['Lean in', 'Hold', 'Push away'], dose: [[2, 6], [3, 8], [3, 10]],
    steps: ['Stand side-on to a wall with your forearm on it, elbow just below shoulder height.', 'Step both feet away from the wall, side by side, so that you lean in one straight line.', 'Brace and hold, then push yourself upright. Step closer to make it easier.'],
    cue: 'Hips in line. Do not sag to the wall.', feel: 'The side of your waist nearest the wall.', watch: 'Stop if the shoulder pinches, and use the side press instead.',
    fig: { bad: { p: { hip: [129, 89], t: 86 }, why: 'Hips sagging to the wall' }, zone: 'side', zside: 1, box: [60, 12, 130, 130], a: { v: 'front', hip: [112, 86], t: 81, aL: { p: [94, 84], b: -1 }, aR: { j: [145, 63], p: [149, 50] }, lL: { p: [101, 132] }, lR: { p: [112, 132] } }, b: { v: 'front', hip: [119.5, 88], t: 71, aL: { p: [104, 84], b: -1 }, aR: { j: [154, 66], p: [154, 51] }, lL: { p: [101, 132] }, lR: { p: [112, 132] } }, props: [{ k: 'wall', x: 158 }] }
  });
  ex('w-side3', {
    slot: 'side', lvl: 3, place: 'w', pos: 4, sides: 2, tags: ['hold', 'weight'], kit: 'bag', name: 'One-sided bag hold', tempo: [2, 2, 4], words: ['Grow tall', 'Hold', 'Relax'], dose: [[2, 10], [2, 15], [2, 20]],
    steps: ['Hold a bag in one hand by your side. Start with 2 to 3 kg.', 'Brace and grow as tall as you can, shoulders level.', 'Keep the bag just off your leg. Breathe through the whole hold.'],
    cue: 'Shoulders level. Do not tip.', feel: 'The side of your waist away from the bag.', watch: 'Go lighter if you lean to either side.',
    fig: { bad: { p: { t: 78 }, why: 'Tipping over' }, zone: 'side', zside: -1, hold: 'bag', box: [45, 12, 130, 130], a: { v: 'front', hip: [110, 84], t: 86.5, aL: { p: [93, 82], b: -1 }, aR: { p: [131, 82] }, lL: { p: [102, 132] }, lR: { p: [118, 132] } }, b: { v: 'front', hip: [110, 84], t: 90, aL: { p: [93, 82], b: -1 }, aR: { p: [130, 80.5] }, lL: { p: [102, 132] }, lR: { p: [118, 132] } }, arrows: [[[78, 62], [78, 40]]] }
  });
  ex('w-side4', {
    slot: 'side', lvl: 4, place: 'w', pos: 4, sides: 2, loop: 3.2, tags: ['weight', 'balance'], kit: 'bag', name: 'One-sided bag march', tempo: [2, 2, 2], words: ['Grow tall', 'March slowly', 'Stop'], dose: [[1, 20], [1, 25], [1, 30]],
    steps: ['Hold a bag in one hand. Stand near a wall or desk so that your free hand can reach it.', 'Brace, then march slowly on the spot, one knee at a time.', 'Stay tall and level. Nothing sways.'],
    cue: 'Slow steps. Tall and level.', feel: 'The side of your waist and your standing hip.', watch: 'Touch the wall if you wobble.', size: 'Lifting your foot an inch is enough.',
    fig: { march: true, zone: 'belly', hold: 'bag', box: [40, 12, 130, 130], a: stand({ an: { p: [103, 82] }, af: { p: [99, 82] }, ln: { p: [104, 116], toe: -8 }, lf: { p: [103, 132] } }), b: stand({ an: { p: [103, 82] }, af: { p: [99, 82] }, ln: { p: [100, 132] }, lf: { p: [107, 116], toe: -8 } }) }
  });
  ex('h-side1', {
    slot: 'side', lvl: 1, place: 'h', pos: 2, sides: 2, tags: ['sidelie'], name: 'Leg lift, lying on your side', tempo: [2, 3, 1], words: ['Lift', 'Hold', 'Lower'], dose: [[5, 2], [6, 3], [8, 4]],
    steps: ['Lie on your side, head on a pillow, lower knee bent for balance. Put your top hand on the floor in front.', 'Brace. Lift the top leg a little, toes facing forward.', 'Lower slowly. Your trunk does not roll.'],
    cue: 'Small lift. Trunk stays still.', feel: 'The side of your top hip, and your waist.', watch: 'Do not roll backward to get the leg higher.', size: 'A small folded towel under your waist fills the gap and feels better.',
    fig: { bad: { p: { warn: 'leg', t: 180, lR: { p: [134, 82] } }, why: 'Leg too high' }, zone: 'hip', box: [28, 62, 144, 92], line: 106, a: { v: 'front', hip: [104, 122], t: 180, aL: { p: [42, 131] }, aR: { j: [85, 124], p: [87, 138] }, lL: { j: [122, 141], p: [139, 130], toe: -12 }, lR: { p: [152, 121] } }, b: { v: 'front', hip: [104, 122], t: 180, aL: { p: [42, 131] }, aR: { j: [85, 124], p: [87, 138] }, lL: { j: [122, 141], p: [139, 130], toe: -12 }, lR: { p: [148, 99] } }, props: [{ k: 'deep', x: 32, w: 136, back: 112, front: 148 }, { k: 'pillow', x: 46, y: 128, w: 24, hh: 8 }] }
  });
  ex('h-side2', {
    slot: 'side', lvl: 2, place: 'h', pos: 2, sides: 2, tags: ['sidelie', 'prop', 'shoulder', 'floor'], name: 'Low side lift, with help', tempo: [2, 2, 3], words: ['Lift your hip', 'Hold', 'Lower'], dose: [[3, 3], [4, 4], [5, 5]],
    steps: ['Lie on your side, propped on your forearm, elbow under your shoulder, knees bent.', 'Put your top hand on the floor in front of you to share the load.', 'Brace and lift your hip just off the floor. Knees stay down.'],
    cue: 'Push the floor away. Just clear the floor.', feel: 'The side of your waist nearest the floor.', watch: 'Stop if your shoulder hurts, and use the wall version.', size: 'Pushing hard with your top hand is fine. Use those arms.',
    fig: { zone: 'side', zside: -1, box: [56, 74, 116, 68], bad: { p: { hip: [117, 126], t: 150, bw: -2.5, aL: { j: [84, 131.5], p: [92, 132.5] }, aR: { j: [104, 117], p: [103, 132] } }, why: 'Hips still on the floor' }, a: { v: 'front', hip: [117, 126], t: 150, bw: -2.5, aL: { j: [84, 131.5], p: [92, 132.5] }, aR: { j: [106, 117], p: [103, 132] }, ...shinBack }, b: { v: 'front', hip: [117, 116.4], t: 160, aL: { j: [84, 131.5], p: [92, 132.5] }, aR: { j: [107, 115], p: [103, 132] }, ...shinBack }, line: 97, props: deepMat(112), arrows: LIFT }
  });
  ex('h-side3', {
    slot: 'side', lvl: 3, place: 'h', pos: 2, sides: 2, tags: ['hold', 'sidelie', 'prop', 'shoulder', 'floor'], name: 'Side plank from the knees', tempo: [2, 2, 5], words: ['Lift', 'Hold', 'Lower'], dose: [[3, 6], [3, 8], [4, 10]],
    steps: ['Lie on your side, propped on your forearm, elbow under your shoulder, knees bent and feet behind you.', 'Brace and lift your hips until knees, hips and shoulders make one line.', 'Hold and breathe, then lower slowly.'],
    cue: 'Hips forward and up. Breathe.', feel: 'The side of your waist nearest the floor.', watch: 'Lower when your hips start to dip.', size: 'Put your top hand on the floor if the shoulder gets tired first.',
    fig: { bad: { p: { hip: [117, 124], t: 152, bw: -3, aR: { p: [111, 112], b: 1 } }, why: 'Hips dipping' }, zone: 'side', zside: -1, box: [56, 74, 116, 68], a: { v: 'front', hip: [117, 126], t: 150, bw: -2.5, aL: { j: [84, 131.5], p: [92, 132.5] }, aR: { p: [112, 114], b: 1 }, ...shinBack }, b: { v: 'front', hip: [117, 116.4], t: 160, aL: { j: [84, 131.5], p: [92, 132.5] }, aR: { p: [112, 104], b: 1 }, ...shinBack }, line: 97, props: deepMat(112), arrows: LIFT }
  });
  ex('h-side4', {
    slot: 'side', lvl: 4, place: 'h', pos: 2, sides: 2, tags: ['hold', 'sidelie', 'prop', 'shoulder', 'floor'], name: 'Side plank, top leg long', tempo: [2, 2, 6], words: ['Lift', 'Hold', 'Lower'], dose: [[3, 6], [3, 8], [4, 10]],
    steps: ['Set up the side plank from your knees, then straighten your top leg with its foot on the floor.', 'Brace and lift your hips into one line.', 'Hold and breathe, then lower slowly.'],
    cue: 'Push through the long leg and the forearm.', feel: 'Your waist and the outside of your hips.', watch: 'Go back to both knees if your hips dip.',
    fig: { bad: { p: { hip: [117, 124], t: 152, bw: -3, aR: { p: [111, 112], b: 1 } }, why: 'Hips dipping' }, zone: 'side', zside: -1, box: [56, 72, 126, 70], a: { v: 'front', hip: [117, 126], t: 150, bw: -2.5, aL: { j: [84, 131.5], p: [92, 132.5] }, aR: { p: [112, 114], b: 1 }, lL: shinBack.lL, lR: { p: [165, 130] } }, b: { v: 'front', hip: [117, 116.4], t: 160, aL: { j: [84, 131.5], p: [92, 132.5] }, aR: { p: [112, 104], b: 1 }, lL: shinBack.lL, lR: { p: [165, 130] } }, line: 97, props: deepMat(122), arrows: LIFT }
  });

  /* ---------- hips and legs ---------- */
  const sts = { ln: { p: [108, 132] }, lf: { p: [112, 132] } };
  ex('w-hips1', {
    slot: 'hips', lvl: 1, place: 'w', pos: 1, name: 'Sit to stand, hands helping', tempo: [2, 3, 1], words: ['Stand up', 'Tall', 'Sit slowly'], dose: [[5, 1], [6, 1], [8, 1]],
    steps: ['Use a firm chair that cannot roll. Sit near the front, feet under your knees, hands on your thighs.', 'Lean forward from your hips, brace, and stand up, pushing with your legs and hands.', 'Sit down slowly and quietly.'],
    cue: 'Nose over toes, then stand.', feel: 'Thighs and buttocks. Your middle stays firm.', watch: 'Do not drop into the chair.', size: 'Feet a little wider than your hips, toes slightly out.',
    fig: { box: [40, 24, 136, 118], bad: { from: { t: 62, c: 1, h: 2 }, p: { hip: [96, 97], t: 52, c: -11, h: -26, an: { p: [115, 98] } }, why: 'Back rounding' }, zone: 'hip', a: { v: 'side', hip: [90, 104], t: 62, an: { p: [113, 98] }, ...sts }, b: { v: 'side', hip: [107, 83.4], t: 89, an: { p: [113, 83] }, ...sts }, props: chair }
  });
  ex('w-hips2', {
    slot: 'hips', lvl: 2, place: 'w', pos: 1, name: 'Sit to stand, arms crossed', tempo: [2, 3, 1], words: ['Stand up', 'Tall', 'Sit slowly'], dose: [[5, 1], [7, 1], [9, 1]],
    steps: ['Use a firm chair that cannot roll. Sit near the front, arms crossed on your chest.', 'Lean forward from your hips, brace, and stand up.', 'Sit down slowly, taking a full three seconds.'],
    cue: 'Push the floor away. Slow on the way down.', feel: 'Thighs and buttocks.', watch: 'Keep your knees in line with your toes.', size: 'Feet a little wider than your hips.',
    fig: { box: [40, 24, 136, 118], bad: { from: { t: 62, c: 1, h: 2 }, p: { hip: [96, 97], t: 52, c: -11, h: -26 }, why: 'Back rounding' }, zone: 'hip', a: { v: 'side', hip: [90, 104], t: 62, an: { r: [10, -7] }, ...sts }, b: { v: 'side', hip: [107, 83.4], t: 89, an: { r: [10, -7] }, ...sts }, props: chair }
  });
  ex('w-hips3', {
    slot: 'hips', lvl: 3, place: 'w', pos: 4, name: 'Chair hover', tempo: [4, 2, 1], words: ['Lower slowly', 'Hover', 'Stand tall'], dose: [[5, 2], [6, 3], [8, 3]],
    steps: ['Stand in front of a firm chair, arms reaching forward.', 'Push your hips back and lower until you almost touch the seat.', 'Hover there, then stand tall. Sit down any time you need to.'],
    cue: 'Hips back, chest long. Almost sit.', feel: 'Thighs and buttocks.', watch: 'Do not hold your breath in the hover.', size: 'A cushion on the seat means you do not have to go so low.',
    fig: { box: [40, 24, 136, 118], bad: { p: { t: 52, c: -11, h: -22 }, why: 'Back rounding' }, zone: 'hip', a: { v: 'side', hip: [107, 83.4], t: 89, an: { r: [26, -14] }, ...sts }, b: { v: 'side', hip: [92, 98.5], t: 60, h: 6, an: { r: [26, -3] }, ...sts }, props: chair }
  });
  ex('w-hips4', {
    slot: 'hips', lvl: 4, place: 'w', pos: 4, tags: ['weight'], kit: 'bag', name: 'Sit to stand with a weight', tempo: [2, 3, 1], words: ['Stand up', 'Tall', 'Sit slowly'], dose: [[6, 1], [8, 1], [10, 1]],
    steps: ['Hug a heavy book or a full water bottle to your chest. Start with 2 to 3 kg.', 'Brace, lean forward from your hips and stand up.', 'Sit down slowly, taking a full three seconds.'],
    cue: 'Weight close to you. Stand with your legs.', feel: 'Thighs, buttocks and your whole middle.', watch: 'Put the weight down if your back rounds.', size: 'Feet a little wider than your hips.',
    fig: { box: [40, 24, 136, 118], bad: { from: { t: 62, c: 1, h: 2 }, p: { hip: [96, 97], t: 52, c: -11, h: -26 }, why: 'Back rounding' }, zone: 'hip', hold: 'box', a: { v: 'side', hip: [90, 104], t: 62, an: { r: [14, -10] }, ...sts }, b: { v: 'side', hip: [107, 83.4], t: 89, an: { r: [14, -10] }, ...sts }, props: chair }
  });
  ex('h-hips1', {
    slot: 'hips', lvl: 1, place: 'h', pos: 1, tags: ['supine'], name: 'Small bridge', tempo: [2, 3, 1], words: ['Lift', 'Hold', 'Lower'], dose: [[6, 2], [8, 3], [8, 4]],
    steps: ['Lie on your back, knees bent, feet hip-width apart, arms by your sides.', 'Brace, press through your heels and lift your hips a few inches.', 'Lower slowly, one smooth movement.'],
    cue: 'Press through your heels.', feel: 'Your buttocks, more than your back.', watch: 'If your low back or hamstrings cramp, lift less.', size: 'Feet wider and a little closer to you makes the lift easier.',
    fig: { box: [28, 62, 146, 80], bad: { p: { hip: [99, 104], t: 217, h: -37, c: 10 }, why: 'Back arching' }, zone: 'hip', a: sup({}), b: sup({ hip: [102.4, 118], t: 196, h: -16, c: 1, an: { p: [101.5, 131], b: -1 } }), props: [mat, pil] }
  });
  ex('h-hips2', {
    slot: 'hips', lvl: 2, place: 'h', pos: 1, tags: ['supine', 'hold'], name: 'Bridge hold', tempo: [2, 3, 3], words: ['Lift', 'Hold', 'Lower'], dose: [[5, 6], [5, 8], [6, 10]],
    steps: ['Lie on your back, knees bent, feet hip-width apart.', 'Brace and lift until shoulders, hips and knees make a straight slope.', 'Hold and breathe, then lower slowly.'],
    cue: 'Buttocks on. Keep breathing.', feel: 'Your buttocks and the backs of your thighs.', watch: 'Do not push your belly up into an arch.', size: 'Rest your arms wider for a steadier base.',
    fig: { box: [28, 62, 146, 80], bad: { p: { hip: [98.5, 101], t: 221, h: -41, c: 10 }, why: 'Back arching' }, zone: 'hip', a: sup({}), b: sup(bridge), props: [mat, pil] }
  });
  ex('h-hips3', {
    slot: 'hips', lvl: 3, place: 'h', pos: 1, sides: 2, tags: ['supine', 'hold'], name: 'Bridge march', setup: 'Lift into your bridge first, and stay up.', tempo: [2, 2, 1], words: ['Lift one foot', 'Hold', 'Foot down'], dose: [[3, 2], [4, 2], [5, 3]],
    steps: ['Lift into a bridge: shoulders, hips and knees in one slope.', 'Brace and lift one foot a little way off the floor without letting your hips drop.', 'Put it down. Repeat on the same side, then rest before you change.'],
    cue: 'Hips stay level and high.', feel: 'The buttock of the leg that stays down.', watch: 'Lower your hips and rest if they start to tip.', size: 'Just unweighting the heel counts.',
    fig: { box: [28, 62, 146, 80], bad: { p: { hip: [103.5, 120], t: 189, h: -9 }, why: 'Hips dropping' }, zone: 'hip', a: sup(bridge), b: sup(Object.assign({}, bridge, { ln: { p: [127, 111], toe: 15 } })), props: [mat, pil] }
  });
  ex('h-hips4', {
    slot: 'hips', lvl: 4, place: 'h', pos: 1, sides: 2, tags: ['supine', 'hold'], name: 'Staggered bridge', tempo: [2, 3, 2], words: ['Lift', 'Hold', 'Lower'], dose: [[4, 3], [5, 5], [6, 6]],
    steps: ['Lie on your back, knees bent. Slide one foot further away so that the near leg does most of the work.', 'Brace, press through the near heel and lift your hips.', 'Hold level, then lower slowly.'],
    cue: 'Near leg does the work. Hips level.', feel: 'The buttock of the near leg.', watch: 'Do not let your pelvis twist.', size: 'Bring the far foot closer to make it lighter.',
    fig: { box: [28, 62, 146, 80], bad: { p: { hip: [98.5, 101], t: 221, h: -41, c: 10 }, why: 'Back arching' }, zone: 'hip', a: sup({ ln: { p: [129, 132] }, lf: { p: [141, 132] } }), b: sup(Object.assign({}, bridge, { ln: { p: [129, 132] }, lf: { p: [141, 132] } })), props: [mat, pil] }
  });

  /* ---------- upper back and posture (chair, wall or standing, in both places) ---------- */
  ex('post1', {
    slot: 'post', lvl: 1, place: 'both', pos: 4, seated: true, tags: ['hold'], name: 'Shoulder blades back, sitting', tempo: [2, 1, 2], words: ['Grow tall', 'Hold', 'Relax'], dose: [[5, 5], [6, 6], [6, 8]],
    steps: ['Sit away from the chair back, hands resting on your thighs.', 'Grow tall, glide your chin straight back and draw your shoulder blades gently back and down.', 'Hold and breathe, then relax.'],
    cue: 'Tall, chin level, blades back and down.', feel: 'Between and below your shoulder blades.', watch: 'Do not arch your low back or lift your chin.',
    fig: { box: [40, 30, 130, 112], bad: { p: { t: 95, c: 10, h: 12 }, why: 'Back arching' }, zone: 'shoulder', a: sit({ t: 86, c: -4, h: -24, an: { p: [109, 99.5] } }), b: sit({ t: 91, c: 2, h: 2, an: { p: [104, 98.5] } }), props: chair }
  });
  ex('post2', {
    st: 1, slot: 'post', lvl: 2, place: 'both', pos: 4, tags: ['over'], name: 'Wall slide', tempo: [3, 3, 1], words: ['Slide up', 'Pause', 'Slide down'], dose: [[6, 1], [8, 1], [8, 2]],
    steps: ['Stand with your back against a wall, feet a small step forward, arms bent and resting against it.', 'Brace so that your low back stays quiet.', 'Slide your arms up as far as is comfortable, then down.'],
    cue: 'Ribs down. Only as high as is easy.', feel: 'Your upper back and the backs of your shoulders.', watch: 'Stay below any height that pinches your shoulder.', size: 'Your arms do not have to touch the wall.',
    fig: { zone: 'shoulder', armsBehind: true, box: [45, 12, 130, 130], a: { v: 'front', hip: [110, 84], t: 90, aL: { p: [84, 45], b: -1 }, aR: { p: [136, 45] }, lL: { p: [103, 132] }, lR: { p: [117, 132] } }, b: { v: 'front', hip: [110, 84], t: 90, aL: { p: [87, 24], b: -1 }, aR: { p: [133, 24] }, lL: { p: [103, 132] }, lR: { p: [117, 132] } }, props: [{ k: 'backwall', x: 58, w: 104 }] }
  });
  ex('post3', {
    slot: 'post', lvl: 3, place: 'both', pos: 4, sides: 2, tags: ['weight'], kit: 'bag', name: 'Supported bag row', tempo: [2, 3, 0], words: ['Pull up', 'Squeeze', 'Lower'], dose: [[6, 1], [8, 2], [8, 3]],
    steps: ['Lean on a desk with one straight arm, back long, one foot ahead of the other. Hold a light bag in the other hand.', 'Brace and pull your elbow up past your ribs.', 'Lower slowly. Your trunk does not turn.'],
    cue: 'Elbow back. Trunk still.', feel: 'Between your shoulder blades and the back of your arm.', watch: 'Keep the supporting hand on the desk the whole time.', size: 'Take a wider stance to lean comfortably.',
    fig: { bad: { p: { c: -11, h: -26 }, why: 'Back rounding' }, zone: 'shoulder', hold: 'bag', box: [45, 12, 150, 130], a: { v: 'side', hip: [86, 86], t: 38, h: 4, an: { p: [110, 97.5] }, af: { p: [133, 89] }, ln: { p: [80, 132] }, lf: { p: [101, 132] } }, b: { v: 'side', hip: [86, 86], t: 38, h: 4, an: { p: [100, 83] }, af: { p: [133, 89] }, ln: { p: [80, 132] }, lf: { p: [101, 132] } }, props: [{ k: 'desk', x: 126, y: 92.5, w: 64 }] }
  });
  ex('post4', {
    slot: 'post', lvl: 4, place: 'both', pos: 4, tags: ['weight'], kit: 'bag', name: 'Press out and hold', tempo: [2, 2, 1], words: ['Press out', 'Hold', 'Bring in'], dose: [[6, 3], [8, 4], [8, 5]],
    steps: ['Stand tall, feet hip-width apart, holding a full water bottle or a book at your chest.', 'Brace and press it straight out in front of you.', 'Hold without leaning back, then bring it in.'],
    cue: 'Stand tall. Do not lean back.', feel: 'Your whole middle and your upper back.', watch: 'Use something lighter if your shoulders creep up.',
    fig: { bad: { p: { t: 99, c: 9 }, why: 'Leaning back' }, zone: 'belly', hold: 'box', box: [45, 12, 130, 130], a: stand({ an: { r: [13, -10] } }), b: stand({ an: { r: [30.5, -8] } }) }
  });

  /* ---------- loosening: no steps, the app takes the one that was done longest ago ----------
     'end' marks a move toward the end of what the back can do. It is left out with osteoporosis or pain past the knee. */
  ex('w-loose1', {
    st: 1, slot: 'loose', place: 'w', pos: 3, tags: ['shoulder'], name: 'Long back at the desk', tempo: [3, 3, 1], words: ['Hips back', 'Breathe', 'Come in'], dose: [[3, 5], [4, 5], [4, 8]],
    steps: ['Put your hands on a heavy desk or counter that cannot slide, feet under your hips.', 'Push your hips back and let your chest sink between your arms, knees soft.', 'Breathe out slowly, then walk your hips back in.'],
    cue: 'Hips go back. Chest sinks. Breathe.', feel: 'A long, easy pull from your shoulders to your hips.', watch: 'Stay where it is comfortable. No bouncing.', size: 'A higher surface, such as a kitchen counter, makes it gentler.',
    fig: { bad: { p: { hip: [64, 86], t: 14, c: -12, h: -24 }, why: 'Back rounding' }, zone: 'back', box: [30, 24, 150, 118], a: { v: 'side', hip: [77, 84], t: 33, h: 4, an: { p: [122, 92] }, ln: { p: [70, 132] }, lf: { p: [73, 132] } }, b: { v: 'side', hip: [61, 84.8], t: -5, c: 2.5, h: 6, an: { p: [122, 92] }, ln: { p: [70, 132] }, lf: { p: [73, 132] } }, props: [{ k: 'desk', x: 116, y: 95.5, w: 60 }] }
  });
  ex('w-loose2', {
    st: 1, slot: 'loose', place: 'w', pos: 4, tags: ['end', 'balance'], name: 'Standing back bend', tempo: [3, 2, 1], words: ['Lean back', 'Breathe', 'Stand tall'], dose: [[5, 1], [6, 1], [8, 1]],
    steps: ['Stand tall, feet hip-width apart, hands on the back of your hips.', 'Let your hips come a little forward and lean your upper back over your hands.', 'Breathe out, then stand tall again. Small and easy.'],
    cue: 'Small and easy. Hands hold you up.', feel: 'Your low back closing gently, and the front of your hips opening.', watch: 'Stop if pain or tingling goes down a leg. Keep your knees straight.', size: 'Stand with a counter behind you for support.',
    fig: { bad: { p: { hip: [108, 85], t: 122, c: 12, h: 30, an: { r: [-9, -23], b: -1 } }, why: 'Too far, head dropped' }, zone: 'back', box: [38, 12, 130, 130], a: stand({ h: 0, an: { r: [-8, -25], b: -1 } }), b: stand({ hip: [105, 83.8], t: 106, c: 7, h: 10, an: { r: [-8, -24.5], b: -1 } }) }
  });
  ex('w-loose3', {
    st: 1, quick: 1, slot: 'loose', place: 'w', pos: 2, loop: 1.9, tags: ['balance'], name: 'March on the spot', tempo: [1, 1, 1], words: ['Stand tall', 'March', 'Stop'], dose: [[1, 20], [1, 25], [1, 30]],
    steps: ['Stand tall near a wall or desk.', 'March on the spot and let your arms swing.', 'Land softly and keep breathing.'],
    cue: 'Tall and light. Let your arms swing.', feel: 'Warmer legs and hips. Your middle holds you tall.', watch: 'Touch the wall if you wobble.', size: 'Lifting your foot an inch is enough.',
    fig: { march: true, zone: 'belly', box: [40, 12, 130, 130], a: stand({ an: { r: [-8, -28] }, af: { r: [12, -25] }, ln: { p: [106, 113], toe: -12 }, lf: { p: [103, 132] } }), b: stand({ an: { r: [12, -25] }, af: { r: [-8, -28] }, ln: { p: [100, 132] }, lf: { p: [109, 113], toe: -12 } }) }
  });
  ex('h-loose1', {
    slot: 'loose', place: 'h', pos: 1, sides: 2, tags: ['supine', 'end'], name: 'One knee to your chest', tempo: [3, 3, 1], words: ['Bring your knee in', 'Breathe', 'Let it down'], dose: [[2, 8], [2, 10], [3, 10]],
    steps: ['Lie on your back, knees bent, feet flat.', 'Bring one knee toward you and hold it with both hands, behind the thigh or on the shin.', 'Breathe and let your low back settle into the floor. Put the foot down, then do the same on the other side.'],
    cue: 'Let your back get heavy. Breathe.', feel: 'An easy stretch in your buttock and low back.', watch: 'Do not pull hard or lift your head.', size: 'Bring the knee a little out to the side to make room for your belly. A towel behind the thigh helps you reach.',
    fig: { bad: { p: { h: -40, c: -6 }, why: 'Pulling hard, head up' }, zone: 'back', box: [28, 62, 146, 80], a: sup({ an: { p: [101, 123.5], b: -1 } }), b: sup({ c: 0, an: { p: [91, 108], b: -1 }, ln: { p: [111, 101], toe: 20 } }), props: [mat, pil] }
  });
  ex('h-loose2', {
    slot: 'loose', place: 'h', pos: 3, tags: ['kneel', 'floor', 'wrist', 'end'], name: 'Cat and camel', tempo: [3, 3, 0], words: ['Round up', '', 'Let it sink'], dose: [[6, 1], [8, 1], [8, 2]],
    steps: ['Kneel on a folded towel, hands under your shoulders, knees under your hips.', 'Breathe out and round your back up like a cat.', 'Breathe in and let your belly sink gently. Keep moving between the two.'],
    cue: 'Slow and smooth. Both ways.', feel: 'Your whole back loosening as it moves.', watch: 'Stay in the easy middle. Do not push into either end.', size: 'Rest on your fists or forearms if your wrists complain.',
    fig: { zone: 'back', box: [18, 62, 146, 80], a: quad({ c: 8, h: 14 }), b: quad({ c: -13, h: -26, t: 5.6 }), props: quadProps }
  });
  ex('walk', {
    slot: 'walk', place: 'both', pos: 9, loop: 1.15, tags: ['balance'], name: 'Walk', tempo: [1, 1, 1], words: ['', '', ''], dose: [[1, 300], [1, 600], [1, 1800]],
    steps: ['Walk anywhere, at a pace where you can still talk.', 'Stand tall and let your arms swing.', 'The app starts you at 5 minutes and adds 2 when it goes well.'],
    cue: 'Tall and easy. You can still talk.', feel: 'Your whole body, warm and loose.', watch: 'Sit down and rest if your legs go numb, heavy or weak. If that keeps happening, have it examined.', size: 'Two short walks are as welcome as one long one.',
    fig: { gait: true, zone: 'belly', box: [35, 12, 130, 130], a: Fig.gait(0), b: Fig.gait(.5) }
  });

  const SLOTS = {
    warm: { name: 'Warm up' }, front: { name: 'Front of your trunk' }, back: { name: 'Back of your trunk' },
    side: { name: 'Sides of your trunk' }, hips: { name: 'Hips and legs' }, post: { name: 'Upper back and posture' },
    loose: { name: 'Loosening' }, walk: { name: 'Walking' }
  };
  const at = (slot, place, lvl) => slot === 'post' ? E['post' + lvl] : E[`${place}-${slot}${lvl}`];
  root.EX = { E, SLOTS, at };
})(typeof window === 'undefined' ? globalThis : window);
