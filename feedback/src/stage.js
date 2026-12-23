// The viewer: one animal on its home ground, played at the game's twelve frames a second with the game's own poses.
import { draw, W, H, GX, GY } from './art/beast.js';
import { lick, LICK } from './art/lick.js';
import './art/gore.js'; // the colours of a wound
import { shed } from './art/shed.js';
import { poseFor } from './art/motion.js';
import { lengthOf, motionOf } from './art/motions.js';
import { moveOf } from './rules/creature.js';

const TALL = 284, FLOOR = TALL - 16; // room for the tallest antlers
const canvas = document.getElementById('stage'), g = canvas.getContext('2d'), sprite = document.createElement('canvas'), s = sprite.getContext('2d');
sprite.width = W; sprite.height = H;
const licking = document.createElement('canvas'), l = licking.getContext('2d'); licking.width = LICK.width; licking.height = LICK.height;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const SKY = { home: ['#e8cf94', '#d3b672', '#b3935a', '#c9b071'], woods: ['#c9d6a4', '#a3b983', '#708c5c', '#8ea673'], mountains: ['#d3dcea', '#b4c0d6', '#7f8fae', '#9caac0'], jungle: ['#b5d6a8', '#8dbd90', '#4f8561', '#6ea37a'], savanna: ['#ffd99a', '#efbf77', '#b67c43', '#d9a860'], tundra: ['#cfe4f2', '#a9cbe2', '#6b95b8', '#8db4d2'], delta: ['#c4e0d2', '#9ecbbd', '#578f86', '#79b3a5'], secret: ['#bfaee6', '#a08dce', '#604c96', '#8a78b8'] };
const ROUGH = { mountains: 26, tundra: 14, home: 5, savanna: 3, delta: 3, woods: 9, jungle: 11, secret: 12 };
let who = null, act = null, tick = 0, flip = false, tellFirst = true;

const scenery = place => {
  const [sky, far, near, ground] = SKY[place], rough = ROUGH[place], B = canvas.width, hill = (base, k, tone) => { g.fillStyle = tone; for (let x = 0; x < B; x += 2) { const y = Math.round(TALL - 190 + base - Math.abs(Math.sin(x * .021 * k + k * 2)) * rough - Math.sin(x * .05 * k) * rough * .3); g.fillRect(x, y, 2, TALL - y); } };
  g.fillStyle = sky; g.fillRect(0, 0, B, TALL); g.fillStyle = '#ffffff55'; for (let r = 0; r < 14; r++) { const w = Math.round(Math.sqrt(196 - r * r)); g.fillRect(B * .8 - w, 34 - r, w * 2, 1); if (r) g.fillRect(B * .8 - w, 34 + r, w * 2, 1); }
  hill(124, 1, far); hill(140, 1.7, near); g.fillStyle = ground; g.fillRect(0, TALL - 46, B, 46);
  g.fillStyle = near; for (let i = 0; i < B / 13; i++) { const x = (i * 83) % B, y = TALL - 40 + (i * 37) % 38; g.fillRect(x, y, 3 + i % 4, 1); }
};
// Big enough to see, small enough that an Irish elk leaves room for the page; on a phone the scene just fits.
const fit = () => { const wide = canvas.parentElement.clientWidth; canvas.width = wide >= 700 ? Math.ceil(wide / (devicePixelRatio >= 2 ? 1.5 : 2)) : 330; canvas.height = TALL; };
new ResizeObserver(() => { fit(); frame(); }).observe(canvas.parentElement);
// An animal that vanishes breaks up into scattered pixels.
const GRAIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dissolve = (px, fade) => { if (fade > 0) for (let i = 0; i < W * H; i++) if (GRAIN[(i / W & 3) * 4 + (i % W & 3)] < fade * 16) px[i * 4 + 3] = 0; return px; };
const frame = () => {
  if (!who || document.hidden) return;
  tick++;
  if (act?.kind === 'lick') { // a little scene of its own, always facing right
    scenery(who.place); act.play(l, act.t); g.fillStyle = '#1b123044'; const half = Math.round(58 * (who.look.size || 1)); for (let r = 0; r < 4; r++) g.fillRect(canvas.width / 2 - half + r * 5, FLOOR - 1 + (r > 1 ? r - 1 : -r), half * 2 - r * 10, 1);
    g.drawImage(licking, Math.round((canvas.width - LICK.width) / 2), FLOOR - LICK.height + 14); if (++act.t >= LICK.frames) act = null; return;
  }
  let doing = { kind: 'waiting' }, look = who.look, fallen = 1; if (act?.kind === 'shed') { look = act.look; fallen = Math.min(1, act.t / 11); if (++act.t > 30) act = null; }
  if (act && act.kind !== 'shed') {
    const t = act.t++;
    if (act.kind === 'hurt') { doing = t < 7 ? { kind: 'hurt' } : doing; if (t > 9) act = null; } else if (t < act.tell) doing = { kind: 'threatening', motion: act.motion }; else if (t - act.tell < lengthOf(act.motion)) doing = { kind: 'acting', motion: act.motion, t: t - act.tell }; else act = null;
  }
  const pose = poseFor(doing, 1, calm.matches && !act ? 1 : tick, 1);
  const mirrored = flip !== pose.turned; // some animals turn their back to strike
  who.look.flipped = mirrored;
  s.putImageData(new ImageData(dissolve(draw(look, { ...pose, flip: mirrored, shed: fallen }), pose.fade), W, H), 0, 0);
  g.save(); g.translate(0, Math.round(pose.quake * (tick % 2 ? 3 : -2))); scenery(who.place); g.restore();
  const x = Math.round((canvas.width - W) / 2 + pose.off), y = FLOOR - GY - Math.round(pose.rise), half = Math.round(58 * (who.look.size || 1));
  g.fillStyle = pose.fade > .6 ? '#1b123018' : '#1b123044'; for (let r = 0; r < 4; r++) g.fillRect((flip ? canvas.width - x - GX : x + GX) - half + r * 5, FLOOR - 1 + (r > 1 ? r - 1 : -r), half * 2 - r * 10, 1);
  g.save(); if (flip) { g.translate(canvas.width, 0); g.scale(-1, 1); }
  g.save(); g.translate(x + GX, y); if (pose.turned) g.scale(-1, 1); g.drawImage(sprite, -GX, 0); g.restore();
  if (pose.quake) for (let i = 0; i < 14; i++) { const far = (i % 7) * (1.6 - pose.quake) * 9, size = 5 - i % 3; g.fillStyle = i % 2 ? '#fff6dccc' : '#cdb58acc'; g.fillRect(Math.round(x + GX + 34 + (i < 7 ? far : -far)), Math.round(FLOOR - 4 - (i * 5 % 11) * (1.7 - pose.quake)), size, size); } // dust from a stomp
  g.restore();
};
setInterval(frame, 1000 / 12);

const play = (kind, move) => { act = move ? { kind, motion: motionOf(who.creature, move), tell: tellFirst && move !== 'guard' ? 9 : 0, t: 0 } : { kind, t: 0 }; };
const NAMES = { bite: 'Bite', body: 'Slam', call: 'Call', guard: 'Guard' };
const title = text => text.charAt(0).toUpperCase() + text.slice(1);
const button = (label, onclick, pressed) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { onclick(b); }; if (pressed !== undefined) b.setAttribute('aria-pressed', pressed); return b; };
// Puts an animal on the stage: what to draw, whose moves to offer and where it lives.
export const show = (look, creature, place, name) => {
  who = { look, creature, place }; act = null; document.body.dataset.place = place; canvas.setAttribute('aria-label', name);
  const leg = title(moveOf(creature, 'leg').name === 'scratch' ? 'claw' : moveOf(creature, 'leg').name), special = moveOf(creature, 'special');
  const moves = [['bite', NAMES.bite], ['leg', leg], ['body', NAMES.body], ['call', title(moveOf(creature, 'call').name)], ...(special ? [['special', title(special.name)]] : []), ['guard', NAMES.guard]];
  document.getElementById('moves').replaceChildren(...moves.map(([id, label]) => button(label, () => play('move', id))), ...(creature.secret === null && creature.genome.special === 'moose' ? [button('Shed', () => { act = { kind: 'shed', t: 0, look: shed(who.look) }; })] : []), button('Get hurt', () => play('hurt')), button('Lick wounds', () => { act = { kind: 'lick', t: 0, play: lick(who.look) }; }),
    button('Show the tell first', b => { tellFirst = !tellFirst; b.setAttribute('aria-pressed', tellFirst); }, tellFirst), button('Face left', b => { flip = !flip; b.setAttribute('aria-pressed', flip); }, flip));
  frame();
};
// A tile shows the whole animal. Big ones fill it and small ones do not, so sizes can be compared, but nothing gets too tiny to see.
export const thumb = (canvasTo, look) => {
  const px = draw(look, { tick: 20 }); let left = W, right = 0, top = H;
  for (let i = 3; i < px.length; i += 4) if (px[i]) { const at = i >> 2, x = at % W; left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, Math.floor(at / W)); }
  const high = Math.max(118, GY - top + 16, Math.ceil((right - left + 16) / 1.5)), wide = Math.round(high * 1.5);
  canvasTo.width = wide; canvasTo.height = high; canvasTo.getContext('2d').putImageData(new ImageData(px, W, H), Math.round((wide - left - right) / 2), high - 8 - GY);
};
