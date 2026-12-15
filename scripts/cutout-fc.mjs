/* Cuts the flight controller out of its desk photo, for the feature
 * diagram on /flight-controller.
 *
 * The board is black and the desk is near-white, and the board's outline is
 * row-convex (a T: the connector head, then the body), so no segmentation
 * model is needed: for every row, everything between the leftmost and the
 * rightmost dark pixel is board. That also keeps the cream connectors, which
 * a plain threshold would punch out as holes.
 *
 * Feathered by a pixel so the edge does not stair-step on the cream ground.
 *
 * Run after replacing the source photo:
 *   node scripts/cutout-fc.mjs C:/path/to/IMG_0024.jpeg
 */

import sharp from 'sharp';
import path from 'node:path';

const SRC = process.argv[2];
if (!SRC) {
  console.error('usage: node scripts/cutout-fc.mjs <top-down photo>');
  process.exit(1);
}
const OUT = path.join(process.cwd(), 'public', 'images', 'fc', 'fc-top-cut.webp');

/* The crop that frames the board in the 8064x6048 portrait original —
   measured off an 800px preview and scaled by 6048/800. */
const F = 6048 / 800;
const CROP = { left: 225, top: 205, width: 390, height: 620 };
const WIDTH = 1200;
/* Luma under this is board. The desk is ~210, the board ~25, the soft
   shadow at its edge ~150 — so the shadow stays outside the cut. */
const DARK = 90;
/* Ignore stray dark specks on the desk: a row needs this many dark pixels
   before it counts as crossing the board. */
const MIN_RUN = 12;

const base = sharp(SRC)
  .rotate()
  .extract({
    left: Math.round(CROP.left * F),
    top: Math.round(CROP.top * F),
    width: Math.round(CROP.width * F),
    height: Math.round(CROP.height * F),
  })
  .resize(WIDTH);

const { data, info } = await base.clone().removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const mask = Buffer.alloc(w * h);

for (let y = 0; y < h; y++) {
  let lo = -1;
  let hi = -1;
  let count = 0;
  for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 3;
    const luma = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    if (luma < DARK) {
      count++;
      if (lo < 0) lo = x;
      hi = x;
    }
  }
  if (count < MIN_RUN) continue;
  mask.fill(255, y * w + lo, y * w + hi + 1);
}

const alpha = await sharp(mask, { raw: { width: w, height: h, channels: 1 } })
  .blur(0.8)
  /* Blur promotes a one-channel buffer to sRGB; take one back out. */
  .extractChannel(0)
  .raw()
  .toBuffer();

/* Rebuilt from the raw RGB rather than chained onto `base`: sharp applies
   removeAlpha at the END of a pipeline whatever order it is called in, so
   chaining it before joinChannel silently strips the channel just joined. */
const rgba = Buffer.alloc(w * h * 4);
for (let p = 0; p < w * h; p++) {
  rgba[p * 4] = data[p * 3];
  rgba[p * 4 + 1] = data[p * 3 + 1];
  rgba[p * 4 + 2] = data[p * 3 + 2];
  rgba[p * 4 + 3] = alpha[p];
}

await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
  .trim()
  .webp({ quality: 82, alphaQuality: 90 })
  .toFile(OUT);

const meta = await sharp(OUT).metadata();
console.log(`${OUT}  ${meta.width}x${meta.height}`);
