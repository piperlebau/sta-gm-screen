import json,re,sys
k=sys.argv[1]; man=json.load(open('/tmp/rc3/manifest.json'))[k]; ids={r['id'] for r in json.load(open('/tmp/rc2/all.json'))}
N=lambda s: re.sub(r'[^a-z0-9]','',s.lower())
def T(b,p): return N(re.sub(r'(\w)-\s*\n\s*(\w)',r'\1\2',open(f'/tmp/chk/{b}/b{p}.txt',errors='ignore').read()))
bad=0
def rd(f):
    try: return [json.loads(l) for l in open(f) if l.strip()]
    except Exception as e: print(f,e); return []
log={(r['book'],r['page']):r for r in rd(f'/tmp/rc3/log-{k}.jsonl')}
for b,p,w in man:
    r=log.get((b,p))
    if not r: print('no log line',b,p); bad+=1; continue
    if w<25: continue
    q=N(r.get('late','')); t=T(b,p)
    if len(q)<15 or q not in t: print('late quote not on page',b,p); bad+=1
    elif t.rfind(q)<len(t)*0.5: print('late quote is from the first half',b,p); bad+=1
hits=rd(f'/tmp/rc3/hits-{k}.jsonl')
for h in hits:
    if h.get('ruling') not in ids: print('ruling?',h.get('ruling')); bad+=1
    if h.get('bears') not in('against','for','exception','detail'): print('bears?',h.get('ruling'),h.get('bears')); bad+=1
    try:
        q=N(h['quote'])
        if len(q)<12 or q not in T(h['book'],h['page']): print('quote not on page',h['ruling'],h['book'],h['page']); bad+=1
    except Exception as e: print(h.get('ruling'),e); bad+=1
print(len(log),'of',len(man),'pages logged;',len(hits),'hits; failures',bad)
