# apng.py out.png fps frame...   joins same-sized PNGs into one that plays for ever
import sys,struct,zlib
out,fps,*F=sys.argv[1:]
def chunks(p):
    d=open(p,'rb').read();i=8
    while i<len(d):
        n=struct.unpack('>I',d[i:i+4])[0]; yield d[i+4:i+8],d[i+8:i+8+n]; i+=12+n
def ch(t,b): return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b))
o=b'\x89PNG\r\n\x1a\n';q=0
for k,p in enumerate(F):
    C=list(chunks(p));h=[b for t,b in C if t==b'IHDR'][0];w,hh=struct.unpack('>II',h[:8])
    if k==0: H=h;o+=ch(b'IHDR',h)+ch(b'acTL',struct.pack('>II',len(F),0))
    assert h==H,p
    o+=ch(b'fcTL',struct.pack('>IIIIIHHBB',q,w,hh,0,0,1,int(fps),0,0));q+=1
    d=b''.join(b for t,b in C if t==b'IDAT')
    if k==0:o+=ch(b'IDAT',d)
    else:o+=ch(b'fdAT',struct.pack('>I',q)+d);q+=1
open(out,'wb').write(o+ch(b'IEND',b''))
