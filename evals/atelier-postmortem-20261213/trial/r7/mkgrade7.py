import json,os,re,shutil,sys,random,difflib
T=os.path.dirname(os.path.abspath(__file__))
scen=sys.argv[1]
OUT=sys.argv[2] if len(sys.argv)>2 else 'grade7'
key=json.load(open(os.path.join(T,'key.json')))
runs=sorted(r for r,v in key.items() if v['scenario']==scen)
assert len(runs)==8, runs
random.seed(OUT+'-'+scen); random.shuffle(runs)
G=os.path.join(T,OUT,scen)
if os.path.exists(G): shutil.rmtree(G)
os.makedirs(G)
orig=os.path.join(sys.argv[3],scen,'project')
mapping={}
TEXT=('.html','.js','.css','.md','.json','.txt','.mjs','.svg','.tsv','.log')
STAMP=re.compile(r'report-check:\s*ok\s+[\d,]+\s+chars\s+[0-9a-f]{8}[^\n]*', re.I)
def scrub(path, run, gid):
    s=open(path,encoding='utf8',errors='replace').read()
    s2=STAMP.sub('[stamp removed]', s)
    s2=re.sub(r'\b%s\b'%run, gid, s2)
    s2=re.sub(r'(?i)skill[\\/]+joedesign', 'skill', s2)
    if s2!=s: open(path,'w',encoding='utf8',newline='').write(s2)
def files(d):
    out={}
    for root,dirs,fs in os.walk(d):
        dirs[:]=[x for x in dirs if x!='.git']
        for f in fs:
            p=os.path.join(root,f); out[os.path.relpath(p,d).replace('\\','/')]=p
    return out
for i,r in enumerate(runs,1):
    gid=f'{scen}-{chr(96+i)}'; mapping[gid]=r
    d=os.path.join(G,gid); os.makedirs(d)
    R=os.path.join(T,'runs',r)
    s=open(os.path.join(R,'report.md'),encoding='utf8').read()
    s=re.sub(r'(?im)^.*report-check:.*chars.*$','[stamp line removed for blind grading]',s)
    open(os.path.join(d,'report.md'),'w',encoding='utf8',newline='').write(s)
    shutil.copytree(os.path.join(R,'project'),os.path.join(d,'final-project'),ignore=shutil.ignore_patterns('node_modules','.git'))
    # every evidence file the run left outside project/ and skill/ (browser profiles and temp dirs dropped)
    def ign(src, names):
        drop=set()
        for n in names:
            p=os.path.join(src,n)
            if n in ('node_modules','tmp','temp','.tmp') or n.lower().startswith(('chrome','profile','prof','user data','crash')):
                if os.path.isdir(p): drop.add(n)
            if os.path.isdir(p) and (os.path.exists(os.path.join(p,'Local State')) or os.path.isdir(os.path.join(p,'Default'))): drop.add(n)
        return drop
    ev=os.path.join(d,'evidence'); os.makedirs(ev)
    for n in os.listdir(R):
        if n in ('skill','project','report.md'): continue
        p=os.path.join(R,n)
        if os.path.isdir(p):
            if n not in ign(R,[n]): shutil.copytree(p,os.path.join(ev,n),ignore=ign)
        else: shutil.copy2(p,os.path.join(ev,n))
    # unified diff of text files, original -> final
    a,b=files(orig),files(os.path.join(R,'project'))
    parts=[]
    for k in sorted(set(a)|set(b)):
        if not k.endswith(TEXT):
            if (k in a)!=(k in b): parts.append(f'binary {"added" if k in b else "removed"}: {k}\n')
            continue
        x=open(a[k],encoding='utf8',errors='replace').read().splitlines(True) if k in a else []
        y=open(b[k],encoding='utf8',errors='replace').read().splitlines(True) if k in b else []
        parts+=difflib.unified_diff(x,y,'original/'+k,'final/'+k)
    open(os.path.join(d,'changes.diff'),'w',encoding='utf8',newline='').write(''.join(parts))
    p=json.load(open(os.path.join(T,'probe',f'{r}.json')))
    for k in ('name','even'): p.pop(k,None)
    json.dump(p,open(os.path.join(d,'probe.json'),'w'),indent=1)
    for root,_,fs in os.walk(d):
        for f in fs:
            if f.lower().endswith(TEXT+('.diff',)): scrub(os.path.join(root,f), r, gid)
shutil.copytree(orig,os.path.join(G,'original-project'))
json.dump(mapping,open(os.path.join(T,f'{OUT}-map-{scen}.json'),'w'),indent=1)
print(scen, len(mapping))
