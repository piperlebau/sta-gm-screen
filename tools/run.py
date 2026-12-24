"""Run the tests in two tiers. Suites run one after another (the server suites share local/campaign.json).
  python3 tools/run.py quick    after every change, about 2 minutes: rules, books (the rule registers), join address, smoke, privacy, design (phone, GM and builder strict)
  python3 tools/run.py full     before publishing: quick, then the builder, GM and phone suites
  python3 tools/run.py gm phone one or more suites by name
Add --build to run build.py first. Each suite's output goes to /tmp/sta-tests/<suite>.log; a failure prints its last lines."""
import pathlib, subprocess, sys, time
ROOT = pathlib.Path(__file__).resolve().parent.parent
SUITES = {
    "rules": ["node", "tools/rules_test.js"],
    "books": ["python3", "tools/books_test.py"],
    "ip": ["node", "tools/ip_test.js"],
    "smoke": ["python3", "tools/smoke.py"],
    "privacy": ["python3", "tools/privacy_test.py"],
    "design": ["python3", "tools/design_test.py", "phone", "gm", "builder", "reference"],
    "builder": ["python3", "tools/builder_test.py"],
    "gm": ["python3", "tools/gm_test.py"],
    "phone": ["python3", "tools/phone_test.py"],
}
QUICK = ["rules", "books", "ip", "smoke", "privacy", "design"]
TIERS = {"quick": QUICK, "full": QUICK + ["builder", "gm", "phone"]}
args = [a for a in sys.argv[1:] if not a.startswith("--")]
names = [n for a in (args or ["quick"]) for n in TIERS.get(a, [a])]
bad = [n for n in names if n not in SUITES]
if bad: sys.exit("unknown suite: " + ", ".join(bad) + ". Suites: " + ", ".join(SUITES) + "; tiers: quick, full")
if "--build" in sys.argv:
    r = subprocess.run(["python3", "build.py", "data"], cwd=ROOT, capture_output=True, text=True)
    if r.returncode: sys.exit("build failed:\n" + r.stdout[-2000:] + r.stderr[-2000:])
out = pathlib.Path("/tmp/sta-tests"); out.mkdir(exist_ok=True)
# one run at a time: the server suites share ports and local/campaign.json, so two runs at once corrupt each other
import fcntl
_lock = open(out / ".lock", "w")
try: fcntl.flock(_lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
except OSError: sys.exit("another test run is going (tools/run.py holds /tmp/sta-tests/.lock); wait for it to finish")
failed, t_all = [], time.monotonic()
for n in names:
    t0 = time.monotonic()
    r = subprocess.run(SUITES[n], cwd=ROOT, capture_output=True, text=True)
    log = r.stdout + r.stderr; (out / (n + ".log")).write_text(log)
    print("%-8s %-4s %4.0f s" % (n, "OK" if r.returncode == 0 else "FAIL", time.monotonic() - t0), flush=True)
    if r.returncode:
        failed.append(n); print("".join("    " + l + "\n" for l in log.strip().splitlines()[-15:]))
print("%s in %.0f s" % ("ALL OK" if not failed else "FAILED: " + ", ".join(failed), time.monotonic() - t_all))
sys.exit(1 if failed else 0)
