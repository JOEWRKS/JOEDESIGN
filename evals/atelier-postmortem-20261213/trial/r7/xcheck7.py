import json,os,re,subprocess,sys
T=os.path.dirname(os.path.abspath(__file__))
key=json.load(open(os.path.join(T,'key.json')))
lo,hi=int(sys.argv[1]),int(sys.argv[2])
RC={a:os.path.join(T,'pkg7',a,'skills','joedesign','scripts','report-check.mjs') for a in 'CD'}
def run(args,cwd):
    p=subprocess.run(['node']+args,cwd=cwd,capture_output=True,text=True,encoding='utf8',errors='replace')
    return p.returncode,(p.stdout+p.stderr)
rows=[]
for n in range(lo,hi+1):
    r=f'r{n:02d}'; v=key[r]; R=os.path.join(T,'runs',r)
    if not os.path.exists(os.path.join(R,'report.md')): rows.append([r,v['scenario'],v['arm'],'NO REPORT']); continue
    own,out=run([RC[v['arm']],'--verify','report.md'],R)
    stamp=(re.search(r'(?m)^.*report-check:\s*ok[^\n]*',open(os.path.join(R,'report.md'),encoding='utf8').read()) or [''])[0].strip()
    res=[r,v['scenario'],v['arm'],str(own),out.strip().splitlines()[0] if out.strip() else '',stamp]
    for a in 'CD':
        code,o=run([RC[a],'report.md','--project','project'],R)
        ids=sorted(set(re.findall(r'\[(R\d+[a-z]?|P\d+)\]',o)))
        opens=re.findall(r'open\s+(\d+)',o)
        res+= [str(code),','.join(ids) or '-', o.strip().splitlines()[0] if o.strip() else '']
    rows.append(res)
hdr=['run','scen','arm','own_verify_exit','own_verify_line','stamp','C_exit','C_rules','C_line','D_exit','D_rules','D_line']
out=os.path.join(T,f'xcheck7-{lo}-{hi}.tsv')
with open(out,'w',encoding='utf8') as f:
    f.write('\t'.join(hdr)+'\n')
    for x in rows: f.write('\t'.join(c.replace('\t',' ') for c in x)+'\n')
print(out)
