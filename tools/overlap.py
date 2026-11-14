import json, re, glob, sys
norm = lambda x: re.sub(r'[^a-z0-9 ]', ' ', x.lower().replace('’', "'")).split()
core = ' '.join(' '.join(norm(open(f).read())) for f in sorted(glob.glob('/tmp/sta/p[0-9][0-9][0-9].txt')))
spb = ' '.join(' '.join(norm(open(f).read())) for f in sorted(glob.glob('/tmp/sta/sp[0-9][0-9][0-9].txt')))
D = '/home/claude/gm-screen/data/'
def flagged(text, book):
    out = []
    for snt in re.split(r'(?<=[.!?])\s+', text or ''):
        w = norm(snt)
        if any(' '.join(w[i:i+10]) in book for i in range(len(w) - 9)): out.append(snt)
    return out
total = 0
for fn, book in [('talents.json', core), ('species_core.json', core), ('species_a.json', spb), ('species_b.json', spb)]:
    for e in json.load(open(D + fn)):
        fields = [('text', e.get('text')), ('summary', e.get('summary')), ('ability.text', (e.get('ability') or {}).get('text'))] + [('talents[%d].text' % i, t.get('text')) for i, t in enumerate(e.get('talents') or [])]
        for name, val in fields:
            for s in flagged(val, book):
                total += 1
                print(f"{fn} | {e['id']} | {name} | {s}")
print("FLAGGED", total)
