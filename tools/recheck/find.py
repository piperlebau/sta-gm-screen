"""python3 -I /tmp/rc2/find.py "regex" [book ...]   list pages that match, with context
python3 -I /tmp/rc2/find.py --page core 278         print a whole page"""
import re,glob,sys
def T(b,p): return re.sub(r'\s+',' ',re.sub(r'(\w)-\s*\n\s*(\w)',r'\1\2',open(f'/tmp/chk/{b}/b{p}.txt',errors='ignore').read()))
a=sys.argv[1:]
if a[0]=='--page':
    for p in a[2:]: print(f'##### {a[1]} {p}\n'+T(a[1],p))
else:
    n=0
    for b in a[1:] or ['core','aa','species','tm','c23','c24','toolkit','qs','screen','sheets','errata']:
        for f in sorted(glob.glob(f'/tmp/chk/{b}/b*.txt'),key=lambda x:int(re.search(r'b(\d+)\.txt',x).group(1)) if re.search(r'b(\d+)\.txt',x) else 0):
            m0=re.search(r'b(\d+)\.txt$',f)
            if not m0: continue
            t=T(b,m0.group(1))
            for m in re.finditer(a[0],t,re.I):
                print(f'[{b} {m0.group(1)}] …{t[max(0,m.start()-150):m.end()+250]}…\n'); n+=1
                if n>=60: print('STOPPED at 60 matches: narrow the search'); sys.exit()
    print(n,'matches')
