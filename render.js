import { bannerSvg } from './banner.js';
import { encodePng } from './png.js';

/** Renders the banner (or its left/right part) to PNG bytes. fonts: function returning fresh Uint8Array font buffers. */
export async function renderBanner(Resvg, q, fonts) {
  const { svg, width, height, split } = bannerSvg(q);
  const img = new Resvg(svg, { font: { fontBuffers: fonts(), defaultFontFamily: 'Montserrat', loadSystemFonts: false } }).render();
  const px = img.pixels, w = img.width, h = img.height;
  if (typeof img.free === 'function') img.free();
  // The whole banner is always drawn, then cut — drawing a cropped view crashes the renderer.
  if (q.part === 'left') return encodePng(px, w, h, 0, split);
  if (q.part === 'right') return encodePng(px, w, h, split, w - split);
  return encodePng(px, w, h);
}
