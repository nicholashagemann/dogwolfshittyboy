// The rabbit on the Skip button: the running pose Nick liked, drawn again with care. Same pen and dots as the rest of round six; x and y move the whole animal.
const COAT = ['#fbf3e2', '#eadcc2', '#cdb896', '#9f8a6e'], FAR = ['#b9a586', '#a08c70', '#877560', '#6f604f'], WHITE = ['#ffffff', '#f4f1ea', '#d5d3d6', '#b4b3bb'], TIP = '#3b3440', EDGE = '#232a38';
const BACK = 'M12 36 C15 26 26 21 36 23 C45 25 50 24 55 19 L61 26 C58 34 52 38 45 39 C34 41 22 42 14 41 Z';
const HAUNCH = 'M11 37 C11 28 19 23 27 26 C34 29 33 38 26 41 C19 44 12 43 11 37 Z';
const HIND = 'M15 36 C10 39 6 43 2 46 C-1 48 -4 50 -5 52 C-4 54 -1 54 2 52 C8 49 15 46 23 42 Z', HIND2 = 'M22 38 C16 42 11 46 8 50 C6 53 7 55 10 54 C14 51 19 47 28 42 Z';
const FORE = 'M44 36 C50 41 57 44 63 47 C66 49 69 49 69 47 C69 45 66 43 62 41 C57 38 54 35 52 31 Z', FORE2 = 'M50 32 C56 35 62 37 68 38 C72 39 74 37 72 35 C67 33 61 30 57 27 Z';
const HEAD = 'M50 21 C50 15 55 11 61 12 C66 13 70 17 71 20 C72 23 69 25 65 26 C60 28 52 28 50 21 Z';
const EAR = 'M56 15 C49 13 41 8 37 2 C36 -1 39 -2 42 -1 C50 2 57 7 60 12 Z', EAR2 = 'M60 13 C55 9 50 3 48 -3 C48 -6 51 -6 53 -4 C58 1 62 7 64 13 Z';

export const rabbit = (draw, p, x, y) => {
  const own = draw(p.w, p.h, q => {
    // one part of it: lit from above, darker towards the belly, with the shade ending in short tufts
    const part = (d, coat, { tip, from = 0 } = {}) => { const mask = draw(p.w, p.h, m => m.path(d, '#000', { at: [x, y] })).getContext('2d').getImageData(0, 0, p.w, p.h).data;
      for (let i = 0; i < p.w; i++) { let top = -1, low = -1; for (let j = 0; j < p.h; j++) if (mask[(j * p.w + i) * 4 + 3]) { if (top < 0) top = j; low = j; }
        for (let j = top; top >= 0 && j <= low; j++) if (mask[(j * p.w + i) * 4 + 3]) { const t = from + (1 - from) * (j - top + .5) / Math.max(5, low - top + 1) + ((i + j * 2) % 5 - 2) * .025; q(i, j, 1, 1, tip?.(i - x, j - y) ? TIP : coat[t < .24 ? 0 : t < .62 ? 1 : t < .86 ? 2 : 3]); } } };
    part(EAR2, FAR, { tip: (i, j) => j < 0 }); part(FORE2, FAR, { tip: i => i > 69 }); part(HIND2, FAR, { tip: (i, j) => j > 50 });
    q.disc(x + 9, y + 31, 5, WHITE[2]); q.disc(x + 8.5, y + 30, 4.3, WHITE[1]); q.disc(x + 8, y + 29, 2.6, WHITE[0]);
    part(FORE, COAT, { from: .15, tip: i => i > 65 }); part(BACK, COAT); part(HIND, COAT, { from: .2, tip: i => i < -1 }); part(HAUNCH, COAT);
    q.stroke('M29 27 C34 31 33 37 27 41', COAT[3], 1, { at: [x, y] });
    part(HEAD, COAT); part(EAR, COAT, { tip: i => i < 41 }); q.path('M57 13 C51 11 45 7 42 3 C48 5 54 8 58 12 Z', '#dba39a', { at: [x, y] });
    q.path('M62 21 C65 20 69 20 71 21 C71 24 67 26 63 25.5 Z', WHITE[0], { at: [x, y] }); q(x + 70, y + 18, 2, 2, '#c9776f'); q(x + 67, y + 23, 3, 1, COAT[3]);
    q(x + 61, y + 16, 3, 4, EDGE); q(x + 62, y + 15, 2, 1, EDGE); q(x + 63, y + 16, 1, 1, '#ffffff');
    q(x + 21, y + 42, 1, 1, FAR[3]);
  }), a = own.getContext('2d').getImageData(0, 0, p.w, p.h).data, on = (i, j) => i >= 0 && j >= 0 && i < p.w && j < p.h && a[(j * p.w + i) * 4 + 3];
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) p(i, j, 1, 1, EDGE);
  p.g.drawImage(own, 0, 0);
};
