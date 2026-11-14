import re, subprocess, sys
pdf, first, last, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
t = subprocess.run(["pdftotext", "-f", str(first+4), "-l", str(last+4), pdf, "-"], capture_output=True, text=True).stdout
res = []
for i, p in enumerate(t.split("\f")):
    p = re.sub(r"-\n(?=[a-z])", "", p)
    p = re.sub(r"(?<![.:!?”\n])\n(?=[a-z(])", " ", p)
    p = re.sub(r"\n{2,}", "\n", p)
    lines = [l for l in p.split("\n") if not l.startswith("EXAMPLE:") and l.strip() not in ("CONFLICT", "CHAPTER 8", "CHAPTER 9", "GAMEMASTERING", "CHAPTER 11")]
    res.append(f"[[p{first+i}]]\n" + "\n".join(lines).strip())
open(out, "w").write("\n".join(res)); print(len("\n".join(res)))
