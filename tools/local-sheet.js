/* draws the exercises to a PNG on this machine: node local-sheet.js out.png id,id cols cellWidth [frames] */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const {JSDOM}=require(process.env.JSDOM||'jsdom');const dom=new JSDOM('<div id=h></div>');
require('../app/figure.js');require('../app/exercises.js');const {Fig,EX}=globalThis;
const css=fs.readFileSync(path.join(__dirname,'fig-flat.css'),'utf8');
const [,,out,ids,cols=6,w=240,fr]=process.argv;const pre=ids.split(',');const cells=[];
for(const e of Object.values(EX.E)){if(!pre.some(p=>e.id.includes(p)))continue;const ms=fr?fr.split(',').map(x=>/^[a-z]/.test(x)?x:+x):[0,1,'bad'];for(const m of ms){if(/^bad/.test(m)&&!e.fig.bad)continue;const h=dom.window.document.createElement('div');new Fig.Figure(h,e,/^bad/.test(m)?{bad:1,k:+(m.slice(3)||1)}:{k:m});const sv=h.firstChild;const vb=sv.getAttribute('viewBox').split(' ').map(Number);cells.push({t:e.id+' '+(/^bad/.test(m)?'WRONG '+e.fig.bad.why:m),vb,inner:sv.innerHTML})}}
const H=w*0.9+16,R=Math.ceil(cells.length/cols);let s='';
cells.forEach((c,i)=>{const x=(i%cols)*w,y=Math.floor(i/cols)*H,sc=Math.min((w-6)/c.vb[2],(H-18)/c.vb[3]);s+=`<g transform="translate(${x+3} ${y+15})"><rect width="${w-6}" height="${H-18}" fill="#fff"/><text x="2" y="-3" font-size="11" font-family="sans-serif">${c.t}</text><svg x="0" y="0" width="${w-6}" height="${H-18}" viewBox="${c.vb.join(' ')}">${c.inner}</svg></g>`});
fs.writeFileSync('/tmp/sheet.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${w*cols}" height="${H*R}"><style>${css}</style><rect width="100%" height="100%" fill="#dfe7eb"/>${s}</svg>`);
execFileSync('python3',['-c',`import cairosvg;cairosvg.svg2png(url='/tmp/sheet.svg',write_to='${out}')`]);console.log(cells.length);
