import json,re,sys,glob
exec(open('/tmp/rc2/find.py').read().split('a=sys.argv')[0])
N=lambda s: re.sub(r'[^a-z0-9]','',s.lower().replace('\u2019',"'"))
want={k:[r['id'] for r in json.load(open(f'/tmp/rc2/in-{k}.json'))] for k in (sys.argv[1:] or list('1234'))}
V={'Says so','Fits','Inference','Wrong','Conflict','No page','Not checked'}
bad=0
for k,ids in want.items():
    try: rows=[json.loads(l) for l in open(f'/tmp/rc2/out-{k}.jsonl') if l.strip()]
    except Exception as e: print(k,'no file or bad JSON',e); bad+=1; continue
    got=[r['id'] for r in rows]
    for i in ids:
        if got.count(i)!=1: print(k,i,'appears',got.count(i),'times'); bad+=1
    for r in rows:
        if r.get('verdict') not in V: print(k,r['id'],'verdict?',r.get('verdict')); bad+=1
        if r['verdict'] in('Says so','Fits','Inference','Wrong') and not r.get('quotes'): print(k,r['id'],'needs a quote'); bad+=1
        if not r.get('against'): print(k,r['id'],'needs the best case against'); bad+=1
        for q in r.get('quotes',[]):
            try: t=N(T(q['book'],q['page']))
            except Exception: print(k,r['id'],'no such page',q['book'],q['page']); bad+=1; continue
            if len(N(q['quote']))<12 or N(q['quote']) not in t: print(k,r['id'],'quote not on page',q['book'],q['page'],q['quote'][:70]); bad+=1
print('failures',bad)
