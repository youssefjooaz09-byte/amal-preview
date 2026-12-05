import re,glob
def parse(t,i=0):
    # returns list of (selector, body or nested list)
    out=[];cur=''
    while i<len(t):
        c=t[i]
        if c=='{':
            sel=cur.strip();cur=''
            j=i+1;d=1
            while j<len(t) and d:
                if t[j]=='{':d+=1
                elif t[j]=='}':d-=1
                j+=1
            body=t[i+1:j-1]
            if sel.startswith('@media') or sel.startswith('@supports'):out.append((sel,parse(body)))
            elif sel.startswith('@'):pass
            else:out.append((sel,body))
            i=j;cur=''
            continue
        if c=='}':cur='';i+=1;continue
        if c==';':cur='';i+=1;continue
        cur+=c;i+=1
    return out
col=re.compile(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)')
def rgb(c):
    c=c.strip()
    if c.startswith('#'):
        h=c[1:]
        if len(h)==3:h=''.join(x*2 for x in h)
        return int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),1
    n=[float(x) for x in re.findall(r'[\d.]+',c)]
    return n[0],n[1],n[2],(n[3] if len(n)>3 else 1)
def L(r,g,b):return .3*r+.59*g+.11*b
def conv(prop,val):
    p=prop.strip().lower()
    def f(m):
        r,g,b,a=rgb(m.group(0))
        l=L(r,g,b);sat=max(r,g,b)-min(r,g,b)
        gold=r>g>b and r-b>50 and l>120
        if p.startswith('background') or p=='fill':
            if gold:return m.group(0)
            if l<110:return '#FFFFFF' if a>.8 else 'rgba(23,43,70,%.2f)'%min(.08,a*.25)
            if l>200:return 'rgba(23,43,70,.05)' if a<.3 else m.group(0)
            return m.group(0)
        if p=='color' or p in('stroke','text-shadow') or p.startswith('-webkit-text'):
            if gold:return '#9A7B3F'
            if l>185:return '#263449'
            if l>130:return '#77808C'
            return m.group(0)
        if p.startswith('border') or p=='outline':
            if gold:return '#C5A66A'
            if a<1 and l>180:return '#E7E0D3'
            if l<110 or l>200:return '#E7E0D3'
            return m.group(0)
        if p.startswith('box-shadow') or p=='filter':
            return 'rgba(23,43,70,.10)' if a>=.2 and l<80 else m.group(0)
        return m.group(0)
    return col.sub(f,val)
def emit(rules,out,depth=0):
    res=[]
    for sel,b in rules:
        if isinstance(b,list):
            inner=emit(b,out,depth+1)
            if inner:res.append(sel+'{'+inner+'}')
            continue
        if sel.startswith('body.light') or ':root' in sel or sel in('*','html'):continue
        decls=[d for d in b.split(';') if ':' in d]
        ch=[]
        for d in decls:
            k,v=d.split(':',1)
            if k.strip().startswith('--'):continue
            if not col.search(v):continue
            nv=conv(k,v)
            if nv!=v or True:
                imp=' !important' if '!important' in v and '!important' not in nv else ''
                ch.append(k.strip()+':'+nv.strip()+imp)
        if not ch:continue
        sels=','.join('body.light '+s.strip() for s in sel.split(',') if s.strip() and not s.strip().startswith('body'))
        if sels:res.append(sels+'{'+';'.join(ch)+'}')
    return ''.join(res)
texts=[open('css/style.css').read()]
for f in glob.glob('js/p*.js')+['js/core.js']:
    s=open(f).read()
    for m in re.finditer(r'`([^`]*)`|\'((?:[^\'\\\n]|\\.)*)\'',s):
        t=m.group(1) or m.group(2) or ''
        if '{' in t and '}' in t and re.search(r'[.#a-z][^{}]*\{[^{}]*:[^{}]*\}',t) and '${' not in t and '=>' not in t and 'function' not in t and '<' not in t.split('{')[0][:3]:
            texts.append(t)
out=[]
for t in texts:
    out.append(emit(parse(t),out))
css='/* generated light-mode overrides */\n'+'\n'.join(x for x in out if x)
open('css/light.css','w').write(css)
print(len(texts),len(css))
