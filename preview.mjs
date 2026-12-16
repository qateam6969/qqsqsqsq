import fs from 'fs';
import { initWasm, Resvg } from '@resvg/resvg-wasm';
import { renderBanner } from './src/render.js';
await initWasm(fs.readFileSync('node_modules/@resvg/resvg-wasm/index_bg.wasm'));
const fonts = () => ['Medium', 'Bold', 'ExtraBold', 'BlackItalic'].map(w => new Uint8Array(fs.readFileSync(`fonts/Montserrat-${w}.ttf`)));
const q = (o) => Object.assign({ t: 'Match HUD Tooltips - Feature', s: 'Build 4.12.0     Android, iOS', p: 4, f: 2, n: 1, b: 1, c: 72, r: 7 }, o);
for (const theme of ['navy', 'purple']) for (const part of ['full', 'left', 'right'])
  fs.writeFileSync(`/tmp/banner_${theme}_${part}.png`, await renderBanner(Resvg, q({ theme, part }), fonts));
console.log('ok');
