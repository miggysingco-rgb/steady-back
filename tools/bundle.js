/* The whole app in one file, to try without putting it online. node tools/bundle.js > report/try-steady.html */
const fs = require('fs'), A = __dirname + '/../app/', rd = f => fs.readFileSync(A + f, 'utf8'), b = (f, t) => `data:${t};base64,${fs.readFileSync(A + f).toString('base64')}`;
let h = rd('index.html').replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>\n/g, '').replace('href="icon-192.png"', `href="${b('icon-192.png', 'image/png')}"`);
h = h.replace('<link rel="stylesheet" href="app.css">', () => `<style>${rd('app.css').replace('url(fonts/next-latin.woff2)', `url(${b('fonts/next-latin.woff2', 'font/woff2')})`).replace('url(icon-192.png)', `url(${b('icon-192.png', 'image/png')})`)}</style>`);
h = h.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${rd(f).replace(/<\/script/g, '<\\/script')}</script>`);
process.stdout.write(h);
