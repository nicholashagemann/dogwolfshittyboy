# glyphs.py <list.json> <outdir>: every font as rows of dots, at each of the page's pixel sizes. Text keeps its height on screen; only the dots get smaller.
import sys,io,json,os,freetype
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
fonts=json.load(open(sys.argv[1])); out=sys.argv[2]; os.makedirs(out,exist_ok=True)
ONLY=len(sys.argv)>3 # a third word: only 50%, with two more heights, for fonts3.html
SIZES=[50] if ONLY else [0,10,20,30,40,50,60]; TALL={'title':9.6,'name':5.74,'small':4.34,'tiny':3.92,**({'big':16,'head':8} if ONLY else {})} # height of a capital, in stage units
F=freetype.FT_LOAD_RENDER|freetype.FT_LOAD_TARGET_MONO|freetype.FT_LOAD_FORCE_AUTOHINT
from fontTools.pens.boundsPen import BoundsPen
def opened(src,w):
    t=TTFont(src); axes={a.axisTag:a for a in t['fvar'].axes} if 'fvar' in t else {}
    if axes:
        loc={k:a.defaultValue for k,a in axes.items()}
        if w: loc['wght']=float(w)
        instantiateVariableFont(t,loc,inplace=True)
    b=io.BytesIO(); t.save(b); b.seek(0); return t,freetype.Face(b),axes.get('wght')
def dots(face,cm,em):
    face.set_pixel_sizes(0,em); g={}
    for c in range(32,127):
        if c not in cm: continue
        face.load_char(chr(c),F); m=face.glyph.bitmap; buf,pitch=m.buffer,m.pitch
        g[chr(c)]=[face.glyph.bitmap_top,[''.join('#' if (buf[y*pitch+(x>>3)]>>(7-(x&7)))&1 else '.' for x in range(m.width)) for y in range(m.rows)]] if m.width else [0,[]]
    return g
stem=lambda g:len(next(r for r in g['H'][1][len(g['H'][1])//4].split('.') if r)) # how thick the left leg of an H is
for f in fonts:
    t,face,axis=opened(f['src'],f.get('w')); cm=t.getBestCmap(); bp=BoundsPen(t.getGlyphSet()); t.getGlyphSet()[cm[ord('H')]].draw(bp); cap=bp.bounds[3]/t['head'].unitsPerEm
    true=stem(dots(face,cm,400))/400; roles={}; cuts={}
    # a variable font gets, at each size, the weight whose legs come out as thick as they should be; a leg is always a whole number of dots
    heavy=lambda w:(whole.set_var_design_coords([w if a.axisTag=='wght' else a.defaultValue for a in raw['fvar'].axes]),whole)[1]
    if axis: raw=TTFont(f['src']); whole=freetype.Face(f['src']); steps=sorted(range(int(axis.minValue),int(axis.maxValue)+1,25),key=lambda w:abs(w-f['w']))
    for p in SIZES:
        for r,h in TALL.items():
            em=max(6,round(h/(1-p/100)/cap))
            while True: # five dots is the least a capital needs, four for a small letter
                if em not in cuts:
                    g=dots(face,cm,em); want=max(1,round(true*em))
                    if axis and stem(g)!=want:
                        for w in steps:
                            n=dots(heavy(w),cm,em)
                            if stem(n)==want: g=n; break
                    cuts[em]=g
                g=cuts[em]
                if len(g['H'][1])>=5 and len(g['x'][1])>=4: break
                em+=1
            roles[f'{p} {r}']=em
    cuts={e:cuts[e] for e in set(roles.values())}
    json.dump({'roles':roles,'dots':cuts},open(f"{out}/{f['id']}.json",'w'),separators=(',',':'))
    print(f['id'],round(true,3),'legs at name size, today to 60%:',[stem(cuts[roles[f'{p} name']]) for p in SIZES],'small',[stem(cuts[roles[f'{p} small']]) for p in SIZES],'title',[stem(cuts[roles[f'{p} title']]) for p in SIZES],{r:roles[f'50 {r}'] for r in TALL})
