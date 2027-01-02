"""Run the tests in two tiers. The browser suites (builder, gm, phone) run side by side; --serial runs them in turn.
  python3 tools/run.py quick    after every change, about 2 minutes: rules, books (the rule registers), layout (data numbers against the PDFs by position), join address, names (every talent shows its own text), smoke, gmlist (the GM screen's checklist), privacy, design (phone, GM and builder strict), steps (the builder's checklist), robot (makes 40 random characters in the builder)
  python3 tools/run.py full     before publishing: quick, then the builder, GM and phone suites
  python3 tools/run.py gm phone one or more suites by name
Add --build to run build.py first. Each suite's output goes to /tmp/sta-tests/<suite>.log; a failure prints its last lines."""
import pathlib, subprocess, sys, time
ROOT = pathlib.Path(__file__).resolve().parent.parent
SUITES = {
    "rules": ["node", "tools/rules_test.js"],
    "books": ["python3", "tools/books_test.py"],
    "suggest": ["python3", "tools/suggest_test.py"],
    "habits": ["python3", "tools/habits_test.py"],
    "layout": ["python3", "-I", "tools/layout_audit.py"],
    "ip": ["node", "tools/ip_test.js"],
    "names": ["python3", "tools/names_test.py"],
    "smoke": ["python3", "tools/smoke.py"],
    "gmlist": ["python3", "tools/gm_checklist_test.py"],
    "clutter": ["python3", "tools/clutter_test.py"],
    "notes": ["python3", "tools/notes_test.py"],
    "privacy": ["python3", "tools/privacy_test.py"],
    "design": ["python3", "tools/design_test.py", "phone", "gm", "builder", "reference"],
    "steps": ["python3", "tools/steps_test.py"],
    "robot": ["python3", "tools/robot_test.py", "--n", "40"],
    "builder": ["python3", "tools/builder_test.py"],
    "gm": ["python3", "tools/gm_test.py"],
    "phone": ["python3", "tools/phone_test.py"],
}
QUICK = ["rules", "books", "suggest", "habits", "layout", "ip", "names", "smoke", "gmlist", "clutter", "notes", "privacy", "design", "steps", "robot"]
TIERS = {"quick": QUICK, "full": QUICK + ["builder", "gm", "phone"]}
args = [a for a in sys.argv[1:] if not a.startswith("--")]
names = [n for a in (args or ["quick"]) for n in TIERS.get(a, [a])]
bad = [n for n in names if n not in SUITES]
if bad: sys.exit("unknown suite: " + ", ".join(bad) + ". Suites: " + ", ".join(SUITES) + "; tiers: quick, full")
if "--build" in sys.argv:
    r = subprocess.run(["python3", "build.py", "data"], cwd=ROOT, capture_output=True, text=True)
    if r.returncode: sys.exit("build failed:\n" + r.stdout[-2000:] + r.stderr[-2000:])
out = pathlib.Path("/tmp/sta-tests"); out.mkdir(exist_ok=True)
# one run at a time: two runs would use the same ports
import fcntl
_lock = open(out / ".lock", "w")
try: fcntl.flock(_lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
except OSError: sys.exit("another test run is going (tools/run.py holds /tmp/sta-tests/.lock); wait for it to finish")
failed, t_all = [], time.monotonic()
import os
# the browser suites run side by side (12-25): each table server has its own port block (PORT_OFFSET) and its own
# campaign file (testkit.py Server, STA_SAVE), so they no longer share anything. --serial runs them one at a time
PARALLEL = {"builder": 600, "gm": 0, "phone": 300}
def report(n, r, t0):
    log = r.stdout + r.stderr; (out / (n + ".log")).write_text(log)
    print("%-8s %-4s %4.0f s" % (n, "OK" if r.returncode == 0 else "FAIL", time.monotonic() - t0), flush=True)
    if r.returncode:
        failed.append(n); print("".join("    " + l + "\n" for l in log.strip().splitlines()[-15:]))
together = [n for n in names if n in PARALLEL] if "--serial" not in sys.argv else []
for n in [n for n in names if n not in together]:
    t0 = time.monotonic(); report(n, subprocess.run(SUITES[n], cwd=ROOT, capture_output=True, text=True), t0)
if together:
    t0 = time.monotonic()
    procs = {n: subprocess.Popen(SUITES[n], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, env=dict(os.environ, PORT_OFFSET=str(PARALLEL[n]))) for n in together}
    for n, p in procs.items():
        so, se = p.communicate()
        report(n, subprocess.CompletedProcess(p.args, p.returncode, so, se), t0)
print("%s in %.0f s" % ("ALL OK" if not failed else "FAILED: " + ", ".join(failed), time.monotonic() - t_all))
sys.exit(1 if failed else 0)
