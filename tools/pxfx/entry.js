// 픽셀 이펙트 굽기: pixelfx(MIT) 이펙트를 프레임별로 그려 그림판(아틀라스)으로 만든다.
// 워커에서 돌면 끝난 뒤 한 번에 보내고, 워커를 못 쓰면 index.html이 PXBAKE()를 조금씩 돌린다.
import { createFrame, clearFrame, createFx, painterFor, Rng, fit } from "pixelfx/core/index.js";
import * as fireball from "pixelfx/fx/fire/fireball.js";
import * as smallEx from "pixelfx/fx/explosions/small-explosion.js";
import * as bigEx from "pixelfx/fx/explosions/big-explosion.js";
import * as lance from "pixelfx/fx/ice/ice-lance.js";
import * as spikes from "pixelfx/fx/ice/ice-spikes.js";
import { zigzag, stroke, VOLT } from "pixelfx/fx/lightning/_lib.js";

const PW = 2048, MAXH = 2048, WARM = [1.06, 1, .9], COLD = [1, 1, 1], ICE = ["#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#ffffff"];
const LIN = new Float32Array(256).map((_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 });
const ENC = new Uint8Array(4097).map((_, i) => { const v = i / 4096; return Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)) });
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
/** 밝기를 담을 여유: 굽는 색을 1/GAIN 로 저장하고 셰이더에서 되돌린다 */
export const GAIN = 2.4;

function* bake() {
  const clips = {}, pages = []; let pg = null;
  const page = () => { pg = { w: PW, h: MAXH, data: new Uint8Array(PW * MAXH * 4), x: 1, y: 1, row: 0 }; pages.push(pg) }; page();
  // 색 + 빛을 한 장(미리 곱한 알파)으로 합쳐 빈 테두리를 잘라 담는다
  const put = (f, ox, oy, o) => {
    const { w, h, color: C, light: L } = f, fl = o.floor || 0, tn = o.tint || COLD, hot = o.hot ?? 1, lt = o.lt ?? .6;
    let x0 = w, y0 = h, x1 = -1, y1 = -1; const buf = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      const dy = y - oy; if (fl && dy > 1) break;
      for (let x = 0; x < w; x++) {
        const i = y * w + x; let c = C[i], a = c >>> 24; const l = L[i];
        if (fl && a > 247 && dy > -fl && Math.abs(x - ox) > fl * 4.5) { c = 0; a = 0 }
        if (!a && !l) continue;
        const al = a > 247 ? 1 : Math.floor(a / 255 * 3.6 + .5) / 3.6; let r = 0, g = 0, b = 0;
        if (al) { r = LIN[c & 255]; g = LIN[c >>> 8 & 255]; b = LIN[c >>> 16 & 255]; const m = Math.max(r, g, b), k = (1 + hot * ss(.55, 1, m)) * al, d = 1 - ss(.05, .3, m); r = (r * tn[0] + .035 * d) * k; g = (g * tn[1] + .03 * d) * k; b = (b * tn[2] + .028 * d) * k }
        r += LIN[l & 255] * lt; g += LIN[l >>> 8 & 255] * lt; b += LIN[l >>> 16 & 255] * lt;
        const j = i * 4, e = v => ENC[Math.min(4096, v / GAIN * 4096 | 0)]; buf[j] = e(r); buf[j + 1] = e(g); buf[j + 2] = e(b); buf[j + 3] = al * 255;
        if (al || buf[j] + buf[j + 1] + buf[j + 2] > 30) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } else buf[j] = buf[j + 1] = buf[j + 2] = 0;
      }
    }
    if (x1 < 0) return null; const W = x1 - x0 + 1, H = y1 - y0 + 1;
    if (pg.x + W + 1 > PW) { pg.x = 1; pg.y += pg.row + 1; pg.row = 0 }
    if (pg.y + H + 1 > MAXH) page();
    for (let y = 0; y < H; y++) pg.data.set(buf.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x0 + W) * 4), ((pg.y + y) * PW + pg.x) * 4);
    const q = [pages.length - 1, pg.x, pg.y, W, H, x0 - ox, y0 - oy]; pg.x += W + 1; pg.row = Math.max(pg.row, H); return q;
  };
  // 이펙트 하나: from~from+dur(이펙트 시간)를 fps로 나눠 담는다
  function* clip(id, mod, o) {
    const [w, h] = o.size || mod.meta.size, [ox, oy] = o.origin || mod.meta.origin, f = createFrame(w, h), fx = createFx(mod, { x: ox, y: oy, light: o.light ?? 1, ...o.opt }), fr = [], n = Math.round(o.dur * o.fps);
    for (let i = 0; i < n; i++) { fx.update(i ? 1 / o.fps : 1 / 60); clearFrame(f); fx.draw(f); fr.push(put(f, ox, oy, o)); yield }
    clips[id] = { fps: o.fps * (o.speed || 1), loop: !!o.loop, fr };
  }
  const draw = (id, w, h, ox, oy, n, fps, o, fn) => { const f = createFrame(w, h), fr = []; for (let i = 0; i < n; i++) { clearFrame(f); const p = painterFor(f); p.place(ox, oy); fn(p, i); fr.push(put(f, ox, oy, o)) } clips[id] = { fps, fr } };
  yield* clip("ball", fireball, { fps: 20, dur: 1.2, loop: 1, tint: WARM, hot: 1.1, opt: { radius: 6 } });
  yield* clip("lance", lance, { fps: 20, dur: .8, loop: 1, hot: .6, lt: .55, opt: { length: 34 } });
  const C = fit(VOLT, 8), R = new Rng(41);
  for (const len of [36, 72, 128]) for (let v = 0; v < 3; v++) {
    const b = zigzag(R, 0, 0, len, 0, .16, .7);
    draw(`bolt${len}_${v}`, len + 40, 76, 20, 38, 3, 1, { hot: .8, lt: .8 }, (p, i) => stroke(p, b, [1, .75, .3][i], C, [1.15, 1, .7][i], { hero: i < 1, light: .45 })); yield;
  }
  for (let v = 0; v < 3; v++) { draw(`crack${v}`, 72, 72, 36, 36, 5, 15, { hot: .7, lt: .6 }, (p, i) => { for (let j = 0; j < 4; j++) { const a = R.range(0, 6.283), l = R.range(8, 19); stroke(p, zigzag(R, Math.cos(a) * 3, Math.sin(a) * 3, Math.cos(a) * l, Math.sin(a) * l * 1.1, .22, .5), .9 - i * .16, C, .38, { light: .22 }) } }); yield }
  const I = fit(ICE, 6);
  for (let v = 0; v < 3; v++) {
    const A = Array.from({ length: 8 }, (_, i) => [(i + R.range(-.3, .3)) / 8 * 6.283, R.range(9, 21)]);
    draw(`star${v}`, 64, 64, 32, 32, 8, 25, { hot: .8, lt: .6 }, (p, i) => { const k = i / 8, e = Math.min(1, k * 4 + .3), z = 1 - Math.max(0, k - .35) / .65; A.forEach(([a, q], n) => { const r1 = q * e, r0 = q * (1 - z) * .9, w = 2.4 * z, ca = Math.cos(a), sa = Math.sin(a); if (z > .05) { p.poly([[ca * r0 - sa * w, sa * r0 + ca * w], [ca * r1, sa * r1], [ca * r0 + sa * w, sa * r0 - ca * w]], n % 2 ? I[4] : I[5]); p.line(ca * r0 + sa * w, sa * r0 - ca * w, ca * r1, sa * r1, I[2]) } }); if (k < .5) p.glow(0, 0, 26 * (1 - k), I[4], .55 * (1 - k * 2) + .1) }); yield;
  }
  yield* clip("small", smallEx, { fps: 20, dur: 2.3, speed: 1.35, tint: WARM, hot: 1.1, lt: .55, light: .8, floor: 5, opt: { stone: "#6b5a44" } });
  for (let v = 0; v < 3; v++) yield* clip(`spike${v}`, spikes, { fps: 20, dur: 2.7, speed: 1.15, size: [120, 100], origin: [60, 92], lt: .35, light: .7, hot: .35, floor: .5, opt: { reach: 30, height: 36, seed: 3 + v * 7 } });
  yield* clip("big", bigEx, { fps: 16, dur: 3.6, speed: 1.3, tint: WARM, hot: 1.1, lt: .55, floor: 6, opt: { stone: "#6b5a44" } });
  for (const p of pages) { const h = Math.min(MAXH, p === pg ? p.y + p.row + 1 : MAXH); p.h = h; p.data = p.data.slice(0, PW * h * 4) }
  return { gain: GAIN, clips, pages: pages.map(({ w, h, data }) => ({ w, h, data })) };
}
if (typeof document === "undefined") {
  const g = bake(); let r; do r = g.next(); while (!r.done);
  postMessage(r.value, r.value.pages.map(p => p.data.buffer));
} else window.PXBAKE = bake;
