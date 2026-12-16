// Cloudflare Worker: draws the Test Plan banner for the QA sheet.
//   GET /banner.png?theme=navy|purple&part=left|right&t=<title>&s=<build line>&p=&f=&n=&b=<counts>&c=<% covered>&r=<runs>&cw=<column widths>&h=<height>
// The sheet shows it with IMAGE(); the numbers are in the link, so a new result = a new link = a redrawn picture.
// Pictures are cached for a year by link (the same link always draws the same picture).
import { initWasm, Resvg } from '@resvg/resvg-wasm';
import wasm from '@resvg/resvg-wasm/index_bg.wasm';
import fMedium from '../fonts/Montserrat-Medium.ttf';
import fBold from '../fonts/Montserrat-Bold.ttf';
import fExtra from '../fonts/Montserrat-ExtraBold.ttf';
import fBlack from '../fonts/Montserrat-BlackItalic.ttf';
import { parseQuery } from './banner.js';
import { renderBanner } from './render.js';

let ready = null, logo = null;
const fonts = () => [fMedium, fBold, fExtra, fBlack].map(b => new Uint8Array(b));

async function getLogo(env) {
  if (logo !== null) return logo;
  try {
    const r = await fetch(env.LOGO_URL, { cf: { cacheTtl: 86400 } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const bytes = new Uint8Array(await r.arrayBuffer());
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    logo = `data:${r.headers.get('content-type') || 'image/png'};base64,${btoa(bin)}`;
  } catch (e) {
    logo = '';                                   // falls back to a drawn "HITWICKET" word mark
  }
  return logo;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/') return new Response('Hitwicket banner service is running. Use /banner.png', { headers: { 'content-type': 'text/plain' } });
    if (url.pathname !== '/banner.png') return new Response('Not found', { status: 404 });
    if (env.BANNER_KEY && url.searchParams.get('k') !== env.BANNER_KEY) return new Response('unauthorized', { status: 401 });

    const cache = caches.default;
    const hit = await cache.match(request);
    if (hit) return hit;
    try {
      ready = ready || initWasm(wasm);
      await ready;
      const q = parseQuery(url.searchParams);
      q.logo = await getLogo(env);
      const png = await renderBanner(Resvg, q, fonts);
      const res = new Response(png, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=31536000, immutable' } });
      ctx.waitUntil(cache.put(request, res.clone()));
      return res;
    } catch (e) {
      return new Response('banner error: ' + e.message, { status: 500 });
    }
  },
};
