# necks.py <prototype5 folder> [fine]: slim necks that grow out of the body, heads that run into them
import sys,re
d=sys.argv[1]; fine=len(sys.argv)>2
def ed(f,*p):
    s=open(d+'/'+f).read()
    for a,b in p: assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(d+'/'+f,'w').write(s)
def line(f,start,a,b):
    L=open(d+'/'+f).read().split('\n'); hit=[i for i,l in enumerate(L) if l.startswith(start)]; assert len(hit)==1,(f,start,len(hit)); assert L[hit[0]].count(a)==1,(start,a); L[hit[0]]=L[hit[0]].replace(a,b); open(d+'/'+f,'w').write('\n'.join(L))
f='beast.js'; s=open(d+'/'+f).read(); i=s.index('...HEADS, ...HEADS_B,'); j=s.index('};',i)+2
s=s[:j]+"""
// Every neck is slim and grows smoothly out of the body. Those that already did are only trimmed a little.
const slim = D => { const [k, m, rise] = D.flow ? [.92, .908, 0] : [.8, .77, .1]; return { ...D, neck: [D.neck[0] * k, D.neck[1] * m], rise, flow: 1 }; };
for (const id of Object.keys(HEAD)) HEAD[id] = slim(HEAD[id]); // copies: the other set of sprites starts from the same heads
"""+s[j:]; open(d+'/'+f,'w').write(s)
ed(f,("N = b(cx + 4, cy - 5)","N = b(cx + 4, cy - 5 - (D.rise || 0) * D.neck[0])"),
("const torso = D.flow ?","const torso = D.flow && g.neckMark !== 'shaggy' ?"),
("  out.stamp(T, g.face || g.coat);\n  if (D.skin)","""  const rear = Math.min(...D.shape.map(v => v[0]));
  const join = (i, X, Y) => { // the back of the head has no edge: its fur runs into the neck's
    if (throat[i] < 0) return 0;
    const dx = (X - zx(A[0])) / Z * p.turn, dy = (Y - zy(A[1])) / Z, u = dx * hc + dy * hs, v = Math.floor((dy * hc - dx * hs) / 1.5);
    return u < rear * (1 - [.1, .34, .2, .46, .26, .4, .14][((v % 7) + 7) % 7]) ? 2 : u < rear * .3 ? 1 : 0; // 2: the neck shows, 1: the head shows, without a line
  };
  out.stamp(T, g.face || g.coat, { join });
  if (D.skin)"""))
s=open(d+'/'+f).read()
m=re.search(r"\{ line = true, far = 0, edge = 1(.*?) \} = \{\}",s); assert m; s=s.replace(m.group(0),"{ line = true, far = 0, edge = 1"+m.group(1)+", join } = {}")
ask="const seam = join && join(i, x, y); if (seam === 2) "
if fine:
    a="      let v = tone[i]; if (v < 0) continue;\n"; assert s.count(a)==1; s=s.replace(a,a+"      "+ask+"continue;\n")
    a="if (line && t[i] >= 0"; assert s.count(a)==1; s=s.replace(a,"if (line && !seam && t[i] >= 0")
else:
    a="      const open = (dx, dy)"; assert s.count(a)==1; s=s.replace(a,"      "+ask+"return;\n"+a)
    a="if (line && this.t[i]"; assert s.count(a)==1; s=s.replace(a,"if (line && !seam && this.t[i]")
a="  for (const [P, coat, fur] of g.shag || []) "; assert s.count(a)==1
row=s[s.index(a):s.index('\n',s.index(a))]; body=row[len(a):]
s=s.replace(row,"  const shag = () => { for (const [P, coat, fur] of g.shag || []) "+body+" };\n  shag();")
a="  for (const [P, coat, fur] of g.skirt || [])"; assert s.count(a)==1
s=s.replace(a,"  if (g.neckMark !== 'shaggy') shag(); // under a borrowed neck the coat hangs over the tops of the legs\n"+a)
open(d+'/'+f,'w').write(s)
a=" loop(3, i => out.stamp(tube([a3(b(cx - 6 + i * 6, cy - cr * .75), 2.6)"; s=open(d+'/looks.js').read(); assert s.count(a)==1; i=s.index(a); j=s.index("'darkbone'));",i)+len("'darkbone'));"); s=s[:i]+s[j:]
s=s.replace("body: ({ out, tube, B, b, a3, poly, blank, back }) => { const [cx, cy, cr] = B.chest; loop(6","body: ({ out, poly, blank, back }) => { loop(6"); a="stink: g => ({ ...recoat(g, 'stinkfur'), "; assert s.count(a)==1; s=s.replace(a,a+"legMark: 'dark', "); open(d+'/looks.js','w').write(s)
if not fine:
    line('animals.js',"  tiger: { name","legMark: 'tigerLeg'","legMark: 'tigerThigh'"); line('animals.js',"  smudges:","t < .85 && ","")
    line('animals.js',"  daeodon: { name","crest: 'hyenaDark'","crest: 'hyenaDark', crestAt: [.42, .6, .78, .94], crestTop: [-4, -14], crestShade: 1")
