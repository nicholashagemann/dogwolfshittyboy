// Every move is written once, for any animal: distances come from the body (shoulder height, paw type), never from its name.
// Poses are held and cut between, not eased: wind up, hold, strike, freeze, recover. Times are in 60ths of a second.
// A stance (tell) is how the animal stands when it is about to use that move.
const P = 'p', L = 'l', S = 's', still = { dy: 5, tilt: .05, hx: 3, hy: 2, nF: [3, 0, P], nH: [-3, 0, P] };       // the resting fight crouch
const body = g => ({ up: -g.sh[1], big: g.paw === 'bear' });
export function tells(g) {
  const { up, big } = body(g), horns = g.kind === 'deer';
  const low = horns ? { hx: 4, hy: up * .42, head: 'lowered' } : { hx: 3, hy: up * .2, head: 'lowered' };
  return {
    bite: { dy: 5, tilt: .1, ...low, ...(horns ? { hx: 5, hy: 8, head: 'bite' } : {}), tail: -.2, nF: [4, 0, P], nH: [-4, 0, P] },
    claw: { dx: -7, dy: 1, tilt: -.14, nF: [6, up * .5, L, .4], hy: 2, tail: .2 },
    kick: { turn: 1, look: 1, hx: -10, hy: -7, tail: 1, tilt: .06, piv: 'f', nH: [-7, 7, L, .5] },
    slam: { dx: -9, dy: 10, tilt: .16, hx: -7, hy: -2, tail: .7, nF: [-2, 0, P], nH: [4, 0, P] },
    howl: { dx: -2, tilt: -.12, hx: -4, hy: -8, head: 'proud', tail: .1 },
    roar: { dx: -3, tilt: -.16, hx: -3, hy: -5, head: 'proud', nF: [-2, 0, P] },
    glare: { dx: -1, tilt: -.05, hx: 3, hy: 6, tail: .8, nF: [-3, 0, P], fF: [6, 0, P] },
    maul: { dx: -5, tilt: -.46, nF: [2, up * .8, L, .3], fF: [12, up * .7, L, .3], hy: 5 },
    antlers: { dx: -6, dy: 4, tilt: .1, hx: 2, hy: up * .5, head: 'lowered', nF: [3, 7, L, .5] },
    guard: { dy: 11, hx: -11, hy: 9, head: 'lowered', tail: -.5, nF: [-2, 0, P], fF: [2, 0, P], nH: [4, 0, P], fH: [2, 0, P] },
  };
}
// one step: [ticks, pose, slide towards the target, extras]
export function acts(g) {
  const T = tells(g), { up, big } = body(g), rear = big ? -.62 : -.36, down = [[6, still, 30], [6, still, 0]];
  const air = big ? 11 : 18, gal = { nF: [12, 10, L, -.3], fF: [16, 14, L, -.3], nH: [-10, 7, L, .7], fH: [-14, 4, L, .7] };
  const cry = (name, head) => [[10, T[name], 0], [30, { ...T[name], tilt: T[name].tilt * 1.4, hx: head === 'raised' && !big ? -6 : 1, hy: -9, head }, name === 'roar' ? 5 : 0, { cast: 1 }], [10, T[name], 0]];
  return {
    bite: [[10, T.bite, -11], [4, { ...T.bite, dy: 8, head: 'bite' }, -14], [3, { dy: 1, tilt: -.05, hx: 8, head: 'bite', tail: .5, ...gal }, 40, { trail: 1 }], [5, { dy: 3, tilt: .04, hx: 8, hy: 3, head: 'snarl', tail: .5, nF: [5, 0, P], nH: [-8, 0, P] }, 60, { hit: 1, shake: 4 }], [5, { dy: 3, hx: 5, hy: 7, head: 'lowered', tail: .2 }, 58], [5, { dy: 2, hx: 6, hy: -1, tail: .6 }, 56], ...down],
    claw: [[7, T.claw, -7], [6, { tilt: rear, nF: [50, up * 2.3, S, -1.1], fF: [4, up * .7, L, .6], hx: -11, hy: 0, head: 'snarl', tail: .3 }, -6], [3, { tilt: rear * 1.1, nF: [34, up * 2.8, S, -1.4], fF: [4, up * .8, L, .6], hx: -13, hy: 0, head: 'snarl', tail: .3 }, -8], [3, { tilt: rear * .5, nF: [70, up * .95, S, -.1], fF: [6, up * .3, L, .4], hx: -15, hy: -7, head: 'snarl', tail: .5 }, 50, { trail: 1 }], [5, { dy: 3, tilt: .04, nF: [44, up * .45, S, .4], hx: -6, hy: -5, tail: .6 }, 66, { hit: 1, shake: big ? 6 : 4 }], [6, { dy: 2, nF: [9, 0, P] }, 62], ...down],
    kick: [[8, T.kick, 6], [6, { ...T.kick, tilt: .16, look: 0, hx: 2, hy: 8, nH: [8, 16, L, .3], fH: [6, 13, L, .3] }, 50, { trail: 1 }], [3, { turn: 1, tilt: .36, piv: 'f', hx: 2, hy: 10, tail: 1, nH: [-20, 54, S, 1.35], fH: [-16, 46, S, 1.35] }, 58], [5, { turn: 1, tilt: .4, piv: 'f', hx: 2, hy: 11, tail: 1, nH: [-42, 60, S, 1.6], fH: [-52, 50, S, 1.6] }, 62, { hit: 1, shake: 6, shove: 1 }], [5, { turn: 1, tilt: .14, piv: 'f', tail: 1, nH: [-6, 13, L, .6], fH: [-6, 5, L, .4] }, 52], [7, { turn: 1, tail: 1, look: 1, hx: -10, hy: -7 }, 26], [6, still, 0]],
    slam: [[10, T.slam, -13], [4, { ...T.slam, dy: 14, tilt: .2 }, -16], [4, { air, tilt: -.34, hx: -12, hy: -3, head: 'proud', tail: .7, nF: [-4, 12, L, .9], fF: [2, 14, L, .9], nH: [-10, 2, L, .8], fH: [-14, 2, L, .8] }, 52, { trail: 1 }], [6, { air: air * .5, tilt: -.24, hx: -15, hy: -4, head: 'proud', tail: .6, nF: [0, 16, L, 1], fF: [6, 18, L, 1], nH: [-10, 0, L, .7], fH: [-14, 2, L, .7] }, 98, { hit: 1, shake: big ? 8 : 6, shove: 1 }], [7, { dy: 6, hy: 3 }, 60], [7, still, 0]],
    howl: cry('howl', 'raised'), roar: cry('roar', 'raised'),
    glare: [[8, T.glare, 0], [18, { ...T.glare, dy: 2, hx: 7, hy: 7 }, 5, { cast: 1 }], [8, still, 0]],
    maul: [[8, T.maul, -4], [6, { tilt: -.72, nF: [36, up * 2.7, S, -1.4], fF: [66, up * 2.6, S, -1], hx: -13, hy: 0, head: 'raised' }, -5], [3, { tilt: -.36, nF: [70, up * .8, S, 0], fF: [80, up * 1, S, -.1], hx: -15, hy: -8, head: 'bite' }, 54, { trail: 1 }], [5, { dy: 3, tilt: .05, nF: [42, up * .4, S, .4], fF: [62, up * .6, S, .4], hx: -6, head: 'bite' }, 74, { hit: 1, shake: 8 }], [6, { tilt: -.2, nF: [50, up * 1.9, S, -1], hx: -11 }, 70], [5, { dy: 3, nF: [46, up * .45, S, .4], hx: -4, head: 'bite' }, 76, { hit: .6, shake: 6 }], [7, still, 40], [7, still, 0]],
    antlers: [[8, T.antlers, -9], [5, { ...T.antlers, dy: 7, nF: [-3, 0, P] }, -13], [4, { dy: 2, tilt: .1, hx: 5, hy: up * .5, head: 'lowered', ...gal }, 40, { trail: 1 }], [5, { dy: 2, tilt: .06, hx: 6, hy: up * .45, head: 'lowered' }, 58, { hit: 1, shake: 6 }], [6, { tilt: -.14, hx: 2, hy: -6, head: 'raised' }, 58, { shove: 1 }], ...down],
    guard: [[6, T.guard, -2], [24, { ...T.guard, dy: 13 }, -3, { cast: 1 }], [8, T.guard, 0]],
  };
}
export const HURT = { dx: -8, tilt: -.12, head: 'hurt', hx: -5, hy: -3, tail: -.3, nF: [-3, 5, L, .3] };
export const IDLE = [[0, 0, 0], [1, 0, .05], [1, 1, .09], [0, 1, .04]].map(([y, h, t]) => ({ ...still, dy: still.dy + y, hy: still.hy + h, tail: t }));
