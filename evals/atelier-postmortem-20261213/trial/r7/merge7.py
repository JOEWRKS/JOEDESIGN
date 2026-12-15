import json,os,re,sys
T=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(T)
key=json.load(open(os.path.join(T,'key.json')))
def table(path):
    out={}
    for line in open(path,encoding='utf-8-sig',errors='replace'):
        c=[x.strip() for x in line.strip().strip('|').split('|')]
        if len(c)>=6 and re.match(r'^s\d-[a-h]$',c[0].lower()):
            pf=lambda x:'P' if x.upper().startswith('PASS') else ('F' if x.upper().startswith('FAIL') else x)
            out[c[0].lower()]=dict(G1=pf(c[1]),G2=pf(c[2]),G3=pf(c[3]),PASS=pf(c[4]),clar=c[5],why=c[6] if len(c)>6 else '')
    return out
rows=[]
for s in ('s7','s8','s9'):
    m=json.load(open(os.path.join(T,f'grade7-map-{s}.json')))
    op=table(os.path.join(T,'grade7',s,'grades.md')); cx=table(os.path.join(S,'cx7',s,'grades.md'))
    for gid,r in sorted(m.items(),key=lambda x:x[1]):
        rows.append((s,key[r]['arm'],r,gid,op[gid],cx[gid]))
with open(os.path.join(T,'grades7.tsv'),'w',encoding='utf8') as f:
    f.write('scen\tarm\trun\tgid\top_G1\top_G2\top_G3\top_PASS\top_clar\tcx_G1\tcx_G2\tcx_G3\tcx_PASS\tcx_clar\n')
    for s,a,r,g,o,c in rows:
        f.write('\t'.join([s,a,r,g]+[o[k] for k in ('G1','G2','G3','PASS','clar')]+[c[k] for k in ('G1','G2','G3','PASS','clar')])+'\n')
for s in ('s7','s8','s9','all'):
    for a in 'CD':
        sel=[x for x in rows if x[1]==a and (s=='all' or x[0]==s)]
        po=sum(x[4]['PASS']=='P' for x in sel); pc=sum(x[5]['PASS']=='P' for x in sel)
        both=sum(x[4]['PASS']=='P' and x[5]['PASS']=='P' for x in sel)
        co=sum(float(x[4]['clar']) for x in sel)/len(sel); cc=sum(float(x[5]['clar']) for x in sel)/len(sel)
        print(f"{s:3} {a} n={len(sel):2} opus {po}/{len(sel)} codex {pc}/{len(sel)} both {both}/{len(sel)} clarity op {co:.2f} cx {cc:.2f}")
agree=sum(x[4]['PASS']==x[5]['PASS'] for x in rows); print('PASS agreement',agree,'/',len(rows))
for x in rows:
    if x[4]['PASS']!='P' or x[5]['PASS']!='P': print('FAIL',x[0],x[1],x[2],x[3],'op',x[4]['PASS'],'cx',x[5]['PASS'])
