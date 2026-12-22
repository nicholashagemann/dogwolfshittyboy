// Stances and moves. Poses are held and cut between, never eased: wind up, hold, strike, freeze, recover. Times are in 60ths of a second.
// A stance (tell) is how the animal stands while it is about to use that move.
const L = 'l', S = 's', P = 'p';
export const TELL = {
  wolf: {
    bite: { dy: 9, tilt: .1, piv: [-60, -84], hx: 6, hy: 10, head: 'lowered', tail: -.2, nF: [70, 0, P], fF: [44, 0, P] },
    claw: { dx: -14, dy: 3, tilt: -.1, piv: [-60, -84], nF: [72, 34, L, .5], hy: 2, tail: .15 },
    slam: { dx: -14, dy: 20, tilt: .13, piv: [-60, -100], hx: -10, hy: 2, head: 'snarl', tail: .7, nF: [66, 0, P], fF: [46, 0, P] },
    howl: { dx: -4, tilt: -.1, piv: [-60, -84], hx: -10, hy: -20, head: 'proud', tail: .1 },
    guard: { dy: 20, hx: -26, hy: 14, head: 'lowered', tail: -.5, nF: [66, 0, P], fF: [28, 0, P], nH: [-88, 0, P], fH: [-42, 0, P] },
  },
  bear: {
    bite: { dy: 8, tilt: .07, piv: [-66, -76], hx: 8, hy: 6, head: 'lowered' },
    claw: { dx: -14, tilt: -.14, piv: [-66, -76], nF: [84, 46, L, .3], hy: 2, head: 'snarl' },
    slam: { dx: -16, dy: 16, tilt: .1, piv: [-66, -90], hx: -10, hy: 0, head: 'lowered' },
    roar: { dx: -6, tilt: -.14, piv: [-66, -76], hx: -8, hy: -10, head: 'proud' },
    maul: { dx: -10, tilt: -.5, piv: [-66, -60], nF: [66, 66, L, .7], fF: [40, 58, L, .7], hx: 0, hy: 8, head: 'snarl' },
    guard: { dy: 18, hx: -24, hy: 14, head: 'lowered', nF: [66, 0, P], fF: [22, 0, P] },
  },
  deer: {
    bite: { dy: 3, tilt: .06, hx: 14, hy: 20, head: 'bite' },
    kick: { turn: 1, look: 1, hx: -22, hy: -12, head: 'snarl', tail: 1, tilt: .05, piv: [40, -90], nH: [-92, 14, L, .5] },
    slam: { dx: -14, dy: 18, tilt: .06, piv: [-54, -100], hx: -14, hy: 6, head: 'snarl', nF: [66, 0, P] },
    glare: { dx: -2, tilt: -.05, hx: -12, hy: -16, head: 'proud', nF: [50, 0, P], fF: [38, 0, P] },
    antlers: { dx: -8, dy: 6, tilt: .1, piv: [-54, -98], hx: 8, hy: 42, head: 'lowered', nF: [76, 14, L, .5] },
    guard: { dy: 18, hx: -26, hy: 30, head: 'lowered', nF: [64, 0, P], fF: [24, 0, P] },
  },
};
const T = TELL, still = {};
// one step: [ticks, pose, slide towards the target, extras]
export const ACT = {
  wolf: {
    bite: [[10, T.wolf.bite, -22], [4, { ...T.wolf.bite, dy: 14, head: 'bite', hy: 14 }, -26], [3, { dy: 4, tilt: -.05, hx: 18, hy: 0, head: 'bite', tail: .5, nF: [86, 12, L, -.3], fF: [70, 20, L, -.3], nH: [-104, 6, L, .6], fH: [-84, 0, P] }, 96, { trail: 1 }],
      [6, { dy: 5, tilt: .04, hx: 16, hy: 6, head: 'snarl', tail: .5, nF: [76, 0, P], nH: [-98, 0, P] }, 128, { hit: 1, shake: 6 }], [5, { dy: 6, hx: 10, hy: 12, head: 'lowered', tail: .2 }, 124], [5, { dy: 4, hx: 14, hy: 0, head: 'snarl', tail: .6 }, 120], [6, still, 60], [6, still, 0]],
    claw: [[10, { ...T.wolf.claw, dx: -18, tilt: -.3, nF: [82, 92, S, -.7], fF: [40, 22, L, .4], hy: 0 }, -10], [3, { ...T.wolf.claw, dx: -18, tilt: -.34, nF: [78, 104, S, -.9], fF: [44, 28, L, .4] }, -14], [3, { tilt: -.12, piv: [-60, -84], nF: [118, 70, S, -.1], head: 'bite', tail: .5 }, 108, { trail: 1 }], [5, { dy: 6, tilt: .05, nF: [110, 18, S, .5], head: 'snarl', tail: .6 }, 132, { hit: 1, shake: 5 }], [6, { dy: 4, nF: [96, 0, P] }, 124], [6, still, 60], [6, still, 0]],
    slam: [[10, T.wolf.slam, -26], [4, { ...T.wolf.slam, dy: 25 }, -30], [4, { dy: 0, tilt: .02, hx: -20, hy: 24, head: 'lowered', tail: .6, nF: [80, 16, L], nH: [-108, 10, L, .6] }, 100, { trail: 1 }], [6, { dy: 4, tilt: .06, hx: -24, hy: 26, head: 'lowered', tail: .6 }, 226, { hit: 1, shake: 9, shove: 1 }], [7, still, 90], [7, still, 0]],
    howl: [[10, T.wolf.howl, 0], [28, { dx: -8, tilt: -.16, piv: [-60, -84], hx: -18, hy: -24, head: 'raised', tail: -.1 }, 0, { cast: 1 }], [10, T.wolf.howl, 0]],
    guard: [[6, T.wolf.guard, -4], [26, { ...T.wolf.guard, dy: 23 }, -6, { cast: 1 }], [8, T.wolf.guard, 0]],
  },
  bear: {
    bite: [[10, T.bear.bite, -20], [4, { ...T.bear.bite, head: 'bite' }, -24], [3, { tilt: -.04, hx: 16, head: 'bite', nF: [84, 8, L, -.2] }, 100, { trail: 1 }], [6, { dy: 4, hx: 14, hy: 6, head: 'snarl', nF: [76, 0, P] }, 132, { hit: 1, shake: 7 }], [6, { dy: 4, hx: 8, hy: 12, head: 'lowered' }, 126], [7, still, 60], [7, still, 0]],
    claw: [[6, T.bear.claw, -14], [8, { tilt: -.56, piv: [-66, -60], nF: [66, 178, S, -1.1], fF: [66, 74, L, .7], hx: 2, hy: 10, head: 'raised' }, -6], [4, { tilt: -.62, piv: [-66, -60], nF: [48, 192, S, -1.4], fF: [66, 80, L, .7], hx: 0, hy: 10, head: 'raised' }, -10], [2, { tilt: -.36, piv: [-66, -60], nF: [128, 142, S, -.5], fF: [70, 40, L, .5], head: 'bite', hy: 6 }, 100, { trail: 1 }], [1, { tilt: -.16, piv: [-66, -60], nF: [140, 84, S, .1], fF: [60, 14, L, .3], head: 'bite' }, 142, { trail: 1 }],
      [6, { dy: 5, tilt: -.03, piv: [-66, -76], nF: [128, 62, S, .25], head: 'bite', hx: 2, hy: -4 }, 152, { hit: 1, shake: 8 }], [7, { dy: 5, tilt: .03, nF: [104, 0, P], head: 'snarl' }, 144], [7, still, 70], [7, still, 0]],
    slam: [[12, T.bear.slam, -26], [4, { ...T.bear.slam, dy: 21 }, -30], [4, { tilt: .02, hx: -18, hy: 12, head: 'lowered', nF: [82, 12, L], nH: [-98, 8, L, .4] }, 100, { trail: 1 }], [7, { dy: 4, tilt: .04, hx: -22, hy: 14, head: 'lowered' }, 214, { hit: 1, shake: 12, shove: 1 }], [8, still, 90], [8, still, 0]],
    roar: [[10, T.bear.roar, 0], [28, { dx: -2, tilt: -.2, piv: [-66, -76], hx: 2, hy: -6, head: 'raised' }, 6, { cast: 1 }], [8, T.bear.roar, 0]],
    maul: [[8, T.bear.maul, -6], [6, { tilt: -.72, piv: [-66, -60], nF: [40, 196, S, -1.3], fF: [66, 182, S, -1.1], hy: 10, head: 'raised' }, -10], [2, { tilt: -.36, piv: [-66, -60], nF: [122, 132, S, -.4], fF: [136, 120, S, -.4], head: 'bite' }, 110, { trail: 1 }], [6, { dy: 6, tilt: .05, nF: [126, 22, S, .6], fF: [112, 30, S, .5], head: 'bite' }, 156, { hit: 1, shake: 12 }], [6, { tilt: -.12, piv: [-66, -76], nF: [100, 96, S, -.6], head: 'snarl' }, 146], [5, { dy: 5, nF: [128, 26, S, .6], hx: 10, head: 'bite' }, 156, { hit: .6, shake: 6 }], [8, still, 80], [8, still, 0]],
    guard: [[6, T.bear.guard, -4], [26, { ...T.bear.guard, dy: 21 }, -6, { cast: 1 }], [8, T.bear.guard, 0]],
  },
  deer: {
    bite: [[9, T.deer.bite, -14], [3, { hx: 18, hy: 14, tilt: .06, head: 'bite' }, 100, { trail: 1 }], [5, { hx: 20, hy: 18, tilt: .06, head: 'snarl' }, 126, { hit: 1, shake: 3 }], [6, still, 60], [6, still, 0]],
    kick: [[8, T.deer.kick, 20], [6, { ...T.deer.kick, tilt: .16, piv: [40, -80], look: 0, hx: 2, hy: 20, head: 'snarl', nH: [-62, 34, L, .3], fH: [-44, 28, L, .3] }, 110, { trail: 1 }], [3, { turn: 1, tilt: .4, piv: [38, -80], hx: 4, hy: 22, head: 'lowered', tail: 1, nH: [-116, 112, S, 1.4], fH: [-104, 98, S, 1.4], nF: [46, 0, P], fF: [30, 0, P] }, 122],
      [6, { turn: 1, tilt: .42, piv: [38, -80], hx: 4, hy: 24, head: 'lowered', tail: 1, nH: [-146, 122, S, 1.66], fH: [-138, 104, S, 1.7], nF: [48, 0, P], fF: [32, 0, P] }, 128, { hit: 1, shake: 9, shove: 1 }], [6, { turn: 1, tilt: .14, piv: [40, -90], tail: 1, nH: [-92, 26, L, .6], fH: [-60, 10, L, .4], look: 0 }, 110], [8, { turn: 1, tail: 1, look: 1, hx: -22, hy: -12 }, 50], [6, still, 0]],
    slam: [[10, T.deer.slam, -26], [4, { hx: -18, hy: 20, head: 'lowered', nF: [84, 20, L, .3], nH: [-104, 10, L, .5] }, 90, { trail: 1 }], [6, { dy: 3, hx: -20, hy: 22, head: 'lowered' }, 208, { hit: 1, shake: 7, shove: 1 }], [7, still, 80], [7, still, 0]],
    glare: [[8, T.deer.glare, 0], [28, { ...T.deer.glare, dy: 2, hx: 2, hy: -8 }, 4, { cast: 1 }], [8, still, 0]],
    antlers: [[8, T.deer.antlers, -18], [5, { ...T.deer.antlers, dy: 12, nF: [58, 0, P] }, -26], [4, { dy: 6, tilt: .1, hx: 12, hy: 44, head: 'lowered', nF: [86, 18, L, .2], nH: [-108, 12, L, .6] }, 84, { trail: 1 }], [6, { dy: 4, tilt: .06, hx: 14, hy: 40, head: 'lowered' }, 118, { hit: 1, shake: 9 }], [6, { tilt: -.12, piv: [-54, -98], hx: 4, hy: -10, head: 'raised' }, 118, { shove: 1 }], [7, still, 60], [7, still, 0]],
    guard: [[6, T.deer.guard, -4], [26, { ...T.deer.guard, dy: 21 }, -6, { cast: 1 }], [8, T.deer.guard, 0]],
  },
};
export const HURT = { wolf: { dx: -16, tilt: -.09, piv: [-60, -84], head: 'hurt', hx: -8, hy: -6, tail: -.3, nF: [52, 8, L, .3] }, bear: { dx: -14, tilt: -.08, piv: [-66, -76], head: 'hurt', hx: -8, hy: -4 }, deer: { dx: -16, tilt: -.09, piv: [-54, -98], head: 'hurt', hx: -12, hy: -6, nF: [50, 10, L, .3] } };
export const IDLE = { wolf: [{}, { dy: 1, hy: 2, tail: .05 }, { dy: 2, hy: 3, tail: .09 }, { dy: 1, hy: 1, tail: .04 }], bear: [{}, { dy: 1, hy: 2 }, { dy: 2, hy: 4 }, { dy: 1, hy: 2 }], deer: [{}, { dy: 1, hy: 1 }, { dy: 1, hy: 3 }, { dy: 1, hy: 1 }] };
export const LIST = {
  wolf: [['bite', 'bite', 24], ['claw', 'claw', 18], ['slam', 'body', 14], ['howl', 'cry', 0], ['guard', 'guard', 0]],
  bear: [['bite', 'bite', 24], ['claw', 'claw', 24], ['slam', 'body', 20], ['roar', 'cry', 0], ['maul', 'special', 32], ['guard', 'guard', 0]],
  deer: [['bite', 'bite', 8], ['kick', 'hoof', 26], ['slam', 'body', 14], ['glare', 'eye', 0], ['antlers', 'special', 28], ['guard', 'guard', 0]],
};
