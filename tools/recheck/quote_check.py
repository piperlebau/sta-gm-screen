# Proof check for an accuracy recheck (2026-12-23). Checkers write JSON Lines to /tmp/rc/out-*.jsonl, one line per item,
# each claim with 5 to 15 exact book words and the printed page (tools/recheck/brief.md). This script confirms every quote
# is really on that page of /tmp/chk/<book>/bN.txt (or the page either side). Items: /tmp/rc/all.json [{rid, ...}].
# The lead then reads the book for every failure and every verdict that isn't Correct. Known false alarm: a word split
# by a hyphen at a line break ("re- roll") can fail; check those by eye. Quotes stay in /tmp, never in the repo.
import json, re, sys, glob, unicodedata
def norm(t):
    t=unicodedata.normalize('NFKC',t).lower()
    t=t.replace('\u00ad','').replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"')
    t=re.sub(r'[\u2010-\u2015]','-',t)
    t=re.sub(r'(\w)- *\n *(\w)',r'\1\2',t)       # line-break hyphenation
    t=re.sub(r'(\w)- (\w)',r'\1\2',t)
    t=re.sub(r'[^a-z0-9\'"%+]+',' ',t)
    return re.sub(r'\s+',' ',t).strip()
cache={}
def page(book,p):
    k=(book,p)
    if k not in cache:
        try: cache[k]=norm(open(f'/tmp/chk/{book}/b{p}.txt',errors='ignore').read())
        except FileNotFoundError: cache[k]=None
    return cache[k]
if __name__ == '__main__':
    items={x['rid']:x for x in json.load(open('/tmp/rc/all.json'))}
    seen={}; bad=[]
    for f in sorted(glob.glob('/tmp/rc/out-*.jsonl')):
        for n,l in enumerate(open(f),1):
            if not l.strip(): continue
            try: r=json.loads(l)
            except Exception as e: bad.append((f,n,'bad json')); continue
            seen[r['rid']]=r
            ev=r.get('claims') or []
            if not ev: bad.append((r['rid'],'no claims'))
            for c in ev:
                q=norm(c.get('quote',''))
                w=len(q.split())
                if w<5 or w>15: bad.append((r['rid'],f'quote has {w} words',c.get('quote','')[:80])); 
                try: p=int(str(c.get('page')).split('-')[0])
                except: bad.append((r['rid'],'bad page',c.get('page'))); continue
                found=[pp for pp in (p,p-1,p+1) if page(c.get('book','core'),pp) and q in page(c.get('book','core'),pp)]
                if not found: bad.append((r['rid'],f"quote NOT on {c.get('book')} p{p}",c.get('quote','')[:90]))
    missing=[k for k in items if k not in seen]
    from collections import Counter
    print('answered',len(seen),'of',len(items),'| missing',len(missing))
    print('verdicts',Counter(r.get('verdict') for r in seen.values()))
    print('failures',len(bad))
    for b in bad: print(' ',b)
    if '-m' in sys.argv: print('missing:',missing)
