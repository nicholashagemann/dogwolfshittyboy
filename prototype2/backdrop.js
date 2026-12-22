// The savanna backdrop from the first art test, unchanged: painted at 480x270 and shown as 2x2 blocks.
const SW = 480, SH = 270, FLOOR = 214, PANEL = 104;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bg = document.createElement('canvas'); bg.width = SW; bg.height = SH;
(() => {
  const x = bg.getContext('2d'), P = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const sky = ['#40356b', '#5d4480', '#84568e', '#b26c91', '#dc8a88', '#f3ad86', '#fbd097'];
  for (let y = 0; y < 170; y++) for (let i = 0; i < SW; i++) { const v = y / 170 * (sky.length - 1), k = v | 0; P(i, y, 1, 1, sky[Math.min(sky.length - 1, k + ((v - k) * 16 > BAYER[(y & 3) * 4 + (i & 3)] ? 1 : 0))]); }
  for (let y = -25; y <= 25; y++) for (let i = -25; i <= 25; i++) if (i * i + y * y < 610) P(298 + i, 128 + y, 1, 1, i * i + y * y < 520 ? '#fff0bd' : '#fddc9f');
  const cloud = (cx, cy, w, c, d) => { for (let k = 0; k < 5; k++) { const ww = w * (1 - Math.abs(k - 3) * .24), o = rnd() * 14 | 0; P(cx - ww / 2 + o | 0, cy + k * 2, ww | 0, 2, k > 2 ? d : c); } };
  cloud(170, 42, 90, '#a0658f', '#74508a'); cloud(390, 30, 120, '#8a5a8d', '#664884'); cloud(255, 78, 70, '#efa58c', '#c97c8e'); cloud(430, 92, 80, '#f6bd90', '#d98a8c');
  const ridge = (y0, amp, c, s2, step) => { let h = y0; for (let i = 0; i < SW; i++) { if (i % step === 0) h = y0 - Math.round((Math.sin(i * s2) + Math.sin(i * s2 * 2.3 + 1)) * amp); P(i, h, 1, 200 - h, c); } };
  ridge(152, 4, '#a9688f', .021, 3);
  const mesa = (a, w, h, c, l) => { for (let k = 0; k < h; k++) { const e = Math.max(0, k - h * .4) * .7 | 0; P(a - e, 166 - h + k, w + e * 2, 1, c); P(a - e, 166 - h + k, 3 + (e >> 1), 1, l); } };
  mesa(128, 46, 34, '#7f4f7f', '#b7708c'); mesa(360, 74, 42, '#7f4f7f', '#b7708c'); mesa(338, 18, 26, '#7f4f7f', '#b7708c');
  ridge(166, 2, '#5b4270', .05, 2);
  const tree = (tx, ty, z) => { const c = '#33294f', hi = '#5f4775', line = (x0, y0, x1, y1, w) => { for (let k = 0; k <= 30; k++) P(x0 + (x1 - x0) * k / 30 | 0, y0 + (y1 - y0) * k / 30 | 0, w, 2, c); };
    line(tx, ty, tx + 2, ty - 16 * z, 3); line(tx + 2, ty - 14 * z, tx - 13 * z, ty - 27 * z, 2); line(tx + 2, ty - 16 * z, tx + 14 * z, ty - 29 * z, 2); line(tx + 2, ty - 16 * z, tx + 1, ty - 32 * z, 2);
    for (const [ox, oy, w, h] of [[-13, -28, 32, 6], [15, -30, 32, 6], [0, -35, 38, 8]]) for (let k = 0; k < h; k++) { const ww = w * z * Math.sqrt(1 - ((k - h * .7) / (h * .8)) ** 2) + (k * 7 % 3) || 6; P(tx + ox * z - ww / 2 | 0, ty + oy * z + k | 0, ww | 0, 1, k < 2 ? hi : c); } };
  tree(246, 178, .8); tree(458, 181, 1.2); tree(130, 180, 1);
  const gr = ['#4a4358', '#5f5a55', '#7a744f', '#918a52', '#a59b5a'];
  for (let y = 174; y < SH; y++) for (let i = 0; i < SW; i++) { const v = Math.min(3.99, (y - 174) / 40 * 3.2), k = v | 0; P(i, y, 1, 1, gr[Math.min(4, k + ((v - k) * 16 > BAYER[(y & 3) * 4 + (i & 3)] ? 1 : 0))]); }
  for (const [cx, cy, rx, ry] of [[186, FLOOR + 1, 84, 12], [382, FLOOR + 1, 84, 12]]) for (let y = -ry; y <= ry; y++) for (let i = -rx; i <= rx; i++) { const d = (i / rx) ** 2 + (y / ry) ** 2; if (d < 1 - (BAYER[((y + 40) & 3) * 4 + ((i + 200) & 3)] / 16) * .22) P(cx + i, cy + y, 1, 1, d < .7 ? '#c9b071' : '#b39c62'); }
  const tuft = (tx, ty, n, c, l) => { for (let k = 0; k < n; k++) { const h = 3 + rnd() * n | 0, a = tx + k * 2; for (let q = 0; q < h; q++) P(a + (q > h * .6 ? (k % 2 ? 1 : -1) : 0), ty - q, 1, 1, q > h - 3 ? l : c); } };
  for (let k = 0; k < 46; k++) { const y = 180 + rnd() * 26 | 0; tuft(rnd() * SW | 0, y, 3, '#54503f', '#8d8650'); }
  for (let k = 0; k < 40; k++) tuft(PANEL + rnd() * (SW - PANEL) | 0, 250 + rnd() * 22 | 0, 7, '#4b4a3a', '#7f7c4a');
})();

export default bg;
