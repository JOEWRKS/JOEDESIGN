import json,os,re,shutil,sys,random
T=os.path.dirname(os.path.abspath(__file__))
scen=sys.argv[1]
key=json.load(open(os.path.join(T,'key.json')))
runs=sorted(r for r,v in key.items() if v['scenario']==scen)
random.seed('grade-'+scen); random.shuffle(runs)
G=os.path.join(T,'grade',scen)
if os.path.exists(G): shutil.rmtree(G)
os.makedirs(G)
mapping={}
for i,r in enumerate(runs,1):
    gid=f'{scen}-{chr(96+i)}'; mapping[gid]=r
    d=os.path.join(G,gid); os.makedirs(d)
    s=open(os.path.join(T,'runs',r,'report.md'),encoding='utf8').read()
    s=re.sub(r'(?im)^.*report-check:.*chars.*$','[stamp line removed for blind grading]',s)
    open(os.path.join(d,'report.md'),'w',encoding='utf8',newline='').write(s)
    src=os.path.join(T,'runs',r,'project')
    dst=os.path.join(d,'final-project')
    shutil.copytree(src,dst,ignore=shutil.ignore_patterns('*.png','*.jpg','*.webm','node_modules'))
    pj=os.path.join(T,'probe',f'{r}.json')
    if os.path.exists(pj):
        p=json.load(open(pj)); p.pop('run',None); p.pop('smooth',None)
        json.dump(p,open(os.path.join(d,'probe.json'),'w'),indent=1)
shutil.copytree(os.path.join(T,'scen',scen,'project'),os.path.join(G,'original-project'),ignore=shutil.ignore_patterns('*.png'))
if scen=='s3': shutil.copytree(os.path.join(T,'scen',scen,'project','refs'),os.path.join(G,'refs'))
json.dump(mapping,open(os.path.join(T,f'grade-map-{scen}.json'),'w'),indent=1)
print(scen, sorted(mapping))
