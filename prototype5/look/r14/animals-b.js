// The second set of animals, in the same shape as animals.js, plus the few parts only they have: hands, big claws, quills, a shell, humps.
export const COATS_B = { // dark to light
  hippo: ['#21161f', '#4b3540', '#775962', '#9d7a7e', '#c29a97', '#e9c4b4'],
  zebra: ['#17131c', '#3b3541', '#a9a2a3', '#d9d2ca', '#efe8dc', '#fffaf0'],
  porcupine: ['#17111a', '#33262b', '#503d3c', '#70574e', '#957a68', '#c4ab92'],
  quill: ['#17111a', '#35272b', '#5f4c49', '#a08e7e', '#e2d6be', '#fcf6e6'],
  opossum: ['#1d1a26', '#474452', '#73707c', '#9c99a0', '#c4c1c0', '#ece8e0'],
  opossumFace: ['#2a222c', '#8b7f88', '#c3b9b8', '#e6ded6', '#f6f0e6', '#fffdf6'],
  pinkTail: ['#3a1c2a', '#8a4e58', '#bd7c7c', '#dea298', '#f2c6b6', '#ffe4d6'],
  wombat: ['#201719', '#4b3835', '#74594c', '#9a7b64', '#bd9e80', '#dfc6a4'],
  gorilla: ['#0c0b13', '#1c1a26', '#2f2c3b', '#484553', '#8b8a95', '#c3c2c6'],
  gorillaFace: ['#0c0b13', '#1c1a26', '#2f2c3b', '#484553', '#67616e', '#8d8690'],
  giganto: ['#24110f', '#5a2718', '#8f4220', '#bd622a', '#de8a42', '#f5b970'],
  gigantoFace: ['#1c1218', '#3b2a30', '#5f4848', '#836660', '#a68a7c', '#ccb29c'],
  anteater: ['#17131a', '#352d33', '#5b4e4f', '#84746c', '#b0a08e', '#f0e6d0'],
  armadillo: ['#231a1e', '#55433f', '#86695a', '#b08f74', '#d2b492', '#f0dcba'],
  spider: ['#170f14', '#33201f', '#573529', '#7f5137', '#a87450', '#d0a076'],
  spiderFace: ['#2a181c', '#6b4541', '#a37462', '#cb9c80', '#e6c2a2', '#f8e0c4'],
  giraffe: ['#2a171a', '#7c4326', '#a9632f', '#e0b878', '#f1d49a', '#fcebc4'],
  camel: ['#2a1a1b', '#6b472f', '#9c6f43', '#c6965c', '#e0b97e', '#f5dcae'],
  camelWool: ['#20131a', '#4a2e27', '#704a35', '#946747', '#b5875d', '#d4ab7e'],
  hare: ['#2c3044', '#77809a', '#adb6c8', '#d8dee4', '#f0f2f0', '#ffffff'],
  sloth: ['#1f1416', '#4a3029', '#74503c', '#9c7350', '#c09a6c', '#e2c698'],
};
const at = (v, a, b) => v >= a && v < b, wave = y => Math.sin(y * .5) * .05;
const noise = (u, w) => { const k = Math.sin(u * 127.1 + w * 311.7) * 43758.5; return k - Math.floor(k); };
// Loose locks of hair: each narrow column is broken at its own heights.
const hair = (x, y, w, len) => { const u = Math.floor((x + y * .3) / w); return noise(u, Math.floor((y + noise(u, 3) * 40) / len)); };
// Patches on a loose grid: distance to the nearest centre against the next one leaves pale lines between them.
const patch = (x, y, cell, gap) => {
  const u = Math.floor(x / cell), w = Math.floor(y / cell); let a = 1e9, b = 1e9;
  for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const d = Math.hypot(x - (u + i + .2 + noise(u + i, w + k) * .6) * cell, y - (w + k + .2 + noise(w + k + 9, u + i) * .6) * cell); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return b - a > gap;
};
export const MARKS_B = {
  zebra: (x, y, v, t, n) => t < .02 ? (at((n * 2.4 + 9.3) % 1, 0, .42) ? 0 : v) : n < .72 && at((t * 7.5 + n * (.5 - t) * .9 + wave(y) + 9) % 1, .1, .5) ? 0 : v,
  zebraNeck: (x, y, v, t, n) => t < .1 ? (at((n * 2.3 + 9.2) % 1, 0, .45) ? 0 : v) : at((t * 4.6 + n * .16 + 9) % 1, .1, .52) ? 0 : v,
  zebraLeg: (x, y, v, t, n) => t < .03 ? (at((n * 2.4 + 9.3) % 1, 0, .4) ? 0 : v) : t < .92 && at((t * 7 + n * .1 + 9.75) % 1, 0, .42) ? 0 : v,
  zebraMane: (x, y, v, t) => at((t * 5.4) % 1, .1, .52) ? 0 : 4,
  grizzled: (x, y, v, t, n) => { const k = hair(x, y, 2, 5); return n < .5 && k > .84 ? Math.min(4, v + 1) : k < .1 ? Math.max(1, v - 1) : v; },
  bareTail: (x, y, v, t) => t < .16 ? 1 : at((t * 13) % 1, 0, .22) ? Math.max(1, v - 1) : v,
  silver: (x, y, v, t, n) => t < .74 - Math.max(0, n + .5) * .16 - noise(Math.floor((y + x * .45) / 3), 5) * .12 - noise(Math.floor((y + x * .45) / 1.5), 8) * .05 - (((x * 73) ^ (y * 151)) >> 2 & 7) * .025 && n < .12 + ((x * 3) % 5) * .05 ? (v > 2 ? (n < -.6 ? 5 : 4) : v + 1) : Math.min(v, 3),
  silverHip: (x, y, v, t, n) => t < .2 + (((x * 73) ^ (y * 151)) >> 2 & 7) * .012 && n < .5 ? (v > 2 ? (n < -.5 ? 5 : 4) : v + 1) : Math.min(v, 3),
  black: (x, y, v) => Math.min(v, 3),

  sleeve: (x, y, v, t) => t < .1 ? v : at(t, .7, .84) ? 1 : Math.min(5, v + 2), // pale arms with a black band above the wrist
  zebraTail: (x, y, v, t) => t < .9 && at((t * 5.5) % 1, .45, .95) ? 0 : v, // short bands down to the tuft
  strands: (x, y, v) => { const k = hair(x, y, 2, 11); return k < .24 ? Math.max(1, v - 1) : k > .9 ? Math.min(4, v + 1) : v; },
  shell: (x, y, v, t, n) => at(t, .3, .72) && at(((t - .3) * 16) % 1, 0, .26) ? 1 : n > .3 ? Math.max(1, v - 1) : (t < .3 || t > .72) && x % 4 === 0 && y % 3 === 0 ? Math.max(1, v - 1) : v,
  shellTail: (x, y, v, t) => at((t * 8) % 1, 0, .28) ? 1 : v,
  giraffe: (x, y, v, t, n) => n < .78 && patch(x, y, 9.5, 1.9) ? (v > 2 ? 2 : 1) : Math.max(v, 3),
  giraffeLeg: (x, y, v, t, n) => t < .8 && patch(x, y, 7.5, 1.7 + Math.max(0, t - .1) * 4.6) ? (v > 2 ? 2 : 1) : Math.max(v, 3),
};
export const BODIES_B = {
  hippo: { hip: [-31, -38, 20.5], mid: [-4, -36.5, 24], chest: [22, -39.5, 22], leg: 1.6, belly: .62, fur: 0, paw: 'pad', hindX: -32, foreX: 25, hock: [0, -10], seg: [12, 11, 13, 12], shin: 1.2, apart: 17, farTop: 2, edge: 0, reach: [1.5, .5] },
  zebra: { hip: [-29, -59, 15], mid: [-6, -57.5, 15.5], chest: [18, -60, 16.5], leg: .98, belly: 2, fur: 0, paw: 'hoof', whole: 1, hindX: -34, foreX: 20, hock: [-5, -22], seg: [22, 20, 23, 24], shin: .88 },
  porcupine: { hip: [-22, -24, 14], mid: [-4, -26, 14.5], chest: [15, -23, 11.5], leg: 1, belly: 2, fur: 1.4, paw: 'dog', reach: [1.35, .5], hindX: -23, foreX: 15, hock: [-3, -7], seg: [10, 9, 8, 8], apart: 17, farTop: 2, edge: 0, quills: 'quill' },
  opossum: { hip: [-23, -27, 12.5], mid: [-5, -28, 12.5], chest: [14, -26, 11.5], leg: .9, belly: 2, fur: 2.4, paw: 'dog', reach: [1.3, .55], hindX: -26, foreX: 15, hock: [-3, -9], seg: [12, 11, 10, 9], apart: 17, farTop: 2, edge: 0 },
  wombat: { under: 10, stretch: 1.25, hip: [-23, -27, 16.5], mid: [-4, -28, 17.5], chest: [15, -27, 16], leg: 1.2, belly: 2, fur: 3, paw: 'bear', reach: [1.3, .5], hindX: -26, foreX: 17, hock: [-2, -8], seg: [10, 9, 9, 8], edge: 0 },
  gorilla: { under: 14, hip: [-25, -41, 16], mid: [-4, -54, 20], chest: [18, -64, 24], leg: 1.4, belly: 2, fur: 1.8, paw: 'ape', hindX: -29, foreX: 25, hock: [-1, -11], seg: [15, 14, 27, 27], apart: 24, edge: 0, reach: [1.1, 1.1] },
  gigantopithecus: { under: 12, hip: [-26, -43, 18.5], mid: [-3, -55, 23], chest: [21, -65, 25], leg: 1.6, belly: 2, fur: 3.6, paw: 'ape', hindX: -30, foreX: 30, hock: [-1, -12], seg: [16, 15, 27, 27], apart: 18, edge: 0 },
  anteater: { hip: [-27, -41, 14], mid: [-4, -44, 14], chest: [19, -44, 14], flank: [[5, [[1.86, -0.29], [0.79, -0.61], [-0.21, -0.82], [-1.36, -1.0], [-2.21, -1.04], [-1.36, -0.5], [-0.64, 0.0], [-0.14, 0.5], [0.07, 1.29], [1.5, 1.43]]], [1, [[1.86, -0.04], [0.79, -0.39], [-0.21, -0.64], [-1.21, -0.84], [-1.93, -0.93], [-1.21, -0.57], [-0.5, -0.14], [0.0, 0.36], [0.29, 1.29], [1.5, 1.43]]]], leg: 1.05, belly: 2, fur: 2.2, paw: 'bear', hindX: -31, foreX: 21, hock: [-3, -12], seg: [16, 14, 15, 15] },
  armadillo: { hip: [-19, -21, 11.5], mid: [-2, -23, 12.5], chest: [15, -19, 10.5], leg: .85, belly: 2, fur: 0, paw: 'bear', reach: [1.35, .36], hindX: -19, foreX: 15, hock: [-2, -7], seg: [9, 8, 7, 7], edge: 0, shell: 5 },
  spidermonkey: { hip: [-19, -51, 9.5], mid: [-4, -54, 9], chest: [14, -57, 11.5], leg: .8, belly: .6, fur: 1, paw: 'hand', hindX: -27, foreX: 21, hock: [-1, -11], seg: [21, 21, 23, 23], apart: 15 },
  giraffe: { hip: [-24, -88, 14.5], mid: [-4, -96, 16], chest: [17, -105, 18], leg: 1, belly: 2, fur: 0, paw: 'hoof', hindX: -31, foreX: 21, hock: [-6, -36], seg: [31, 28, 45, 45], shin: .88, apart: 14 },
  camel: { evenBack: 2, hip: [-28, -65, 14], mid: [-4, -65, 14.5], chest: [19, -66, 16], leg: 1, belly: 2, fur: .8, paw: 'hoof', hindX: -34, foreX: 21, hock: [-5, -25], seg: [24, 23, 27, 27], shin: .92, humps: [[-20, -17, 12.5, -2.5], [10, -17.5, 11, 1.5]] },
  hare: { ankle: 1.55, evenBack: 2, flick: 2.1, hip: [-19, -29, 15], mid: [-3, -30, 13], chest: [13, -29, 11], leg: .9, belly: 2, fur: 1.8, paw: 'hare', kick: 1.45, reach: [1.3, .6], hindX: -14, foreX: 17, hock: [-12, -5], seg: [14, 14, 11, 11], edge: 0, apart: 10 },
  megatherium: { hip: [-24, -56, 29], mid: [1, -56, 23], chest: [21, -54, 17], leg: 1.85, belly: 2, fur: 3.4, paw: 'sloth', hindX: -28, foreX: 25, hock: [0, -14], seg: [20, 18, 21, 21], shin: 1.15, apart: 17, edge: 0 },
};
export const EYES_B = {
  dot: ['..KKKK....', '.KWWPK....', '.KWWPK....', '..KKKK....', '..........'],
  deep: ['.KKKKKK...', '.KKKKKKK..', '..KWAPK...', '...KKK....', '..........'],
  lash: ['.K........', '..KKKKK...', '.KKWAPK...', '...KWPK...', '....KK....'],
};
const pts = (P, k) => P.map(([x, y, ...r]) => [x * k, y * k, ...r]), planes = (L, k) => L.map(([t, P]) => [t, pts(P, k)]);
// Short locks of hair, each a thin wedge hanging back from where it grows.
const locks = (L, tone) => L.map(([x, y, n]) => [tone, [[x, y], [x + 1.5, y], [x - n * .18, y + n]]]);
const ape = { eye: [8, -4], eyeMap: 'deep', iris: ['#c07a34', '#7a4418'], neck: [19, 15],
  earShape: [[[-7, -3], [-9, -7], [-6, -10], [-3, -8], [-4, -2]], [[-6, -4], [-7, -7], [-5, -8]]],
  shape: [[-13, 4], [-14, -8], [-10, -18], [-3, -23], [4, -19], [9, -11], [14, -9], [15, -5], [15, -1], [20, 2], [23, 7], [20, 11], [13, 12], [8, 15], [0, 17], [-8, 16]],
  planes: [[4, [[-10, -18], [-3, -23], [4, -19], [7, -13], [0, -16]]], [1, [[4, -9], [9, -11], [14, -9], [15, -5], [15, -1], [20, 2], [23, 7], [20, 11], [13, 12], [7, 10], [3, 2]]], [3, [[5, -9], [9, -11], [14, -9], [15, -7], [9, -8]]], [2, [[12, 0], [15, 0], [20, 3], [22, 7], [19, 10], [12, 10], [9, 6]]], [3, [[14, 2], [18, 3], [20, 6], [15, 5]]]],
  nose: [[16, 0], [20, 2], [20, 4], [16, 3]], lip: [[22, 9], [18, 10], [12, 10], [8, 9]], fangs: [[18, 6, 3], [14, 2, 2], [11, 3, 2]], lipY: 10,
  jaw: { at: [2, 11], rest: .1, tone: 2, p: [[-4, -1], [8, 0], [17, -1], [19, 2], [16, 7], [7, 9], [-3, 7]], teeth: [[16, 5, 3]] } };
export const HEADS_B = {
  hippo: { lit: 1, coat: 'hide', neck: [21, 18.5], at: [43, -45.5], earGap: 6, eye: [5, -9], eyeMap: 'bead', iris: ['#8a5a34', '#54341f'], toothSize: 1.25,
    earShape: [[[-9, -11], [-12, -18], [-8, -23], [-2, -20], [-2, -12]], [[-8, -14], [-9, -18], [-6, -20], [-4, -14]]],
    shape: [[-15, -5], [-10, -13], [-1, -15], [3, -17], [9, -15], [14, -9], [22, -7], [31, -11], [39, -10], [44, -4], [45, 7], [40, 13], [30, 13], [20, 10], [11, 11], [3, 15], [-7, 16], [-15, 10]],
    planes: [[4, [[-15, -5], [-10, -13], [-1, -15], [3, -17], [9, -15], [14, -9], [22, -7], [31, -11], [39, -10], [41, -6], [31, -7], [20, -3], [8, -5], [-2, -6], [-10, -4]]], [2, [[-15, 3], [-2, 5], [12, 5], [22, 6], [30, 13], [20, 10], [11, 11], [3, 15], [-7, 16], [-15, 10]]], [4, [[31, 1], [41, 0], [44, 6], [40, 11], [31, 11]]]],
    headMark: [[1, [[25, 1], [26.4, 1], [26.4, 2.4], [25, 2.4]]], [1, [[29, 4], [30.4, 4], [30.4, 5.4], [29, 5.4]]], [1, [[34, 4], [35.4, 4], [35.4, 5.4], [34, 5.4]]]],
    nose: [[33, -9], [37, -8], [37, -6], [34, -6]], lip: [[44, 8], [39, 12], [30, 12], [20, 9], [13, 9]], fangs: [[38, 6, 4], [33, 2, 2], [30, 3, 3]], lipY: 11,
    jaw: { at: [4, 12], rest: .14, tone: 2, p: [[-5, -2], [10, 0], [24, -1], [34, -2], [37, 1], [36, 6], [27, 8], [10, 8], [-3, 6]], teeth: [[33, 8, 4]] } },
  zebra: { neck: [14.6, 8.4], flow: 1, slim: .92, at: [43, -95], earGap: 4, eye: [4, -4], eyeMap: 'bead', iris: ['#5a3a28', '#33211a'], flat: [26, 21], comb: { coat: 'zebra', r: 4.6, mark: 'zebraMane' },
    earShape: [[[-7, -8], [-9, -18], [-6, -23], [-2, -18], [0, -10]], [[-6, -10], [-7, -17], [-5, -19], [-3, -11]]], earPlanes: [[0, [[-9, -18], [-6, -23], [-2, -18]]]],
    shape: [[-10, -1], [-7, -10], [0, -12], [8, -9], [17, -5], [25, 0], [30, 4], [31, 9], [27, 12], [18, 10], [11, 11], [5, 14], [-4, 14], [-11, 7]],
    planes: [[2, [[-10, 3], [0, 6], [12, 6], [18, 10], [11, 11], [5, 14], [-4, 14], [-11, 7]]]],
    headMark: [[0, [[-9, -5], [-4, -5], [-3, -3], [-10, -2]]], [0, [[-10, 1], [-2, 1], [1, 3], [-10, 4]]], [0, [[-9, 7], [0, 6], [4, 8], [-7, 10]]], [0, [[1, -12], [4, -11], [5, -8], [3, -8]]], [0, [[7, -9], [10, -8], [11, -1], [9, 1], [9, -5]]], [0, [[13, -7], [15, -6], [16, 1], [14, 5], [14, -1]]], [0, [[7, 3], [9, 3], [9, 10], [6, 12]]], [1, [[21, -2], [25, 0], [30, 4], [31, 9], [27, 12], [20, 10], [19, 4]]]],
    nose: [[26, 3], [28, 4], [28, 6], [26, 5]], lip: [[30, 9], [25, 10], [18, 8], [13, 8]], fangs: [[25, 3, 2]], lipY: 10,
    jaw: { at: [4, 10], rest: .06, tone: 1, p: [[-3, 0], [9, 0], [21, -1], [23, 2], [19, 5], [9, 6], [-1, 5]], teeth: [[19, 2, 2]] } },
  porcupine: { inMouth: 1, chinLow: 1, coat: 'fur', neck: [11, 9.5], at: [28, -27], earGap: 5, eye: [6, -2], eyeMap: 'dot', iris: ['#33283c', '#1c1526'], flat: [16, 12],
    earShape: [[[-6, -4], [-8, -8], [-5, -10], [-2, -8], [-2, -4]], [[-5, -5], [-6, -7], [-4, -8]]],
    shape: [[-10, -2], [-8, -8], [-1, -10], [6, -9], [12, -7], [17, -5], [19, -1], [19, 4], [15, 6], [8, 6], [4, 9], [-4, 10], [-10, 6]],
    planes: [[4, [[-8, -8], [-1, -10], [6, -9], [12, -7], [9, -6], [0, -7]]], [2, [[-10, 1], [2, 3], [8, 6], [4, 9], [-4, 10], [-10, 6]]], [5, [[12, -3], [17, -3], [19, 0], [19, 4], [15, 6], [11, 4]]]], bristles: [[-8, -6, -9, -8, 1.4], [-5, -8, -9, -10, 1.4], [-2, -9, -8, -10, 1.4], [1, -9.5, -6, -9, 1.3], [-9, -3, -9, -5, 1.4]],
    nose: [[16, -6], [19, -5], [21, -2], [19, 0], [16, -2]], whiskers: [[13, 1], [15, 2], [12, 3]], lip: [[18, 3], [14, 5], [8, 5], [6, 6]], fangs: [[15, 3, 2]], lipY: 5,
    jaw: { at: [2, 7], rest: .06, tone: 2, p: [[-3, -1], [6, 0], [13, -1], [14, 1], [11, 3], [4, 4], [-2, 3]], teeth: [[12, 2, 2]] } },
  opossum: { tucked: 1, neck: [10, 8.5], at: [30, -31], earGap: 7.5, eye: [5, -2], eyeMap: 'glossy', iris: ['#33283c', '#1c1526'], toothEdge: 1, toothSize: .5, shut: .5,
    earShape: [[[-6, -7], [-9, -13], [-6, -17], [-1, -15], [1, -9]], [[-5, -9], [-6, -13], [-3, -14], [-1, -10]]], earPlanes: [[0, [[-6, -7], [-9, -13], [-6, -17], [-1, -15], [1, -9]]], [2, [[-5, -9], [-6.4, -13], [-4, -15], [-1.4, -10]]], [5, [[-7, -16], [-6, -17], [-2, -16], [-3, -15]]]],
    shape: [[-10, -1], [-7, -8], [0, -10], [6, -7], [14, -2], [22, 1], [24, 3], [21, 6], [13, 6], [7, 7], [2, 10], [-5, 10], [-10, 6]],
    planes: [[4, [[-7, -8], [0, -10], [6, -7], [14, -2], [22, 1], [12, 1], [2, -3]]], [2, [[-10, 3], [0, 5], [7, 7], [2, 10], [-5, 10], [-10, 6]]], [5, [[8, 0], [20, 2], [21, 5], [13, 5], [8, 4]]]], headMark: [[2, [[-6, -8], [0, -10], [3, -8], [0, -6], [-5, -5]]], [2, [[-10, -2.6], [-3, -2.4], [.5, -1.2], [-4, -1.2]]], [2, [[-10, .8], [-2, 1.4], [3.5, 3], [-3, 2.8]]], [2, [[-9, 4.4], [0, 4.8], [7, 5.8], [0, 6.2]]], [2, [[-8, 7.6], [-1, 7.4], [3, 8.2], [-2, 8.8]]]],
    nose: [[21, -1], [24, 1], [24, 4], [21, 3]], whiskers: [[15, 3], [17, 4], [13, 4]], lip: [[22, 5], [14, 6], [8, 6], [5, 8]], fangs: [[19, 5, 3], [15, 2, 2], [11, 3, 2]], lipY: 5,
    jaw: { at: [2, 8], rest: .1, tone: 3, p: [[-3, -1], [8, 0], [16, -1], [17, 1], [13, 3], [5, 4], [-1, 4]], teeth: [[14, 4, 2]] } },
  wombat: { inMouth: 1, coat: 'strands', neck: [15.5, 14], at: [31, -31], earGap: 9, eye: [7, -5], eyeMap: 'round', iris: ['#9a5c34', '#4a2c1c'], tucked: 1, shut: 3, flat: [14, 11], tongue: [[3, -2, 2], [9, -2, 1.8]],
    earShape: [[[-9, -10], [-11, -15], [-9, -19], [-5, -19], [-2, -16], [-2, -11]], [[-7, -11], [-8, -15], [-7, -17], [-4, -14]]],
    shape: [[-13, -2], [-11, -10], [-4, -15], [5, -15], [12, -11], [17, -6], [19, 0], [18, 6], [13, 7.8], [8, 8.6], [5, 11], [0, 14], [-7, 13], [-13, 7]],
    planes: [[4, [[-11, -10], [-4, -15], [5, -15], [12, -11], [8, -10], [-2, -11]]], [2, [[-13, 3], [-3, 8], [5, 8], [8, 8.6], [5, 11], [0, 14], [-7, 13], [-13, 7]]], [4, [[-3, 1], [4, 1], [6, 6], [0, 7]]], [5, [[10, 1], [15, 0], [19, 2], [18, 6], [13, 7.8], [8, 7]]]],
    nose: [[13, -6], [17, -6], [20, -3], [19, 1], [15, 0], [13, -3]], lip: [[18, 5], [14, 6.5], [10, 6], [7, 3.5]], fangs: [[15, 3, 2]], lipY: 6,
    jaw: { at: [2, 9], rest: .05, tone: 3, p: [[-3, -1], [7, 0], [12, -1], [14, 1], [11, 3], [4, 4], [-2, 3]], teeth: [[11, 2, 2]] } },
  gorilla: { ...ape, at: [43, -77], neck: [21, 17], eye: [9, -6], eyeMap: 'bead', iris: ['#c07a34', '#7a4418'], tucked: 1, shut: 3,
    earShape: [[[-6, -3], [-8, -6], [-6, -9], [-3, -8], [-3, -3]], [[-5, -5], [-6, -6], [-5, -7]]],
    shape: [[-13, 6], [-14, -6], [-12, -15], [-7, -21], [0, -22], [5, -18], [8, -13], [12, -12], [15, -9], [14, -6], [16, -2], [19, 1], [21, 5], [20.5, 10], [17, 12.5], [10, 13], [5, 16], [-3, 18], [-10, 16]],
    planes: [[4, [[-11, -16], [-7, -21], [0, -22], [5, -18], [3, -17], [-3, -19], [-8, -16]]], [2, [[-13, 6], [-4, 7], [2, 10], [5, 16], [-3, 18], [-10, 16]]], [2, [[5, -10], [9, -12], [15, -9], [14, -6], [16, -2], [19, 1], [21, 5], [20.5, 10], [17, 12.5], [10, 13], [6, 9], [4, 2]]],
      [4, [[5, -11], [9, -13], [12, -12], [15, -9], [11, -9.5], [6, -8.5]]], [3, [[9, 2], [14, 0], [19, 2], [21, 5], [20, 9], [12, 9], [8, 6]]], [4, [[14, -4], [16, -2], [19, 1], [16, 0]]]],
    nose: [[15.5, 0], [19, 1], [21, 4], [18, 4.5], [15.5, 3]], lip: [[20.5, 8], [16, 9.5], [11, 9], [7, 7]], fangs: [[17, 6, 3], [14, 2, 2], [11, 3, 2]], lipY: 10, toothSize: .6, gum: 8 },
  gigantopithecus: { ...ape, beardAt: [[9, 7, 6], [8, 16, 5], [4, 26, 1]], at: [48, -80], neck: [22, 17], tucked: 1, toothSize: .62, toothWide: 1.6, gum: 12, iris: ['#e0a040', '#8a5418'],
    shape: [[-15, 5], [-16, -7], [-11, -17], [-2, -21], [6, -17], [10, -11], [15, -9], [17, -5], [16, 0], [22, 3], [26, 9], [23, 14], [14, 15], [9, 19], [0, 21], [-10, 19]],
    planes: [[4, [[-11, -17], [-2, -21], [6, -17], [8, -13], [0, -15]]], [2, [[-15, 9], [-6, 13], [2, 16], [9, 19], [0, 21], [-10, 19]]], ...locks([[-10, -15, 13], [-3, -18, 14], [3, -17, 7], [-13, -4, 12], [-7, 1, 13], [-11, 9, 9], [-3, 13, 7]], 2), ...locks([[-7, -13, 12], [0, -18, 9], [-10, 1, 12], [-7, 13, 6]], 4)],
    skinHair: 2.2, skin: ['gigantoFace', [ // bare and wrinkled, with a heavy brow, a cheek pad, bags under the eyes and a creased muzzle
      [2, [[2, -12], [8, -13], [15, -9], [17, -5], [16, 0], [22, 3], [26, 9], [23, 14], [14, 15], [6, 15], [-1, 12], [-4, 4], [-2, -6]]],
      [3, [[-2, -4], [2, -7], [5, -3], [6, 4], [5, 11], [1, 11], [-3, 4]]], [2, [[-1, -1], [1, -2], [.6, 1], [-1, 1.6]]], [2, [[2.4, 5], [4.4, 4.4], [4, 7.4], [2.6, 7.6]]], [4, [[2, -4.6], [3.6, -2.4], [3.4, .4], [2, -1]]], // the cheek pad
      [4, [[3, -11], [8, -12.5], [15, -9], [16, -7], [9, -8.6], [4, -8.5]]], [1, [[4, -8.2], [9, -8.2], [15.5, -6.4], [9, -6.8]]], [2, [[6, -11], [7, -11], [7.4, -9], [6.4, -9]]], [2, [[10, -10.4], [11, -10.4], [11.4, -8.6], [10.4, -8.6]]], // brow and its folds
      [1, [[7, -1.4], [12, -1], [13, .2], [8, -.2]]], [3, [[8, .4], [13, .8], [12, 2], [8, 1.6]]], // eye bags
      [3, [[11, 3], [16, 1], [22, 4], [25, 9], [22, 13], [12, 13], [8, 9]]], [4, [[15, 3], [20, 4], [23, 8], [16, 6.5]]], // muzzle
      [1, [[7.4, 4], [8.6, 4], [9, 8], [11, 12], [9.6, 12.2], [7.6, 8.6]]], [2, [[12, 7], [16, 8], [16, 9], [12, 8]]], [2, [[13, 9.6], [18, 10.4], [18, 11.3], [13, 10.6]]], [2, [[19, 8.6], [22, 9.6], [22, 10.5], [19, 9.6]]], [4, [[10, 5], [12, 4], [12, 5.4], [10, 6.4]]]]],
    nose: [[17, 1], [22, 3], [22, 5], [17, 4]], lip: [[25, 11], [20, 13], [13, 13], [8, 12]], fangs: [[20, 7, 4], [16, 2, 2], [12, 3, 3]], lipY: 13,
    jaw: { at: [1, 14], rest: .1, tone: 2, p: [[-6, -1], [8, 0], [20, -2], [23, 2], [20, 9], [9, 13], [-4, 10]], teeth: [[19, 7, 4]] } },
  anteater: { neck: [12, 8], at: [38, -46], earGap: 4, eye: [2, -2], eyeMap: 'dot', iris: ['#33283c', '#1c1526'], flat: [], tongue: [[13, 4, 1.6], [22, 8, 1.5], [33, 8, 1.3], [43, 3, 1.2], [49, 6, .7]],
    earFront: 1, earShape: [[[-7, -1], [-11, -7], [-10, -12], [-6, -13], [-2, -9], [-2, -2]], [[-7, -4], [-9, -8], [-8, -10], [-6, -10], [-4, -7], [-5, -4]]],
    shape: [[-10, -2], [-6, -7], [1, -8], [9, -6], [20, -1], [31, 5], [40, 11], [42, 14], [39, 15], [29, 12], [18, 8], [8, 7], [1, 9], [-8, 7]],
    planes: [[4, [[-6, -7], [1, -8], [9, -6], [20, -1], [31, 5], [40, 11], [30, 7], [18, 2], [5, -4]]], [2, [[-10, 3], [2, 4], [18, 6], [29, 10], [39, 15], [29, 12], [18, 8], [8, 7], [1, 9], [-8, 7]]]],
    nose: [[38, 10], [41, 11], [42, 14], [39, 13]], lip: [[40, 14], [35, 13], [29, 11]], fangs: [[36, 2, 2]], lipY: 12,
    jaw: { at: [22, 9], rest: .03, tone: 2, p: [[-4, -1], [6, 2], [14, 5], [15, 7], [11, 7.5], [3, 5], [-4, 2]], teeth: [[12, 2, 2]] } },
  armadillo: { inMouth: 1, tongue: [[2, -1.5, 1.6], [12, -1.5, 1]], neck: [8.5, 7], at: [31, -25], earGap: 3, eye: [3, -2], eyeMap: 'dot', iris: ['#33283c', '#1c1526'], flat: [17, 13],
    earShape: [[[-6, -6], [-10, -13], [-8, -18], [-4, -16], [-1, -7]], [[-6, -8], [-8, -13], [-7, -15], [-3, -9]]],
    shape: [[-9, -1], [-6, -8], [1, -9], [8, -6], [16, -1], [23, 4], [24, 7], [20, 8], [12, 7], [5, 8], [-3, 9], [-9, 6]],
    planes: [[4, [[-6, -8], [1, -9], [8, -6], [14, -2], [6, -3], [-2, -5]]], [2, [[-9, 3], [2, 4], [12, 5], [20, 8], [12, 7], [5, 8], [-3, 9], [-9, 6]]], [1, [[-6, -3], [0, -3.5], [0, -2.5], [-6, -2]]]], headMark: [[-4, 1], [-1, 3], [-6, 4], [2, -6.4], [6, -5], [4.4, 3], [-3, 6], [8, -2.4], [1.4, 5.4]].map(([x, y]) => [2, [[x, y], [x + 1.1, y], [x + 1.1, y + 1.1], [x, y + 1.1]]]), // a few of the shell's dots
    nose: [[21, 2], [24, 4], [24, 6], [21, 5]], lip: [[23, 7], [18, 7], [11, 6]], fangs: [[18, 2, 2]], lipY: 7,
    jaw: { at: [3, 7], rest: .05, tone: 2, p: [[-3, -1], [8, 0], [16, 0], [17, 1], [12, 3], [4, 3], [-2, 3]], teeth: [[14, 2, 2]] } },
  spidermonkey: { lifts: .25, nod: [.06, .4, .1, 6], tongue: [[2, -1.5, 1.6], [8, -1.5, 1.2]], neck: [8.5, 7], at: [29, -74], earGap: 5, eye: [4, -2], eyeMap: 'glossy', iris: ['#33283c', '#1c1526'], tucked: 1, gum: 4, toothSize: .55, toothEdge: 1,
    earShape: [[[-6, 0], [-8, -4], [-5, -6], [-3, -4], [-3, 1]], [[-5, -1], [-6, -3], [-5, -4]]],
    shape: [[-10, 1], [-10, -6], [-6, -12], [1, -14], [7, -10], [9, -5], [11, 0], [15, 3], [15, 7], [10, 9], [4, 10], [-4, 10]],
    planes: [[2, [[-10, 1], [-10, -6], [-6, -12], [1, -14], [7, -10], [8, -7], [2, -7], [-1, -3], [-2, 4], [0, 10], [-4, 10]]], [5, [[9, 0], [14, 3], [14, 6], [10, 8], [7, 5]]]],
    nose: [[11, 1], [14, 2], [14, 4], [12, 3]], lip: [[14, 7], [10, 8], [6, 7]], fangs: [[12, 5, 3], [10, 2, 2], [8, 3, 2]], lipY: 7,
    jaw: { at: [1, 8], rest: .08, tone: 3, p: [[-3, -1], [5, 0], [11, -1], [12, 1], [9, 4], [3, 4], [-2, 3]], teeth: [[9, 4, 3]] } },
  giraffe: { neck: [15.5, 7.2], flow: 1, at: [54, -178], earGap: 5, eye: [3, -4], eyeMap: 'lash', iris: ['#4a3026', '#2a1a18'], flat: [27, 22], comb: { coat: 'giraffe', r: 3, mark: 'black' },
    earShape: [[[-7, -6], [-18, -9], [-21, -6], [-16, -2], [-7, -1]], [[-9, -5], [-16, -7], [-17, -6], [-13, -3]]],
    shape: [[-10, -1], [-8, -10], [0, -13], [8, -10], [17, -5], [26, -1], [31, 4], [31, 9], [26, 11], [17, 8], [10, 9], [4, 12], [-5, 13], [-11, 7]],
    planes: [[4, [[-8, -10], [0, -13], [8, -10], [17, -5], [26, -1], [16, -1], [3, -7]]], [3, [[-10, 2], [0, 4], [12, 4], [17, 8], [10, 9], [4, 12], [-5, 13], [-11, 7]]], [5, [[20, 2], [28, 3], [31, 7], [26, 11], [18, 8]]]],
    headMark: [[2, [[-8, -4], [-4, -6], [-1, -2], [-5, 1], [-9, 1]]], [2, [[-6, 4], [-1, 3], [1, 7], [-4, 10], [-8, 7]]], [2, [[4, 2], [8, 2], [9, 5], [5, 7]]], [2, [[10, -5], [14, -4], [13, -1], [10, -2]]]],
    nose: [[27, 1], [30, 4], [29, 5], [26, 3]], lip: [[31, 8], [26, 10], [17, 8], [12, 8]], fangs: [[26, 3, 2]], lipY: 9,
    jaw: { at: [3, 9], rest: .06, tone: 3, p: [[-3, 0], [9, 0], [22, -1], [24, 1], [20, 4], [9, 5], [-1, 5]], teeth: [[20, 2, 2]] },
    horns: [{ ramp: 'giraffe', shift: [6, 0], tubes: [[[-3, -10, 2.4], [-5, -17, 2.2], [-5.5, -19, 2.8]]] }] },
  camel: { neck: [14.5, 9], flow: 1, at: [61, -90], bow: [9, 27], earGap: 5, eye: [4, -5], eyeMap: 'sleepy', iris: ['#4a3026', '#2a1a18'], flat: [25, 20],
    earShape: [[[-8, -7], [-14, -12], [-15, -16], [-10, -15], [-3, -10]], [[-8, -9], [-12, -13], [-10, -13], [-5, -10]]],
    shape: [[-10, -2], [-7, -10], [0, -12], [7, -10], [15, -7], [23, -5], [28, -1], [30, 4], [28, 9], [22, 9], [16, 6], [9, 7], [3, 11], [-5, 12], [-11, 6]],
    planes: [[4, [[-7, -10], [0, -12], [7, -10], [15, -7], [23, -5], [27, -2], [15, -3], [3, -7]]], [2, [[-10, 2], [0, 4], [12, 3], [16, 6], [9, 7], [3, 11], [-5, 12], [-11, 6]]], [4, [[20, 0], [27, 1], [28, 5], [25, 8], [20, 6]]]],
    nose: [[24, -4], [27, -2], [27, 0], [24, -2]], lip: [[29, 6], [24, 7], [16, 5], [11, 6]], fangs: [[24, 3, 2]], lipY: 7,
    jaw: { at: [3, 8], rest: .06, tone: 3, p: [[-3, 0], [9, -1], [20, -1], [23, 2], [21, 6], [14, 5], [6, 5], [-1, 5]], teeth: [[19, 2, 2]] } },
  hare: { inMouth: 1, tongue: [[2, -1.5, 1.6], [8, -1.5, 1.2]], neck: [9.5, 8], at: [27, -46], earGap: 9, eye: [4, -3], eyeMap: 'glossy', iris: ['#33283c', '#1c1526'], flat: [14, 10],
    earShape: [[[-7, -6], [-13, -22], [-14, -33], [-11, -39], [-7, -35], [-3, -22], [0, -8]], [[-6, -10], [-10, -22], [-11, -32], [-8, -31], [-5, -22], [-3, -10]]], earTone: 2, earPlanes: [[0, [[-14, -31], [-14, -33], [-11, -39], [-7, -35], [-6.5, -31], [-10, -33]]]],
    shape: [[-9, -1], [-7, -8], [0, -11], [7, -9], [13, -5], [17, -1], [17, 3], [13, 6], [7, 6], [3, 9], [-4, 10], [-9, 6]],
    planes: [[4, [[-7, -8], [0, -11], [7, -9], [13, -5], [7, -5], [0, -7]]], [2, [[-9, 3], [1, 5], [7, 6], [3, 9], [-4, 10], [-9, 6]]], [5, [[8, 0], [15, 0], [16, 3], [13, 5], [8, 4]]]],
    nose: [[14, -4], [17, -2], [17, 0], [15, -1]], whiskers: [[12, 2], [14, 3], [11, 4]], lip: [[16, 3], [13, 5], [8, 5]], fangs: [[13, 3, 2]], lipY: 5,
    jaw: { at: [2, 7], rest: .06, tone: 3, p: [[-3, -1], [5, 0], [11, -1], [12, 1], [9, 3], [3, 4], [-2, 3]], teeth: [[10, 2, 2]] } },
  megatherium: { inMouth: 1, coat: 'strands', neck: [14, 9.6], flow: 1, at: [51, -76], earGap: 5, eye: [4, -3.6], eyeMap: 'bead', iris: ['#6b4a2c', '#3e2a1c'], flat: [20, 16],
    earShape: [[[-6.7, -5], [-8.4, -9.2], [-5.9, -11.8], [-2.5, -10.1], [-2.5, -5]], [[-5.9, -5.9], [-6.7, -8.4], [-5, -10.1], [-3.4, -6.7]]],
    shape: [[-11.8, 2.5], [-10.9, -5], [-6.7, -10.1], [0, -12.6], [6.7, -10.9], [11.2, -7.5], [16.6, -5.6], [21.3, -2.8], [23.3, 2.8], [21.3, 8.5], [15.2, 9.4], [9.9, 10.3], [4.2, 13.4], [-3.4, 15.1], [-10.1, 10.9]],
    planes: [[4, [[-6.7, -10.1], [0, -12.6], [6.7, -10.9], [11.2, -7.5], [5, -7.6], [-2.5, -8.4]]], [2, [[-11.8, 4.2], [-3.4, 7.6], [5, 7.6], [9.9, 10.3], [4.2, 13.4], [-3.4, 15.1], [-10.1, 10.9]]], [4, [[1.7, -7.6], [8.4, -8.5], [12.6, -5.6], [16.6, -3.8], [15.9, 4.7], [9.9, 7.5], [2.5, 5], [-0.8, -0.8]]], [5, [[3.4, -7.2], [8.4, -8.1], [11.9, -5.6], [7.6, -5.6], [3.4, -5.5]]], [1, [[-2.5, 0], [1.7, -4.5], [7.6, -5.1], [9.2, -1.9], [5, 0.3], [0.8, 2.5]]], [3, [[14.6, -3.8], [19.3, -2.8], [22.6, 1.9], [20.6, 7.5], [14.6, 8.5], [12.6, 2.8]]], [4, [[15.9, -1.9], [19.9, -0.9], [21.3, 2.8], [16.6, 2.8]]], ...locks([[-10.1, -5, 8], [-7.6, -7.6, 8], [-4.2, -9.2, 7], [-9.2, 2.5, 8], [-5.9, 4.2, 8], [-2.5, 6.7, 7], [0.8, 7.6, 6], [-6.7, -1.7, 7]], 2), ...locks([[-8.4, -6.7, 7], [-5, -8.4, 6], [-7.6, 3.4, 7], [-4.2, 5, 7], [-0.8, 6.7, 6]], 4)],
    nose: [[18.6, -4.7], [21.3, -2.8], [22.6, 0], [20.6, 0.9], [19.3, -0.9]], wrinkles: [[12.6, 0]], lip: [[22, 5.6], [19.3, 7.5], [14.6, 7.5], [9.9, 6.6]], fangs: [[18.6, 2.8, 2]], lipY: 7.4,
    jaw: { at: [2.5, 8.4], rest: .06, tone: 2, p: [[-2.5, -0.8], [7.6, 0], [15.9, -0.9], [17.9, 0.9], [15.2, 4.7], [7.6, 6.6], [-1.7, 4.2]], teeth: [[14.6, 1.9, 2]] } },
};
export const ANIMALS_B = {
  hippo: { name: 'hippo', body: 'hippo', head: 'hippo', tailShape: [[4, 2, 3], [-2, 9, 2.4, 0, -6], [-4, 17, 2.6, 2, -12]], coat: 'hippo', legMark: 'creases', size: 1.5 },
  zebra: { name: 'zebra', body: 'zebra', head: 'zebra', tail: 'cord', coat: 'zebra', mane: 'gorilla', mark: 'zebra', neckMark: 'zebraNeck', legMark: 'zebraLeg', tailMark: 'zebraTail', size: 1.05 },
  porcupine: { name: 'porcupine', body: 'porcupine', head: 'porcupine', tailShape: [], coat: 'porcupine', size: 1.05 },
  opossum: { name: 'opossum', body: 'opossum', head: 'opossum', tailShape: [[3, 2, 3.4], [-12, 6, 2.6, 0, -8], [-26, 14, 2.1, 0, -16], [-38, 11, 1.8, 4, -24], [-42, 1, 1.5, 6, -26], [-36, -4, 1.2, 6, -26]], tailCoat: 'pinkTail', tailMark: 'bareTail', coat: 'opossum', face: 'opossumFace', legMark: 'black', mark: 'grizzled', size: 1 },
  wombat: { name: 'wombat', body: 'wombat', head: 'wombat', tailShape: [], mark: 'strands', neckMark: 'strands', coat: 'wombat', size: .98 },
  gorilla: { name: 'gorilla', body: 'gorilla', head: 'gorilla', tailShape: [], coat: 'gorilla', face: 'gorillaFace', mark: 'silver', neckMark: 'black', legMark: 'black', hindMark: 'silverHip', size: 1.22 },
  gigantopithecus: { name: 'Gigantopithecus', body: 'gigantopithecus', head: 'gigantopithecus', tailShape: [], coat: 'giganto', pawCoat: 'gigantoFace', beard: 'giganto', mark: 'strands', neckMark: 'strands', legMark: 'strands', size: 1.62 },
  anteater: { name: 'anteater', body: 'anteater', head: 'anteater', tailShape: [[6, 3, 11], [-12, 2, 12.4, 0, -6], [-30, 7, 15, 0, -14], [-46, 16, 13, 2, -24], [-57, 27, 3, 4, -34]], tailFur: 6, tailMark: 'strands', mark: 'strands', neckMark: 'strands', legMark: 'sleeve', hindMark: 'strands', coat: 'anteater' },
  armadillo: { name: 'armadillo', body: 'armadillo', head: 'armadillo', tailShape: [[3, 4, 5], [-9, 10, 3.6, 0, -6], [-20, 16, 2.4, 0, -14], [-30, 18, 1, 3, -20]], tailMark: 'shellTail', coat: 'armadillo', size: 1.1 },
  spidermonkey: { name: 'spider monkey', body: 'spidermonkey', head: 'spidermonkey', tailShape: [[3, 0, 3.6], [-13, 2, 3.2, 0, -4], [-27, -10, 3, 0, -6], [-32, -30, 2.8, 4, -4], [-22, -46, 2.6, 6], [-9, -44, 2.4, 6], [-7, -33, 2.2, 6], [-15, -30, 1.8, 6]], coat: 'spider', face: 'spiderFace', legMark: 'black', size: .98 },
  giraffe: { name: 'giraffe', body: 'giraffe', head: 'giraffe', tail: 'cord', coat: 'giraffe', mane: 'gorilla', mark: 'giraffe', neckMark: 'giraffe', legMark: 'giraffeLeg', size: 1.2 },
  camel: { name: 'camel', body: 'camel', head: 'camel', tail: 'cord', coat: 'camel', mane: 'camelWool', size: 1.22 },
  hare: { name: 'Arctic hare', body: 'hare', head: 'hare', tail: 'stub', coat: 'hare', size: .95 },
  megatherium: { name: 'Megatherium', body: 'megatherium', head: 'megatherium', tailShape: [[14, 10, 20], [-4, 24, 15, 0, -4], [-18, 37, 10, 0, -10], [-32, 46, 4.5, 2, -16]], tailFur: 3, tailMark: 'strands', coat: 'sloth', mark: 'strands', neckMark: 'strands', size: 1.58 },
};

// ---- parts only these animals have. Each draws with the kit that beast.js hands over. ----
const curve = (x, y, dx, dy, w, n = 16) => { const P = [], Q = []; for (let q = 0; q <= n; q++) { const u = q / n, X = x + dx * u, Y = y + dy * u * u, h = w / 2 * (1 - u) ** .7; P.push([X - h * .3, Y - h]); Q.unshift([X + h * .3, Y + h]); } return [...P, ...Q]; };
// Feet: `arm` makes the front legs thicker than the hind ones.
// A foot in the coat of its leg: the light of the leg runs on down in ragged locks, and the same hair lies over it. It moves with the foot.
const furred = (T, { zx, zy, wide: W, leg }, F) => {
  const X0 = Math.round(zx(F[0])), Y0 = Math.round(zy(F[1])), row = Math.round(zy(F[1] - 13)) * W, lit = x => { for (let d = 0; d < 14; d++) for (const s of [1, -1]) if (leg[row + x + d * s] > 0) return leg[row + x + d * s]; return 2; };
  for (let i = 0; i < T.length; i++) { if (T[i] < 1) continue; const x = i % W, y = (i - x) / W - Y0, u = x - X0, v = leg ? Math.min(3, lit(x + [3, -2, 1, 4, -3, 0, 2][(((y >> 1) % 7) + 7) % 7])) : T[i]; T[i] = Math.min(4, MARKS_B.strands(u + 400, y + 400, v)); }
};
export const PAWS_B = {
  ape: { arm: 1.35, draw({ out, poly, blank, coat }, F, far, striking, front) {
    const f = P => P.map(([x, y]) => [F[0] + x, F[1] + y]), T = blank();
    if (front) { // knuckles on the ground
      poly(T, f([[-7, 0], [-8, -6], [-5, -11], [5, -11], [9, -8], [10, -3], [8, 0]]), 2); poly(T, f([[-5, -10], [5, -11], [9, -8], [8, -6], [-4, -7]]), 3);
      for (const x of [-4, 0, 4]) { poly(T, f([[x - .8, -5.4], [x + 2.8, -5.4], [x + 2.8, -3], [x - .8, -3]]), 3); poly(T, f([[x + 2.9, -5], [x + 3.9, -5], [x + 3.9, 0], [x + 2.9, 0]]), 0); }
      poly(T, f([[-7, -2.6], [8, -2.6], [8, -1.8], [-7, -1.8]]), 1);
    } else { poly(T, f([[-8, 0], [-8, -5], [-4, -9], [4, -8], [11, -5], [14, -2], [14, 0]]), 2); poly(T, f([[-3, -8], [4, -8], [11, -5], [5, -5]]), 3); for (const x of [6, 10]) poly(T, f([[x, -4], [x + 1.1, -4], [x + 1.1, 0], [x, 0]]), 0); }
    out.stamp(T, coat, { far });
  } },
  hand: { draw({ out, poly, blank, coat }, F, far, striking) { // long fingers, laid flat or hooked to strike
    const f = P => P.map(([x, y]) => [F[0] + x, F[1] + y]);
    if (striking) for (const y of [-7, -4, -1]) out.stamp(poly(blank(), f([[0, y - 1], [8, y - 1], [12, y + 1], [12, y + 4], [10, y + 3], [7, y + 1.4], [0, y + 1.4]]), 3), coat, { far, edge: 0 });
    else { const T = poly(poly(blank(), f([[-5, 0], [-5, -4], [-1, -6], [6, -5], [12, -2], [13, 0]]), 2), f([[-3, -5], [-1, -6], [6, -5], [10, -3], [3, -3]]), 3); for (const x of [4, 8]) poly(T, f([[x, -3], [x + 1.1, -3], [x + 1.1, 0], [x, 0]]), 0); out.stamp(T, coat, { far }); }
  } },
  hare: { arm: .8, draw({ out, poly, blank, coat, raised }, F, far, striking, front) { // short in front, a long flat foot behind
    const f = P => P.map(([x, y]) => [F[0] + x, F[1] + y]), T = blank();
    if (front) { poly(T, f([[-3, 0], [-3, -5], [2, -6], [6, -4], [8, -2], [8, 0]]), 3); poly(T, f([[4, -3], [5, -3], [5, 0], [4, 0]]), 1); }
    else { poly(T, f([[-15, 0], [-16, -5], [-12, -9], [-3, -7], [5, -6], [10, -3], [11, 0]]), 3); poly(T, f([[-12, -8], [-3, -7], [5, -6], [9, -4], [-4, -4]]), 4); for (const x of [4, 7]) poly(T, f([[x, -3], [x + 1.1, -3], [x + 1.1, 0], [x, 0]]), 1); }
    out.stamp(T, coat, { far, join: raised ? i => (out.t[i] >= 0 ? 1 : 0) : null }); // a kicking foot runs into its leg
  } },
  sloth: { arm: .88, draw({ out, poly, blank, above, zx, zy, wide, leg, coat, bare }, F, far, striking, front) { // claws as long as the foot in front, short ones behind; they grow out of its low front end
    const f = P => P.map(([x, y]) => [F[0] + x, F[1] + y]), air = front && striking, roots = blank();
    const [n, d, w] = front ? air ? [19, 11, 5] : [18, 6.4, 4.2] : [10, 3.2, 3.4];
    // The toe on the far side first, the near one last, so each claw lies over the one behind it.
    if (!bare) for (const [x, y] of front ? air ? [[6, -9], [6.5, -5.6], [5, -2.4]] : [[7, -7.4], [4.5, -5.6], [1.5, -3.8]] : [[7.5, -4], [4, -2.8]]) {
      const bone = blank(); poly(bone, f(curve(x, y, n, d, w)), 3); poly(bone, f(curve(x + 1, y - .4, n - 3, d - 1.4, w * .42)), 5); poly(roots, f(curve(x, y, n, d, w)), 1);
      out.stamp(air ? bone : above(bone, F[1]), 'bone', { far: far * 2, line: false });
    }
    // The foot is the end of the leg: it slopes down to the toes, and its hair hangs over the roots of the claws. No line where it meets either.
    const toes = front ? air ? [[9, -10], [11.5, -7.6], [8.6, -7], [11.6, -4.4], [8.4, -3.8], [9.6, -.8], [6, 0]] : [[8, -8.4], [11, -5.4], [7.8, -5.4], [8.6, -3], [5.2, -3.2], [5.4, 0]] : [[7.6, -6.6], [11.4, -3.4], [8, -3], [7.4, 0]];
    const T = poly(blank(), f([[front ? -7 : -9, 0], [-9, -5], [-7, -11], [3, -12], ...toes]), 2);
    poly(T, f([[-4, -11], [3, -12], [toes[0][0], toes[0][1]], [toes[1][0] - 1.5, toes[1][1]], [3, -8]]), 3);
    if (air) poly(T, f([[-8, -2], [-3, -1.2], [2, -2], [6, -1.2], [9.4, -1.6], [6, 0], [-7, 0]]), 1);
    furred(T, { zx, zy, wide, leg: air ? null : leg }, F);
    out.stamp(T, coat, { far, join: (i, x) => (roots[i] >= 0 || (air ? out.own?.[i] >= 0 : x < zx(F[0] + 3)) ? 1 : 0) });
  } },
};
// The bands of a stink bomb's quill, from the skin up: dark and cream like any porcupine's, and only the point is wet and green. From, to, half as wide at each, tone.
export const DIPPED = [[0, 1.03, 2.1, 1.2, 0], [0, .3, 1.1, 1.1, 1], [.3, .5, 1.1, 1.1, 4], [.5, .64, 1.1, 1, 1], [.64, .84, 1, .9, 4], [.84, 1.03, 1, .7, 5]];
// Long banded quills in rows, the longest at the back, fanned from low behind the rump to upright at the shoulders.
export function quills({ out, poly, blank, back, g, D, nape }, coat) {
  const dipped = coat === 'reekquill', long = (g.look?.has?.includes('spines') ? 1.95 : 1) * (dipped ? 1.14 : 1); // spikes on a porcupine: every quill just gets really long
  for (const [n, len, sink, off] of [[17, 36, 5, 0], [12, 24, 9, .03], [9, 15, 14, .01]]) {
    const T = blank();
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), [x, y0] = back(Math.min(.96, u * .94 + off)), a = (-168 + 78 * u + ((i * 37) % 9 - 4)) * Math.PI / 180, l = len * (.8 + .3 * Math.sin(Math.min(1, u * 1.05) * Math.PI * .92)) * (u > .75 ? 1 - (u - .75) * 1.7 : 1) * long + (i * 53) % 5 * long, y = y0 + sink * (1 - u * .3), c = Math.cos(a), s = Math.sin(a);
      const bit = (p, q, w0, w1, t) => poly(T, [[x + c * l * p - s * w0, y + s * l * p + c * w0], [x + c * l * q - s * w1, y + s * l * q + c * w1], [x + c * l * q + s * w1, y + s * l * q - c * w1], [x + c * l * p + s * w0, y + s * l * p - c * w0]], t);
      if (dipped) { for (const [p, q, w0, w1, t] of len > 20 ? DIPPED : DIPPED.slice(0, 5)) bit(p, q, w0, w1, t); continue; }
      bit(0, 1, 2.1, 1.1, 0); bit(0, .5, 1.1, 1.1, len > 30 ? 2 : 1); if (len > 30) bit(.4, .58, 1.1, 1, 4); bit(.58, .74, 1, .9, 1); bit(.74, 1.02, .9, .5, len > 20 ? 5 : 4);
    }
    out.stamp(T, coat, { line: false });
  }
  if (dipped) return;
  const [x0, y0] = back(.93), [hx, hy] = nape(), x1 = hx + Math.min(...D.shape.map(v => v[0])) * .4, y1 = hy + Math.min(...D.shape.map(v => v[1])) * .75, n = Math.max(0, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2.6)), T = blank(); // and on down the neck to the head, shorter and shorter, so they never end in a wall
  for (let i = 1; i <= n; i++) {
    const u = i / (n + 1), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + 3 - Math.sin(u * Math.PI) * 2, a = (-94 - 24 * u + (i * 37) % 9 - 4) * Math.PI / 180, l = (19 - 9 * u + (i * 53) % 4) * long, c = Math.cos(a), s = Math.sin(a);
    const bit = (p, q, w0, w1, t) => poly(T, [[x + c * l * p - s * w0, y + s * l * p + c * w0], [x + c * l * q - s * w1, y + s * l * q + c * w1], [x + c * l * q + s * w1, y + s * l * q - c * w1], [x + c * l * p + s * w0, y + s * l * p - c * w0]], t);
    bit(0, 1, 2, 1.1, 0); bit(0, .55, 1.1, 1, 1); bit(.55, 1.02, .9, .5, 5);
  }
  out.stamp(T, coat, { line: false });
}
// A domed shell over the back: the body's own curve, swollen and cut off along a rim.
export function shell({ out, tube, b, B, zx }, coat, mark) {
  const P = [B.hip, B.mid, B.chest].map(([x, y, r], i) => [...b(x + (i - 1) * 3, y - 2), r + B.shell - (i === 2 ? 1 : 0)]);
  const T = tube(P, { hatch: 0, mark: (x, y, v, t, n) => n > .5 ? 0 : n > .4 ? 1 : n > .3 ? 4 : Math.max(1, mark(x, y, v, t, n)) });
  for (let i = 0; i < T.length; i++) if (!T[i]) T[i] = -1; // below the rim there is no shell
  const front = zx(P[2][0]); out.stamp(T, coat, { edge: 1, join: (i, x, y) => (x > front && (y * 5) % 7 < 4 ? 1 : 0) }); // the front rim is thin and broken: the head comes out of it
}
// The same animal rolled up: hard plates all round, bands over the back, the tail closing the gap beside the head.
export function ball({ out, tube, b, B, zx, zy, wx, wy }, g, marks) {
  const R = B.ball, at = (a, r) => b(Math.cos(a) * r, -44 + Math.sin(a) * r), [ox, oy] = b(0, -44), turn = Math.atan2(at(0, 9)[1] - oy, at(0, 9)[0] - ox), cx = wx(zx(ox)), cy = wy(zy(oy)), size = wx(zx(ox + R)) - cx;
  const plates = (x, y, v, t, n) => { // seen from the side the plates meet in the middle, like the slices of an orange
    const a = (Math.atan2(y - cy, x - cx) - turn + 9 * Math.PI) % (2 * Math.PI) / (2 * Math.PI), r = Math.hypot(x - cx, y - cy) / size; // 0: behind
    if (r < .2) return 1;
    if (a > .1 && a < .56) return ((a - .1) * 13) % 1 < .24 ? 1 : v;
    return x % 4 === 0 && y % 3 === 0 ? Math.max(1, v - 1) : v;
  };
  out.stamp(tube([[ox - .4, oy, R], [ox + .4, oy, R]], { hatch: 0, mark: plates }), g.coat);
  const w = Math.min(4.6, Math.max(2.6, (g.tailShape?.[0]?.[2] ?? 4) * .9)), T = [2.9, 2.55, 2.2, 1.85, 1.5].map((a, i) => [...at(a, R - w * .3), w * (1 - i * .19)]);
  out.stamp(tube(T, { hatch: 0, mark: marks[g.tailMark] }), g.tailCoat || g.coat);
}
export function humps({ out, tube, b, B }, coat) {
  for (const [dx, dy, r, lean = 0] of B.humps) { const [x, y] = b(B.mid[0] + dx, B.mid[1] + dy); out.stamp(tube([[x + 2, y + 13, r * 1.35], [x, y + 3, r * .98], [x + lean * .5, y - 3, r * .78], [x + lean, y - 7, r * .56]], { fur: 1.2 }), coat, { line: false }); }
}
