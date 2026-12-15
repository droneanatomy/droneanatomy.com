/* Cuts the flight controller out of an ANGLED desk photo, for the
 * floating hero on /flight-controller.
 *
 * A STOPGAP. cutout-fc.mjs fills each row between the board's outer dark
 * pixels, which only works for the top-down shot; at an angle the outline
 * is not row-convex. This instead floods the desk in from the frame edge
 * through every pixel lighter than DARK, so whatever the flood cannot reach
 * is board — including the cream connectors, which sit inside the black
 * housing walls. The weak spot is where the board meets its own contact
 * shadow: that is as dark as the housing, so the cut there is only as good
 * as the threshold. Replace the output with a CAD render as soon as one
 * exists.
 *
 *   node scripts/cutout-fc-angle.mjs <photo> <out.webp> [dark=110] [width=2000]
 *
 * The hero (fc-float.webp) is IMG_0032 run at width 3024. It is a HEIC,
 * which sharp cannot decode; convert it to PNG first (Windows Photos, or
 * the Windows imaging codec) and pass the PNG.
 */

import sharp from 'sharp';

const [SRC, OUT, darkArg, widthArg] = process.argv.slice(2);
if (!SRC || !OUT) {
  console.error('usage: node scripts/cutout-fc-angle.mjs <photo> <out.webp> [dark] [width]');
  process.exit(1);
}
const DARK = Number(darkArg ?? 110);
const WIDTH = Number(widthArg ?? 2000);

const base = sharp(SRC).rotate().resize(WIDTH);
const { data, info } = await base.clone().removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const n = w * h;

const luma = new Float32Array(n);
for (let p = 0; p < n; p++) {
  luma[p] = 0.2126 * data[p * 3] + 0.7152 * data[p * 3 + 1] + 0.0722 * data[p * 3 + 2];
}

/* ---- flood the desk in from the frame edge ----------------------- */
const bg = new Uint8Array(n);
const stack = new Int32Array(n);
let sp = 0;
const seed = (p) => {
  if (!bg[p] && luma[p] >= DARK) {
    bg[p] = 1;
    stack[sp++] = p;
  }
};
for (let x = 0; x < w; x++) {
  seed(x);
  seed((h - 1) * w + x);
}
for (let y = 0; y < h; y++) {
  seed(y * w);
  seed(y * w + w - 1);
}
while (sp) {
  const p = stack[--sp];
  const x = p % w;
  if (x > 0) seed(p - 1);
  if (x < w - 1) seed(p + 1);
  if (p >= w) seed(p - w);
  if (p < n - w) seed(p + w);
}

/* ---- keep only the largest solid piece -------------------------- */
/* Stray dark specks on the desk (a cable end, a mark) are not reached by
   the flood either; labelling the foreground and keeping the biggest
   component drops them. */
const label = new Int32Array(n).fill(-1);
let best = -1;
let bestSize = 0;
let id = 0;
for (let s = 0; s < n; s++) {
  if (bg[s] || label[s] !== -1) continue;
  let size = 0;
  sp = 0;
  stack[sp++] = s;
  label[s] = id;
  while (sp) {
    const p = stack[--sp];
    size++;
    const x = p % w;
    const nb = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p >= w ? p - w : -1, p < n - w ? p + w : -1];
    for (const q of nb) {
      if (q >= 0 && !bg[q] && label[q] === -1) {
        label[q] = id;
        stack[sp++] = q;
      }
    }
  }
  if (size > bestSize) {
    bestSize = size;
    best = id;
  }
  id++;
}

const mask = Buffer.alloc(n);
for (let p = 0; p < n; p++) mask[p] = label[p] === best ? 255 : 0;

/* ---- soften the edge, pulling it in a touch ---------------------- */
/* Blur then re-threshold above the midpoint erodes the edge by about a
   pixel, which is what removes the light desk fringe; the second blur is
   the feather. extractChannel because blur promotes one channel to three. */
const eroded = await sharp(mask, { raw: { width: w, height: h, channels: 1 } })
  .blur(1.2)
  .threshold(170)
  .blur(0.7)
  .extractChannel(0)
  .raw()
  .toBuffer();

const rgba = Buffer.alloc(n * 4);
for (let p = 0; p < n; p++) {
  rgba[p * 4] = data[p * 3];
  rgba[p * 4 + 1] = data[p * 3 + 1];
  rgba[p * 4 + 2] = data[p * 3 + 2];
  rgba[p * 4 + 3] = eroded[p];
}

await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
  .trim()
  .webp({ quality: 84, alphaQuality: 90 })
  .toFile(OUT);

const meta = await sharp(OUT).metadata();
console.log(`${OUT}  ${meta.width}x${meta.height}  (kept ${bestSize} px of ${n})`);
