import re,glob,json,os
def T(b,p): return re.sub(r'\s+',' ',re.sub(r'(\w)-\s*\n\s*(\w)',r'\1\2',open(f'/tmp/chk/{b}/b{p}.txt',errors='ignore').read())).strip()
P=[]
for b in ('core','errata','aa','species','toolkit','screen','sheets','qs','tm','c23','c24'):
    ns=sorted(int(m.group(1)) for f in glob.glob(f'/tmp/chk/{b}/b*.txt') if (m:=re.search(r'b(\d+)\.txt$',f)))
    P+=[(b,n,T(b,n)) for n in ns]
tot=sum(len(t.split()) for _,_,t in P); N=11; tgt=tot/N
parts=[[]]; acc=0
for x in P:
    w=len(x[2].split())
    if acc+w/2>tgt*len(parts) and len(parts)<N: parts.append([])
    parts[-1].append(x); acc+=w
man={}
for k,pp in enumerate(parts,1):
    man[k]=[[b,n,len(t.split())] for b,n,t in pp]
    c=1; buf=''; 
    def flush():
        global buf,c
        if buf: open(f'part{k}-{c:02d}.txt','w').write(buf); c+=1; buf=''
    for b,n,t in pp:
        t2='\n'.join(re.findall(r'.{1,400}(?:\s|$)',t)); piece=f'\n===== {b} p. {n} =====\n{t2}\n'
        if len(buf)+len(piece)>60000: flush()
        buf+=piece
    flush(); print(k,pp[0][:2],pp[-1][:2],len(pp),'pages',sum(len(t.split()) for _,_,t in pp),'words',c-1,'files')
json.dump(man,open('manifest.json','w')); print(tot,sum(map(len,parts)))
