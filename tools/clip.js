/* a short moving picture of some exercises, made without a browser: node tools/clip.js out.gif */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { JSDOM } = require(process.env.JSDOM || 'jsdom'), dom = new JSDOM('<div></div>');
require('../app/figure.js'); require('../app/exercises.js'); const { Fig, EX } = globalThis, css = fs.readFileSync(path.join(__dirname, 'fig-flat.css'), 'utf8'), out = process.argv[2];
const cells = [['h-side3', 'Muscle first, then the lift'], ['h-side4', 'Side plank, top leg long'], ['w-front2', 'The mistake moves, then corrects', 1], ['w-hips1', 'Another mistake: back rounding', 1],
  ['w-loose1', 'New: long back at the desk'], ['h-loose2', 'New: cat and camel'], ['h-loose1', 'New: one knee to your chest'], ['walk', 'New: a walk timer']];
const W = 330, H = 262, N = 80, S = 10, f = cells.map(([id, t, bad]) => { const h = dom.window.document.createElement('div'); return { f: new Fig.Figure(h, EX.E[id], bad ? { bad: 1, k: 0 } : { k: 0 }), h, e: EX.E[id], t, bad }; }), frames = [];
for (let n = 0; n < N; n++) { const t = n / N * S; let s = ''; f.forEach((x, i) => {                 // ten seconds, and every panel ends where it began
  if (x.bad) x.f.set(Fig.slip(t), 1); else if (x.e.loop) x.f.set(Math.round(S / x.e.loop) * n / N, 1); else { const [go, back, rest] = x.e.tempo, h = 2.4, all = go + h + back + Math.max(.8, rest * .6), r = Math.max(1, Math.round(S / all)); x.f.set(...Fig.pose(x.e, n / N * r * all % all, h)); }
  const v = x.h.firstChild; s += `<g transform="translate(${i % 4 * W} ${Math.floor(i / 4) * H})"><rect x="5" y="5" width="${W - 10}" height="${H - 10}" rx="16" fill="#F7FAFB"/><text x="18" y="29" font-size="14.5" font-weight="bold" fill="#10222E" font-family="DejaVu Sans,sans-serif">${x.t}</text><svg x="12" y="38" width="${W - 24}" height="${H - 50}" viewBox="${v.getAttribute('viewBox')}">${v.innerHTML}</svg></g>`; });
  frames.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * 4}" height="${H * 2}"><style>${css}</style><rect width="100%" height="100%" fill="#CFD9DE"/>${s}</svg>`); }
fs.writeFileSync('/tmp/frames.json', JSON.stringify(frames));
execFileSync('python3', ['-c', `
import json,io,cairosvg
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
F=json.load(open('/tmp/frames.json'))
def d(s): return cairosvg.svg2png(bytestring=s.encode())
if __name__=='__main__':
    with ProcessPoolExecutor() as p: P=list(p.map(d,F))
    I=[Image.open(io.BytesIO(b)).convert('RGB') for b in P]
    pal=I[40].quantize(96); Q=[i.quantize(palette=pal,dither=0) for i in I]
    Q[0].save('${out}',save_all=True,append_images=Q[1:],duration=${Math.round(S / N * 1000)},loop=0,optimize=True)
    w=I[0].size; sh=Image.new('RGB',(w[0],w[1]*3)); [sh.paste(I[k],(0,w[1]*n)) for n,k in enumerate([4,20,24])]; sh.save('/tmp/clipsheet.png')
`], { stdio: 'inherit' });
