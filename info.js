/* The reasoning and the sources, for whoever checks the plan. */
window.INFO = {
  stages: [
    { name: 'Wake up', short: 'Learn to brace', why: 'Low load and full support. You learn to firm your whole trunk while you breathe and your arms and legs help. Bracing stiffens the lumbar spine better than drawing the belly in, in a small laboratory study.', src: [9, 1, 3] },
    { name: 'Hold steady', short: 'Short holds', why: 'Short holds, repeated, to build endurance. Standing and wall positions carry part of your weight. Single-leg work with a still spine gave the trunk extensors a mild challenge at low spinal load in healthy men.', src: [10, 3, 11] },
    { name: 'Build strength', short: 'Longer, one-sided', why: 'Longer levers and one-sided work. Side-lying and hands-and-knees exercises work the side trunk muscles and the buttocks. Training the whole body lowered disability more than back machines alone in a trial of adults aged 60 to 85 with obesity and back pain.', src: [11, 7, 3] },
    { name: 'Carry it into the day', short: 'Everyday loads', why: 'Lifting, carrying and standing up with a light weight, because practising everyday tasks was part of the one good trial in adults with scoliosis. Stay here for good: what you keep doing is what keeps working.', src: [5, 2, 7] }
  ],
  rules: [
    ['More', 'Three good sessions in a row add a little time or a repeat. After at least 14 days, and nine good sessions in a step, the next step opens by itself.'],
    ['Same', 'Pain one face higher than usual, an exercise that hurt, or a session stopped early: nothing changes, and only the exercise that hurt gets easier. A loosening move that hurt is left out for 30 days.'],
    ['Less', 'Pain two or more faces higher than usual: the next sessions drop back. Twice in a row: the app stops and asks you to be examined.'],
    ['One minute', 'Three one-minute sessions count as one toward the next step.'],
    ['Called away', 'Every finished exercise is saved at once. Go on any time that day. After that, what was done still counts, and the rest is let go without changing anything.'],
    ['Walking', 'It starts at 5 minutes. Three good walks add 2, up to 30. A bad day after a walk takes 2 off.'],
    ['After a break', 'Eight days or more: a little lighter. Two weeks: the lightest setting. Four weeks: one step back, with the warning signs asked again.']
  ],
  rulesWhy: 'These limits are this app\u2019s own cautious choice. They borrow the idea of a pain-monitoring rule from a small tendon trial. In chronic pain, trials could not show that exercise with some pain is better or worse than exercise without it, and their certainty was low.',
  thin: [
    'Scoliosis in adults: a 2018 review found one controlled trial. It had 130 adults with main curves under 35 degrees, 20 weeks of supervised training that included self-correction and cognitive behavioural therapy. This app is not that programme.',
    'Exercise is not expected to straighten an adult curve. The aims here are less pain, more strength and easier days. Exercises that treat one side only, to change a curve, are left out: the studies behind them are in teenagers and not randomised.',
    'Reviews disagree on whether one type of exercise is best. One large comparison of 217 trials favoured Pilates, McKenzie therapy and functional restoration, and still advised people to do the exercise they enjoy. The best one is the one you keep doing.',
    'No trial has tested this exact plan, its session lengths or its rules for moving up.'
  ],
  /* the gentle moves, the walk and the one-minute session */
  more: [
    { name: 'Loosening', why: 'One gentle move in every 10 minute session and in every other 5 minute one. In a trial of 100 people with chronic back pain, stretching at home eased pain as much as trunk control exercises did. Each did 40 minutes a session, far more than here.', src: [17] },
    { name: 'Walking', why: 'Walking eased chronic back pain about as much as other exercise in two reviews of small trials. In 701 adults who had just recovered from back pain, a walking programme with a physiotherapist gave a median of 208 days before it came back, against 112 without.', src: [19, 20, 21] },
    { name: 'One minute', why: 'One or two standing moves, for days with no time. The aim is to keep the habit. It is not a replacement for the longer sessions.', src: [22] }
  ],
  moreThin: [
    'Loosening: adding trunk stretches to trunk control exercises made no extra difference in a trial of 34 people. Here they are for comfort and variety.',
    'Walking: adding it to exercise gave no further gain in the short term in one review. The walking programme that delayed new episodes was tested in people who had recovered, not in chronic pain, and it brought more foot, knee and leg complaints, 100 against 54.',
    'One minute: short exercise breaks at work did not lower pain in a small trial of 29 office workers, who did about one or two of the five breaks a day.',
    'Scoliosis: a 2020 review of degenerative scoliosis found no study of physical therapy it could use. No study here tested loosening moves or walking in adults with scoliosis, so every move is done to both sides or straight ahead, and stays in the easy middle.'
  ],
  sources: [
    ['Hayden and others, 2021, Cochrane review. 249 trials: exercise probably lowers long-lasting back pain by about 15 points out of 100 compared with no treatment or usual care. The gain in function was smaller.', '10.1002/14651858.CD009790.pub2'],
    ['Verville and others, 2023, the review behind the World Health Organization guideline on chronic low back pain. Exercise programmes probably reduce pain and limits in daily life, by a small to moderate amount.', '10.1007/s10926-023-10124-4'],
    ['George and others, 2021, physical therapy guideline for low back pain. Recommends exercise for chronic low back pain, trunk strengthening and endurance included.', '10.2519/jospt.2021.0304'],
    ['Saragiotto and others, 2016, Cochrane review of motor control exercise. Not clinically better than other exercise.', '10.1002/14651858.CD012004'],
    ['Monticone and others, 2016, randomised trial, 130 adults with idiopathic scoliosis. Less disability for at least a year. The change in curve was not clinically meaningful.', '10.1007/s00586-016-4528-y'],
    ['Alanazi and others, 2018, systematic review of stabilisation exercise in adults with scoliosis. One trial qualified.', '10.23736/S1973-9087.17.05062-6'],
    ['Vincent and others, 2014, randomised trial, 49 adults aged 60 to 85 with obesity and chronic back pain.', '10.1249/MSS.0000000000000294'],
    ['\u00d6zyemi\u015fci Ta\u015fk\u0131ran, 2020, review of rehabilitation in adult spinal deformity. Goals are pain, disability and quality of life, not a smaller curve.', '10.5606/tftrd.2020.6225'],
    ['Grenier and McGill, 2007, laboratory study of bracing and hollowing in 8 men.', '10.1016/j.apmr.2006.10.014'],
    ['Callaghan and others, 1998, spinal load in back exercises, 13 men. Lifting the trunk from face down loaded the spine most, so it is not used here.', '10.1093/ptj/78.1.8'],
    ['Ekstrom and others, 2007, muscle activity in nine rehabilitation exercises, 30 healthy adults.', '10.2519/jospt.2007.2471'],
    ['Jakobsen and others, 2015, randomised trial of five 10 minute sessions a week in 200 health workers. About 2 sessions a week were done at work and 1 at home, and work did better.', '10.1177/1403494815590936'],
    ['Finucane and others, 2020, international framework for warning signs of serious spinal disease. Most single signs are weak evidence on their own, so this app errs on the side of asking you to be seen.', '10.2519/jospt.2020.9971'],
    ['Tran and others, 2025, systematic review of painful against pain-free exercise in chronic pain, 16 trials.', '10.2519/jospt.2025.13253'],
    ['Silbernagel and others, 2007, randomised trial of a pain-monitoring rule in 38 people with Achilles tendon pain.', '10.1177/0363546506298279'],
    ['Hayden and others, 2021, network meta-analysis. 217 trials, 20,969 people with chronic low back pain. Compared types of exercise with each other.', '10.1016/j.jphys.2021.09.004'],
    ['Turci and others, 2023, randomised trial, 100 people with chronic low back pain. Self-stretching and motor control exercise had very similar effects for 26 weeks.', '10.1016/j.jphys.2023.02.016'],
    ['Coutinho and others, 2026, randomised trial, 34 people. Trunk stretching added to stabilisation exercise made no extra difference.', '10.1590/1414-431X2025e14863'],
    ['Vanti and others, 2019, systematic review, 5 trials. Walking and exercise had similar effects in chronic low back pain. Adding walking to exercise gave no more in the short term.', '10.1080/09638288.2017.1410730'],
    ['Sitthipornvorakul and others, 2018, meta-analysis, 9 trials of walking in chronic low back pain. As good as other treatments without drugs, on low to moderate quality evidence.', '10.1016/j.msksp.2017.12.003'],
    ['Pocovi and others, 2024, the WalkBack randomised trial, 701 adults who had recently recovered from low back pain.', '10.1016/S0140-6736(24)00755-4'],
    ['Tsuboi and others, 2021, randomised trial of short exercise breaks at work, 29 office workers with long-lasting back pain. No difference in pain.', '10.1136/bmjopen-2020-040101'],
    ['Schoutens and others, 2020, systematic review of treatment without surgery in adult degenerative scoliosis. 6 studies, none of physical therapy.', '10.1093/pm/pnz253']
  ],
  emergency: [
    'New numbness or tingling around your genitals, buttocks or back passage',
    'New trouble passing urine or stool, leaking, or not feeling when you need to go',
    'New or growing weakness in a leg or foot, or numbness in both legs',
    'Chest pain, trouble breathing, or sudden tearing pain in your back or belly',
    'Back pain that began with a serious fall or accident'
  ],
  doctor: [
    'Fever, chills or feeling ill along with back pain',
    'Weight loss you can\u2019t explain, or you have had cancer',
    'Pain that never eases in any position, or wakes you every night',
    'Sudden new pain with brittle bones, or long use of steroid tablets',
    'Heart disease, blackouts, or blood pressure of 160 over 90 or more',
    'Pregnant now, or gave birth in the last 3 months',
    'Back surgery ever, or an operation, fracture or hernia that is not yet cleared for exercise'
  ],
  has: [
    ['knees', 'Kneeling hurts'], ['arms', 'Shoulder or wrist pain'], ['flat', 'Lying flat is uncomfortable'], ['dizzy', 'Unsteady or dizzy'],
    ['bp', 'High blood pressure, treated'], ['bones', 'Osteoporosis'], ['curve', 'Scoliosis']
  ]
};
