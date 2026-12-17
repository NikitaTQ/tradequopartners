// ESRGAN-thick 2x (UpscalerJS's weights, MIT) on a raw RGB file, CPU (wasm): node sr.js in.raw W H out.raw 2
// Made the ribbons' 2x source tools/hero3/ribbons-sr2x.webp from the design's box 30,190 - 1300,940 (the design is soft,
// an upscaled render; this gives its glass crisp edges). Needs, in this folder or any other with this file:
//   npm i upscaler @upscalerjs/esrgan-thick @tensorflow/tfjs @tensorflow/tfjs-backend-wasm
// (about 11 minutes for 1270 x 750 on one CPU). tools/hero3/ribbons.py then makes the page's pictures from it.
const tf = require('@tensorflow/tfjs');
require('@tensorflow/tfjs-backend-wasm');
const fs = require('fs'), path = require('path');
(async () => {
  const [, , inp, W, H, out, scaleArg] = process.argv; const w = +W, h = +H, S = +(scaleArg || 2);
  await tf.setBackend('wasm'); await tf.ready();
  const BETA = 0.2;
  class MultiplyBeta extends tf.layers.Layer { constructor() { super({}); } call(x) { return tf.mul(Array.isArray(x) ? x[0] : x, BETA); } static get className() { return 'MultiplyBeta'; } }
  class PixelShuffle extends tf.layers.Layer { constructor() { super({}); } computeOutputShape(s) { return [s[0], s[1], s[2], 3]; } call(x) { return tf.depthToSpace(Array.isArray(x) ? x[0] : x, S, 'NHWC'); } static get className() { return 'PixelShuffle' + S + 'x'; } }
  tf.serialization.registerClass(MultiplyBeta); tf.serialization.registerClass(PixelShuffle);
  const dir = path.dirname(require.resolve('@upscalerjs/esrgan-thick/package.json', { paths: [process.cwd(), __dirname] })) + '/models/x' + S;
  const mj = JSON.parse(fs.readFileSync(path.join(dir, 'model.json')));
  const bufs = mj.weightsManifest.flatMap(g => g.paths.map(p => fs.readFileSync(path.join(dir, p))));
  const all = Buffer.concat(bufs); const ab = all.buffer.slice(all.byteOffset, all.byteOffset + all.byteLength);
  const model = await tf.loadLayersModel(tf.io.fromMemory({ modelTopology: mj.modelTopology, weightSpecs: mj.weightsManifest.flatMap(g => g.weights), weightData: ab }));
  const src = fs.readFileSync(inp); const img = tf.tensor3d(new Uint8Array(src), [h, w, 3], 'int32').toFloat().div(255);
  const T = 96, P = 12; const outArr = new Float32Array(h * S * w * S * 3);
  const t0 = Date.now(); let n = 0, total = Math.ceil(h / T) * Math.ceil(w / T);
  for (let y = 0; y < h; y += T) for (let x = 0; x < w; x += T) {
    const y0 = Math.max(0, y - P), x0 = Math.max(0, x - P), y1 = Math.min(h, y + T + P), x1 = Math.min(w, x + T + P);
    const tile = img.slice([y0, x0, 0], [y1 - y0, x1 - x0, 3]).expandDims(0);
    const res = model.predict(tile); const d = await res.data(); const rh = (y1 - y0) * S, rw = (x1 - x0) * S;
    const oy0 = (y - y0) * S, ox0 = (x - x0) * S, oh = Math.min(T, h - y) * S, ow = Math.min(T, w - x) * S;
    for (let yy = 0; yy < oh; yy++) for (let xx = 0; xx < ow; xx++) for (let c = 0; c < 3; c++)
      outArr[((y * S + yy) * w * S + (x * S + xx)) * 3 + c] = d[((oy0 + yy) * rw + (ox0 + xx)) * 3 + c];
    tile.dispose(); res.dispose(); n++;
    if (n % 10 === 0) console.log(n + '/' + total, Math.round((Date.now() - t0) / 1000) + 's');
  }
  const o = Buffer.alloc(outArr.length); for (let i = 0; i < outArr.length; i++) o[i] = Math.max(0, Math.min(255, Math.round(outArr[i] * 255)));
  fs.writeFileSync(out, o); console.log('done', Math.round((Date.now() - t0) / 1000) + 's');
})();
