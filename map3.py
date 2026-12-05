import re,glob
def lum(r,g,b):return .3*r+.59*g+.11*b
def dmap(r,g,b):
    L=lum(r,g,b)
    if L<40:return (14,26,43)
    if L<70:return (18,35,58)
    if L<100:return (23,43,70)
    if L<140:return (36,59,89)
    if b>r+60:return (221,201,157)
    return (184,191,201)
files=glob.glob('css/style.css')+glob.glob('js/p*.js')+['js/core.js']+glob.glob('*.html')
G={'d6a24a':'C5A66A','c9a54b':'C5A66A','f0c773':'DDC99D','e8c97a':'DDC99D','f8dd9a':'DDC99D','f4ead2':'F5F0E6','b4bccf':'B8BFC9'}
for f in files:
    s=open(f).read()
    def hx(m):
        h=m.group(1).lower()
        if h in G:return '#'+G[h]
        r,g,b=[int(h[i:i+2],16) for i in (0,2,4)]
        if b>r+18 and b>=g:return '#%02x%02x%02x'%dmap(r,g,b)
        return m.group(0)
    def rg(m):
        r,g,b=int(m.group(2)),int(m.group(3)),int(m.group(4))
        k=(r,g,b)
        if k==(240,199,115):return m.group(1)+'(221,201,157'
        if k in((214,162,74),(201,165,75)):return m.group(1)+'(197,166,106'
        if b>r+18 and b>=g:
            x=dmap(r,g,b);return '%s(%d,%d,%d'%(m.group(1),*x)
        return m.group(0)
    t=re.sub(r'#([0-9a-fA-F]{6})\b',hx,s)
    t=re.sub(r'(rgba?)\((\d+),\s*(\d+),\s*(\d+)',rg,t)
    if t!=s:open(f,'w').write(t)
