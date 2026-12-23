# spine.py <folder>: after necks.py. The neck becomes one line with the body and the head.
import sys
d=sys.argv[1]; f=d+'/beast.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:90],s.count(a)); s=s.replace(a,b)
def cut(start,end=None): # takes whole lines out
    global s
    assert s.count(start)==1,(start,s.count(start)); i=s.index(start); j=s.index("\n",s.index(end,i) if end else i)+1; got=s[i:j]; s=s[:i]+s[j:]; return got
place=cut("  // neck and head\n"); place+=cut("  const [ax, ay] = D.at, N = "); comb=cut("  if (D.comb) {"); worn=cut("  const worn = MARKS[g.neckMark]"); cut("  const nape = run ?"); cut("  const throat = tube("); cut("  out.stamp(throat,"); cut("  if (g.neckFade) out.fade("); hc=cut("  const hc = Math.cos(p.head + p.tilt)")
worn=worn.replace("run = g.neckFade && RUNS.has(g.mark) && g.mark !== g.neckMark && MARKS[g.mark];","run = g.neckFade && RUNS.has(g.mark) && g.mark !== g.neckMark ? MARKS[g.mark] : !MARKS[g.mark] && saddle;"); assert ": !MARKS[g.mark] && saddle" in worn
neck=place+hc+worn+"""  const patch = (x, y) => Math.abs(Math.sin((x >> 2) * 12.9 + (y >> 2) * 78.2)); // one coat gives way to the other in patches, never along a line
  const upto = LONG.has(g.mark) ? .6 : .3, nape = run ? (x, y, v, t, n) => (t < upto + patch(x, y) * .4 ? run(x, y, v, t, n) : worn ? worn(x, y, v, t, n) : v) : worn && g.neckFade && RUNS.has(g.neckMark) && g.mark !== g.neckMark ? (x, y, v, t, n) => (t > .3 + patch(x, y) * .4 ? worn(x, y, v, t, n) : v) : worn;
  // One spine from the middle of the body into the skull. It leaves the chest as thick as the body, is slim halfway, and ends as high as this very head, so the outline never steps, whoever the parents are.
  const rear = Math.min(...D.shape.map(v => v[0])), inside = rear * .1, [crown, chin] = across(D.shape, inside);
  const most = Math.min((chin - crown) / 2, Math.max(cr * 1.02, D.neck[1])), end = h([inside, crown + most]), start = b(cx, cy), gap = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const half = (cr + most) / 2, sag = Math.max(0, Math.min(half - (D.neck[0] + D.neck[1]) / 2, half * Math.min(.5, .1 + gap / cr * .1))); // how much slimmer than a plain cone it is halfway
  const nx = (end[1] - start[1]) / (gap || 1), ny = (start[0] - end[0]) / (gap || 1), share = D.nape ?? Math.max(.44, .92 - Math.max(0, -nx - .5) * 3); // towards the nape; a level neck slims at the throat, a steep one at the withers
  const spine = [a3(b(mx, my), mr), a3(start, cr), ...[.25, .5, .75].map(t => {
    const slim = sag * Math.sin(Math.PI * t), off = slim * (2 * share - 1), bow = 4 * t * (1 - t);
    return [lerp(start[0], end[0], t) + bowX * bow + nx * off, lerp(start[1], end[1], t) + bowY * bow + ny * off, lerp(cr, most, t) - slim];
  }), a3(end, most)];
  if (D.comb) out.stamp(tube(spine.slice(1).map(([x, y, q], i, S) => { const [x0, y0] = S[Math.max(0, i - 1)], [x1, y1] = S[Math.min(S.length - 1, i + 1)], m = Math.hypot(x1 - x0, y1 - y0) || 1; return [x + (y1 - y0) / m * q, y - (x1 - x0) / m * q, D.comb.r * (i ? 1 : .4)]; }), { fur: 1.2, mark: MARKS[D.comb.mark] }), g.comb || D.comb.coat, { line: false }); // a mane standing up along the neck
  const from = 1 / (spine.length - 1), along = t => (t - from) / (1 - from); // what lies before the chest is body, and already drawn
  const throat = tube(spine, { from, inside: torso, fur: (g.mane && !g.neck) || (D.flow && !B.fur) ? 0 : B.neckFur || Math.min(2.2, B.fur || 2.2), belly: 2, mark: nape && ((x, y, v, t, n) => nape(x, y, v, along(t), n)) });
  if (p.turn > 0) filled(throat, i => { const x = i % W, dx = (x - zx(end[0])) / Z, dy = ((i - x) / W - zy(end[1])) / Z; if (dx * hc + dy * hs > 0 && (p.turn < .9 || dy * hc - dx * hs < most * .6) && dx * dx + dy * dy < (most + 7) ** 2) throat[i] = -1; }); // it stops inside the skull
  out.stamp(throat, g.neck || g.coat, { line: false });
  if (g.neckFade) out.fade(throat, g.neckFade, [start, end].map(([x, y]) => [zx(x), zy(y)]), 0); // a borrowed neck starts in the body's colour
"""
r("  if (g.ridge) for (let i = 0; i < 9",neck+"  if (g.ridge) for (let i = 0; i < 9")
r("D[i] < 0 || (o.inside","D[i] < 0 || OWNER[i] < (o.from || 0) * S.length || (o.inside")
r("  const rear = Math.min(...D.shape.map(v => v[0]));\n  const join","  const join")
r("    if (throat[i] < 0) return 0;\n    const dx","    const dx")
r("    return u < rear * (1 -","    if (throat[i] < 0 && trunk[i] < 0) return u < rear * .45 && !p.dead ? 2 : 0; // corners at the back of the skull are rounded off\n    return u < rear * (1 -")
r("(g.saddle ? (x, y, v, t, n) => n < -.35 + ((x * 3 + y) % 5) * .05 ? Math.max(1, v - 1) : v : null)","saddle")
r("  const trunk = tube([","  const saddle = g.saddle ? (x, y, v, t, n) => n < -.35 + ((x * 3 + y) % 5) * .05 ? Math.max(1, v - 1) : v : null; // a darker back\n  const trunk = tube([")
r("'flecks', 'tabby']);","'flecks', 'tabby', 'strands', 'shaggy']), LONG = new Set(['strands', 'shaggy']); // long hair hangs up to the head")
r("const LX = L[0]","""// The highest and lowest point of an outline at this x.
const across = (P, x) => { const Y = P.flatMap(([x0, y0], i) => { const [x1, y1] = P[(i + 1) % P.length]; return (x0 <= x) === (x1 <= x) ? [] : [y0 + (x - x0) / (x1 - x0) * (y1 - y0)]; }); return [Math.min(...Y), Math.max(...Y)]; };
const LX = L[0]""")
r("  if (g.neckMark !== 'shaggy') shag(); // under a borrowed neck the coat","  shag(); // the coat")
open(f,'w').write(s)
f=d+'/animals.js'; s=open(f).read(); r("  patch: (x, y, v, t, n) => ((t - .3) / .3)","  patch: (x, y, v, t, n) => ((t - .24 + n * .16) / .3)"); open(f,'w').write(s) # the dog's dark back slopes off instead of ending in a straight line at the shoulder
s=open(f).read(); r("HEADS.mammoth = { ...HEADS.elephant, ","HEADS.mammoth = { ...HEADS.elephant, nape: .35, "); open(f,'w').write(s) # a dip between its domed head and its hump
