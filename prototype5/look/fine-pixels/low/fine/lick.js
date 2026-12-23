// Licking its wounds: it turns its head to its side, or bows to a front leg, licks four times and looks up, a little better.
import { draw, FINE, BODY, HEAD, W, H, GX, GY } from './beast.js';

const FIRST = 9, EACH = 7, LICKS = 4, DONE = FIRST + EACH * LICKS;
const AT = [GX / FINE, GY / FINE], ROOM = { width: 440, height: AT[1] + 14 }; // in steps; a step is FINE dots
export const LICK = { width: ROOM.width * FINE, height: ROOM.height * FINE, frames: DONE + 17, lands: Array.from({ length: LICKS }, (_, n) => FIRST + n * EACH + 1) }; // lands: the frames where the tongue touches down
const ease = t => t * t * (3 - 2 * t), seg = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))));
const LONG = 45; // a neck longer than this cannot fold back, so it bows

// Where the tongue goes, measured from the spot it stands on.
const sore = gene => {
  const B = gene.bodyData || BODY[gene.body], D = gene.headData || HEAD[gene.head], [x, y, r] = B.chest, low = gene.look?.sever || y - D.at[1] > LONG;
  return low ? { low, x: (B.foreX ?? 21) + 7, y: Math.max(-34, y * .5) } : { low, x: x - r * .8, y: y + r * .05 };
};
const crosses = (g, x, y, age) => { // three small green plus signs rise from the clean spot
  for (const [i, dx, late, size] of [[0, -9, 0, 2], [1, 8, 3, 2], [2, 0, 6, 3]]) {
    const t = age - late; if (t < 0 || t > 10) continue;
    const X = Math.round(x + dx + Math.sin(t * .7 + i) * 1.5), Y = Math.round(y - 6 - t * 2.4);
    for (const [grow, colour] of [[1, '#1b1230'], [0, t > 7 ? '#5fae5a' : '#a6e05a']]) { g.fillStyle = colour; g.fillRect(X - size - grow, Y - grow, size * 2 + 1 + grow * 2, 1 + grow * 2); g.fillRect(X - grow, Y - size - grow, 1 + grow * 2, size * 2 + 1 + grow * 2); }
  }
};

export const lick = gene => {
  const S = gene.size || 1, spot = sore(gene), sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H;
  const D = gene.headData || HEAD[gene.head], chin = Math.max(...D.shape.map(v => v[1])), rest = draw(gene, {}); let left = W, right = 0; const w = W / FINE, h = H / FINE;
  for (let i = 3; i < rest.length; i += 4) if (rest[i]) { left = Math.min(left, (i >> 2) % W); right = Math.max(right, (i >> 2) % W); }
  const x0 = Math.round(ROOM.width / 2 - (left + right) / 2 / FINE), down = ROOM.height - 14 - AT[1];
  return (g, frame) => {
    const t = Math.min(frame, LICK.frames - 1), there = seg(t, 1, 8) * (1 - seg(t, DONE, DONE + 6)), u = t < FIRST || t >= DONE ? -1 : (t - FIRST) % EACH / EACH;
    const stroke = u < 0 ? 0 : seg(u, .1, .62), out = u < 0 ? 0 : Math.min(1, seg(u, -.15, .14), 1 - seg(u, .62, .85)), proud = seg(t, DONE + 6, DONE + 9);
    const pose = { tick: t, tail: .12 + Math.sin(t * .45) * .12, turn: spot.low ? 1 : Math.cos(Math.PI * there), jaw: (D.tongue ? .24 : .08) * out, lick: out, blink: (there > .25 && there < 1) || u >= 0 || (t > DONE + 9 && t < DONE + 12), paw: spot.low ? [5 * there, -9 * there] : [0, 0], out: {} };
    pose.head = (spot.low ? .75 : .38) * there - .16 * proud; draw(gene, pose); const mouth = pose.out.mouth.map(v => v / FINE);
    const aim = [AT[0] + spot.x * S, AT[1] + (spot.y + 7 - 13 * stroke) * S];
    pose.hx = (aim[0] - mouth[0]) / S * there; pose.hy = Math.max(-9 * stroke, Math.min((aim[1] - mouth[1]) / S, -3 - chin - D.at[1])) * there - 3 * proud;
    sheet.getContext('2d').putImageData(new ImageData(draw(gene, pose), W, H), 0, 0);
    g.save(); g.scale(FINE, FINE); g.imageSmoothingEnabled = false; g.clearRect(0, 0, ROOM.width, ROOM.height); g.drawImage(sheet, x0, down, w, h);
    if (t >= DONE - 3) crosses(g, x0 + AT[0] + spot.x * S, down + AT[1] + (spot.y - 6) * S, t - DONE + 3);
    g.restore();
  };
};
