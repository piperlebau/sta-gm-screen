"""A robot that makes characters in the builder the way people do: it picks at random, rolls, types, goes back, changes its mind, tries
things it shouldn't, and presses Next early. After every tap it checks what the owner wants to be true, and every finished character goes to
tools/legal_char.py, which was written from the book and not from the builder.
  python3 tools/robot_test.py                     the quick run: 60 characters, two minutes or so (must print ROBOT OK)
  python3 tools/robot_test.py --n 1000            a long run, after a big change
  python3 tools/robot_test.py --seed 17 --say     one character again, tap by tap
  python3 tools/robot_test.py --n 200 --from 5000 two hundred characters it hasn't played before
  python3 tools/robot_test.py page.html           another build or a mockup
Always true (the owner, 2027-01-01):
  done      "Done" means complete and legal
  seen      everything that counts on the character can be seen on its step, and taken off
  lost      nothing picked disappears or changes by itself without a message on the screen
  place     what was tapped stays on the screen, and the keyboard keeps its place
  heard     every tap is answered: something changes, or the page says why not
  blanks    Done says which values are still to write"""
import asyncio, collections, json, pathlib, re, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from playwright.async_api import async_playwright
from legal_char import legal, load
ROOT = pathlib.Path(__file__).resolve().parent.parent
args = sys.argv[1:]; opt = lambda k, v: type(v)(args[args.index(k) + 1]) if k in args else v
N, SEED, SAY = opt("--n", 60), opt("--seed", 0), "--say" in args
FROM = opt("--from", 1)
files = [a for i, a in enumerate(args) if not a.startswith("--") and (i == 0 or args[i - 1] not in ("--n", "--seed", "--from"))]
PAGE = str(pathlib.Path(files[0]).resolve()) if files else str(ROOT / "dist/builder.html")
JS = r"""
window.R = {
  seed: 1, log: [], bad: [],
  rnd() { let t = (R.seed += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  one(l) { return l[Math.floor(R.rnd() * l.length)]; },
  vis(el) { if (!el || el.closest('[hidden]')) return false; const c = el.closest('details:not([open])'); if (c && !(el.matches('summary') && el.parentNode === c)) return false; const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; },
  q(sel, root) { return [...(root || document).querySelectorAll(sel)].filter(R.vis); },
  key(el) { return el.id ? '#' + CSS.escape(el.id) : Object.entries(el.dataset).filter(([k]) => ['set', 'val', 'go', 'roll', 'cap', 'n', 'sugg', 'move', 'act', 'tal', 'imp', 'sel', 'text', 'spall'].includes(k)).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join(''); },
  name(el) { return (el.getAttribute('aria-label') || el.dataset.tal || el.innerText || el.dataset.text || el.dataset.sel || el.id || '').replace(/\s+/g, ' ').trim().slice(0, 40) + (el.dataset.set ? ' (' + el.dataset.set + ')' : ''); },
  // what the player has chosen or written, as a flat list: path -> value
  leaves() { const o = {}; const go = (v, p) => { if (Array.isArray(v)) v.forEach((x, i) => (typeof x === 'object' && x ? go(x, p + '.' + i) : x !== '' && x != null && (o[p + '=' + x + '#' + v.slice(0, i).filter(y => y === x).length] = x))); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (!['rolled', 'q', 'tq', 'tcat', 'up', 'all', 'trackDue'].includes(k)) go(x, p ? p + '.' + k : k); }); else if (v !== '' && v != null && v !== false) o[p] = v; }; ['species', 'env', 'upb', 'car', 'exp', 'ev', 'fin'].forEach(s => go(d[s], s)); return o; },
  // a message about what just changed: the page's own, anywhere on the screen now
  told() { return R.q('#notice, #nextWarn, [data-told]').filter(e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).map(e => e.innerText).join(' '); },
  say(kind, what) { R.bad.push(kind + ': ' + what); R.log.push('   !! ' + kind + ': ' + what); },
  screen() { return document.querySelector('#view').innerHTML.length + '|' + document.querySelector('#view').textContent + '|' + document.querySelector('#steps').textContent + '|' + step + '|' + R.told() + '|' + [...document.querySelectorAll('input[type=checkbox]')].map(x => +x.checked).join('') + [...document.querySelectorAll('[aria-pressed]')].map(x => x.getAttribute('aria-pressed')[0]).join('') + '|' + [...document.querySelectorAll('details')].map(x => +x.open).join('') + '|' + JSON.stringify(d); },
  check(el, k, was, before, st) {
    const now = R.leaves(), foot = document.querySelector('#nav').getBoundingClientRect().top, own = el.dataset.set || el.dataset.sel || el.dataset.text || (el.dataset.tal ? 'fin.talents' : el.dataset.imp ? 'species.implants' : el.dataset.move ? 'fin.' + el.dataset.move : el.dataset.cap ? 'car.attrs' : el.dataset.roll ? el.dataset.roll.replace(/^ev(\d)$/, 'ev.$1') + '.id' : el.dataset.act === 'talAgain' ? 'fin.talents' : el.dataset.act === 'clearMoveA' ? 'fin.moveA' : el.dataset.act === 'clearMoveD' ? 'fin.moveD' : el.dataset.sugg || '');
    // nothing disappears by itself: not what was tapped, and not a pick taken off on purpose
    const unfit = el.closest('[data-unfit]') || el.__unfit || / #\d+$/.test(el.dataset.tal || ''),  /* a second copy taken off turns back into its Take again button */ mine = own.replace(/^(car\.focuses|fin\.focuses)\.\d+$/, '$1');
    const gone = Object.keys(was).filter(p => !(p in now) && !(own && (p === own || p.startsWith(mine + '=') || p.startsWith(own + '.')))), other = Object.keys(was).filter(p => p in now && now[p] !== was[p] && p !== own && !(own && p.startsWith(own)));
    const lost = gone.concat(other);
    if (lost.length && (!R.told() || before.includes('|' + R.told() + '|'))) R.say('lost', R.name(el) + ' took away ' + lost.slice(0, 3).join(', ') + ' without a word');
    if (st === step) {
      const same = document.querySelector(k);
      // a name picked from a list, or a tick box, is still in sight
      if (!unfit && el.matches('[data-set$=".id"], [data-tal], [data-set="species.pick"], [data-set="env.attr"], [data-set="env.dept"]')) { const t = same && R.vis(same) ? (same.matches('[data-tal]') ? same.closest('label') : same).getBoundingClientRect() : null; if (!t) R.say('place', R.name(el) + ' is no longer on the page'); else if (t.top < -2 || t.top > foot - 20) R.say('place', R.name(el) + ' is off the screen, at ' + Math.round(t.top)); }
      if (!el.matches('[data-text], select') && !document.activeElement.closest('#view, #nav, #rail, .rail, #notice, #nextWarn, dialog')) R.say('place', 'the keyboard lost its place after ' + R.name(el));
    }
    if (el.matches('[data-act="talGo"]')) { const g = document.querySelector('#view input[data-tal="' + CSS.escape(el.dataset.n) + '"]'), y = g && g.getBoundingClientRect().top; if (!g || y < 0 || y > foot) R.say('heard', R.name(el) + ' did not go to its talent'); }
    else if (before === R.screen() && !el.matches('[data-text]') && !(el.dataset.val && R.told().includes(el.dataset.val)))  /* the same answer, still on the screen */
      R.say('heard', R.name(el) + ' did nothing');
    if (step === 'tal') { const box = R.q('#view input[data-tal]'), miss = (d.fin.talents || []).filter(n => !box.some(b => b.dataset.tal === n && b.checked) && ![...document.querySelectorAll('#view input[data-tal]')].some(b => b.dataset.tal === n && b.checked && b.closest('details'))); if (miss.length) R.say('seen', miss + ' counts but isn\'t on the Talents step'); }
  },
  async tap(el) {
    el.__unfit = !!el.closest('[data-unfit]');
    const k = R.key(el), st = step, was = R.leaves(), before = R.screen(); R.log.push(step + ': ' + R.name(el));
    el.scrollIntoView({block: 'nearest'}); const r = el.getBoundingClientRect(), foot = document.querySelector('#nav').getBoundingClientRect().top; if (r.bottom > foot && !el.closest('#nav, #nextWarn, #notice')) scrollBy(0, r.bottom - foot + 10);
    el.focus({preventScroll: true}); el.click(); await 0; R.check(el, k, was, before, st);
  },
  async write(el, v) { const k = R.key(el), st = step, was = R.leaves(), before = R.screen(); R.log.push(step + ': writes ' + k); el.focus(); el.value = v; el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); await 0; R.check(el, k, was, before, st); },
  async menu(el) { const o = [...el.options].filter(x => x.value && !x.disabled && x.value !== el.value); if (!o.length) return; const k = R.key(el), st = step, was = R.leaves(), before = R.screen(), v = R.one(o).value; R.log.push(step + ': ' + k + ' -> ' + v); el.focus(); el.value = v; el.dispatchEvent(new Event('change', {bubbles: true})); await 0; R.check(el, k, was, before, st); },
  open() { [...document.querySelectorAll('#view details:not([open])')].forEach(x => { if (R.rnd() < 0.6 && !x.matches('.egMore')) x.open = true; }); },
  // one thing a person might do on this step
  async act() {
    R.open(); const r = R.rnd(), v = s => R.q('#view ' + s).filter(e => !e.disabled);
    if (r < 0.05) { const t = R.q('#view input[data-tal]:disabled, #view .pick:disabled'); if (t.length) { const el = R.one(t), b = R.screen(); const l = el.closest('label') || el; l.scrollIntoView({block: 'nearest'}); l.click(); R.log.push(step + ': tries ' + R.name(el) + ', which is off'); if (el.matches('[data-tal]') && b === R.screen()) R.say('heard', 'a talent that can\'t be taken says nothing when tapped'); return; } }
    if (r < 0.18) { const t = v('[data-text]:not([data-text$=".q"]):not([data-text$=".tq"]):not([data-text="fin.age"])'); if (t.length) return R.write(R.one(t), R.rnd() < 0.1 ? '' : 'Something ' + Math.floor(R.rnd() * 99)); }
    if (r < 0.28) { const t = v('select[data-sel]:not([data-sel="species.up"]):not([data-sel="fin.tcat"])'); if (t.length) return R.menu(R.one(t)); }
    if (r < 0.34) { const t = R.q('[data-roll]'); if (t.length) return R.tap(R.one(t)); }
    const t = v('button, input[type=checkbox]').filter(b => !b.matches('[data-page], [data-act="addBook"], [data-act="reset"], [data-go], [data-act="code"], [data-act="file"], [data-act="sheet"], [data-act="record"], [data-act="share"], [data-act="send"]') && b.getAttribute('aria-pressed') !== 'true' || b.matches('[data-set="species.pick"], [data-set="car.minors"], [data-set^="fin.plus"]'));
    if (t.length) return R.tap(R.one(t));
  },
  // do what the step still asks for, by reading the page's own list of what's left
  async settle() {
    for (let n = 0; n < 60; n++) {
      const left = (derive().issues[step] || []); if (!left.length) return true;
      [...document.querySelectorAll('#view details:not([open])')].forEach(x => { if (!x.matches('.egMore')) x.open = true; });
      const v = s => R.q('#view ' + s).filter(e => !e.disabled), unp = s => v(s).filter(b => b.getAttribute('aria-pressed') !== 'true'), txt = left.join(' ');
      let did = false;
      const empty = v('input[data-text]').filter(i => !i.value && !/value|\.q$|tq$|trait|age|pronoun|pastime/i.test(i.dataset.text));
      if (/talents \(|Untick|no longer|needs /i.test(txt) && step === 'tal') {
        const on = R.q('#view input[data-tal]:checked'), need = derive().talentNeed, odd = on.filter(b => b.closest('[data-unfit]'));
        const ch = v('select[data-sel^="fin.tch."]').filter(s => !s.value), chT = v('input[data-text^="fin.tch."]').filter(s => !s.value);
        if (odd.length) { await R.tap(odd[0]); did = true; }
        else if (on.length > need) { await R.tap(R.one(on)); did = true; }
        else if (on.length < need) { const off = v('input[data-tal]:not(:checked)'); if (off.length) { await R.tap(R.one(off)); did = true; } }
        else if (ch.length) { await R.menu(ch[0]); did = true; } else if (chT.length) { await R.write(chT[0], 'Chosen thing'); did = true; }
      }
      if (!did && step === 'tal') { const ch = v('select[data-sel^="fin.tch."]').filter(s => !s.value), chT = v('input[data-text^="fin.tch."]').filter(s => !s.value); if (ch.length) { await R.menu(ch[0]); did = true; } else if (chT.length) { await R.write(chT[0], 'Chosen thing'); did = true; } }
      if (!did) {
        const head = {species: 'species.id', env: 'env.id', upb: 'upb.id', car: 'car.id', exp: 'exp.id'}[step], ids = head ? unp(`[data-set="${head}"]`) : [];
        if (head && !(d[step] || {}).id) { await R.tap(R.one(ids)); did = true; }
        else if (/points?/i.test(txt) && step === 'car' && v('[data-cap]').length) { const sum = Object.values(d.car.attrs || {}).reduce((a, b) => a + b, 0), need = (LP.careers.find(c => c.id === d.car.id) || {}).attrNeed; if (sum >= 3) await R.tap(R.one(v('[data-cap][data-n="-1"]'))); else { const p = v('[data-cap][data-n="1"]'), w = p.filter(b => need && need.includes(b.dataset.cap) && !(d.car.attrs || {})[b.dataset.cap]); await R.tap(R.one(w.length ? w : p)); } did = true; }
        else if (/the limit at this step is 4/.test(txt)) { await R.tap(R.one(unp('[data-set="car.id"]'))); did = true; }
        else if (/above 4/.test(txt)) { const m = R.q('#view [data-set="car.minors"][aria-pressed="true"]'), mj = unp('[data-set="car.major"]'); await R.tap(R.one(mj.concat(m))); did = true; }
        else if (/At least one of those/.test(txt)) { await R.tap(R.one(v('[data-cap][data-n="-1"]'))); did = true; }
        else if (/optional move/.test(txt)) { const m = R.q('#view [data-set="car.swapFrom"][aria-pressed="true"], #view [data-set="car.swapTo"][aria-pressed="true"]'); if (m.length) { await R.tap(m[0]); did = true; } else { d.car.swapFrom = d.car.swapTo = ''; render(); did = true; } }
        if (!did) { const sel = v('select[data-sel]').filter(s => !s.value && !/mix|species.up|tcat|role|rank|batleth/.test(s.dataset.sel)); if (sel.length) { await R.menu(sel[0]); did = true; } }
        if (!did && v('[data-move]').length && /point/.test(txt)) { const okA = v('[data-move]'); await R.tap(R.one(okA)); did = true; }
        if (!did && /no more than|only one at/.test(txt)) { const t = R.q('#view [data-set^="fin.plus"][aria-pressed="true"], #view [data-act^="clearMove"]'); if (t.length) { await R.tap(R.one(t)); did = true; } }
        if (!did) { const rows = {}; unp('.pick[data-set]').forEach(b => (rows[b.dataset.set] = rows[b.dataset.set] || []).push(b)); const open = Object.entries(rows).filter(([k, l]) => l.length && !/swap/.test(k) && (/minors|plus|species.pick/.test(k) || !R.q(`#view [data-set="${k}"][aria-pressed="true"]`).length)); if (open.length) { const [, l] = R.one(open); await R.tap(R.one(l)); did = true; } }
        if (!did && empty.length) { await R.write(empty[0], 'Written ' + n); did = true; }
      }
      if (!did) { await R.act(); }
    }
    return !(derive().issues[step] || []).length;
  },
  async life(seed) {
    R.seed = seed * 7919 + 13; R.log = []; R.bad = []; crypto.getRandomValues = a => { a[0] = Math.floor(R.rnd() * 20); return a; }; camp = null; d = blank(); go('species');
    const S = ['species', 'env', 'upb', 'car', 'exp', 'ev', 'fin', 'tal', 'per'];
    for (const s of S) { if (step !== s) go(s); const fuss = Math.floor(R.rnd() * 5); for (let i = 0; i < fuss && step === s; i++) await R.act(); if (step !== s) go(s); if (!(await R.settle()) && R.rnd() < 2) R.log.push(s + ': could not finish: ' + JSON.stringify(derive().issues[s])); }
    // and now a change of mind or two, the way people do at the end
    const back = Math.floor(R.rnd() * 3); for (let i = 0; i < back; i++) { go(R.one(S.slice(0, 7))); for (let n = 1 + Math.floor(R.rnd() * 3); n > 0; n--) await R.act(); }
    for (let n = 0; n < 4 && Object.keys(derive().issues).length; n++) for (const s of S) if (derive().issues[s]) { go(s); await R.settle(); }
    go('tal'); { const on = [...document.querySelectorAll('#view input[data-tal]:checked')].map(b => b.dataset.tal), miss = (d.fin.talents || []).filter(n => !on.includes(n)); if (miss.length) R.say('seen', miss + " counts but can't be seen or taken off on the Talents step"); }
    go('done'); const left = derive().issues, t = document.querySelector('#main').innerText;
    const blank_ = derive().values.filter(x => !String(x).trim()).length;
    if (!Object.keys(left).length && blank_ && !/value/i.test(t)) R.say('blanks', blank_ + ' values are blank and Done doesn\'t say so');
    return {seed, left, sheet: Object.keys(left).length ? null : sheetOut(derive()), draft: d, bad: R.bad, log: R.log};
  }
};0"""
async def main():
    data = load(); t0 = time.time(); kinds = collections.Counter(); first = {}; stuck = []; done = taps = 0; errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 390, "height": 844}); pg.set_default_timeout(120000); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.goto("file://" + PAGE); await pg.wait_for_timeout(500); await pg.evaluate(JS)
        for seed in ([SEED] if SEED else range(FROM, FROM + N)):
            try: r = await pg.evaluate("s => R.life(s)", seed)
            except Exception as e: errs.append(f"character {seed}: " + str(e).splitlines()[0][:200]); await pg.goto("file://" + PAGE); await pg.evaluate(JS); continue
            taps += len([l for l in r["log"] if not l.startswith("   !!")]); bad = list(r["bad"])
            if r["sheet"]: done += 1; bad += ["done: Done accepts " + x for x in legal(r["sheet"], r["draft"], data)]
            else: stuck.append((seed, r["left"]))
            for x in bad: k = re.sub(r"\d+|Something \S+", "#", x.split(":")[0]); kinds[k] += 1; first.setdefault(k, []).append((seed, x))
            if SAY: print("\n".join(r["log"])); print(json.dumps(r["left"]), "\n".join(bad))
        await b.close()
    n = 1 if SEED else N
    print(f"{n} characters, {taps} taps, {done} finished, {time.time() - t0:.0f} s")
    for k, c in kinds.most_common():
        seen = []; [seen.append((s, x)) for s, x in first[k] if re.sub(r"\d+", "#", x)[:46] not in [re.sub(r"\d+", "#", y)[:46] for _, y in seen]]
        print(f"FAIL {k}: {c} times"); [print(f"     character {s}: {x[:170]}") for s, x in seen[:6 if not SAY else 40]]
    if stuck: print(f"FAIL stuck: {len(stuck)} characters could not be finished"); [print("     character", s, json.dumps(l)[:200]) for s, l in stuck[:5]]
    if errs: print("FAIL page errors:", errs[:3])
    ok = not kinds and not stuck and not errs; print("ROBOT", "OK" if ok else "FAILED"); sys.exit(0 if ok else 1)
asyncio.run(main())
