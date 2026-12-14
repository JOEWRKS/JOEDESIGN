import json,os,re,sys
T=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(T)
key=json.load(open(os.path.join(T,'key.json')))
def table(path):
    out={}
    if not os.path.exists(path): return out
    for line in open(path,encoding='utf8',errors='replace'):
        c=[x.strip() for x in line.strip().strip('|').split('|')]
        if len(c)>=6 and re.match(r'^(s\d-)?[a-l]$',c[0].lower()):
            g=c[0].lower()[-1]
            pf=lambda x: 'P' if x.upper().startswith('PASS') else ('F' if x.upper().startswith('FAIL') else x)
            out[g]={'G1':pf(c[1]),'G2':pf(c[2]),'G3':pf(c[3]),'PASS':pf(c[4]),'clar':c[5],'why':c[6] if len(c)>6 else ''}
    return out
SETS={ # name: (grades path template, map file)
 'op_noev':(os.path.join(T,'grade3','{s}','grades.md'),'grade3-map-{s}.json'),
 'op_ev':(os.path.join(T,'grade6','{s}','grades.md'),'grade6-map-{s}.json'),
 'cx_noev':(os.path.join(S,'cx','{s}','grades.md'),'grade3-map-{s}.json'),
 'cx_ev':(os.path.join(S,'cx6','{s}','grades.md'),'grade6-map-{s}.json'),
 'op_new':(os.path.join(T,'grade5','{s}','grades.md'),'grade5-map-{s}.json'),
 'cx_new':(os.path.join(S,'cx5','{s}','grades.md'),'grade5-map-{s}.json'),
}
res={}
for name,(gp,mp) in SETS.items():
    for s in ('s1','s2','s3','s4','s5','s6'):
        m=os.path.join(T,mp.format(s=s))
        if not os.path.exists(m): continue
        mapping=json.load(open(m)); tb=table(gp.format(s=s))
        for gid,r in mapping.items():
            g=gid[-1]
            if g in tb: res.setdefault(r,{})[name]=dict(tb[g],gid=gid)
json.dump(res,open(os.path.join(T,'merged.json'),'w',encoding='utf8'),indent=1,ensure_ascii=False)
print(len(res))
