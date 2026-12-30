"""Write js/data/pushes.json: for every repo linked from js/data/projects.js, its last push time
and the subject line and time of its latest commit written by hand (no merges, bots or scheduled refreshes).

The Arrivals board orders itself by these times; Service updates shows the messages. Run by .github/workflows/update-board.yml
on the 1st and 15th; run it by hand with `python scripts/update-pushes.py`.
"""
import json, os, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "js" / "data" / "pushes.json"

def get(url):
    req = urllib.request.Request(url, headers={"Accept": "application/vnd.github+json", "User-Agent": "portfolio-board"})
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

LINK = "Link to the portfolio page"  # README-only commits that point at this site; not news, so they never move a project up the board

def by_hand(c):
    subject = c["commit"]["message"]
    return not (subject.startswith(("Merge ", "Auto refresh", "Auto-refresh", LINK)) or (c.get("author") or {}).get("type") == "Bot"
                or "[bot]" in c["commit"]["author"]["name"])

def main():
    src = (ROOT / "js" / "data" / "projects.js").read_text(encoding="utf-8")
    repos = sorted(set(re.findall(r'repo:\s*"https://github\.com/([^/"]+/[^/"]+)"', src)))
    assert repos, "no repo links found in projects.js"
    pushes = {}
    for full in repos:
        try:
            at = get(f"https://api.github.com/repos/{full}")["pushed_at"]
            commits = get(f"https://api.github.com/repos/{full}/commits?per_page=100")
            last = next((c["commit"] for c in commits if by_hand(c)), None)
            if last and commits[0]["commit"]["message"].startswith(LINK):
                at = last["committer"]["date"]
            subject = last["message"].splitlines()[0].strip() if last else ""
            pushes[f"https://github.com/{full}".lower()] = {"at": at, "msg": subject if len(subject) <= 120 else subject[:119].rstrip() + "…"}
            if last:
                pushes[f"https://github.com/{full}".lower()]["msgAt"] = last["committer"]["date"]
        except Exception as e:  # a private or renamed repo drops out; the board falls back to its end month
            print(f"skip {full}: {e}", file=sys.stderr)
    assert pushes, "every lookup failed; keeping the old file"
    OUT.write_text(json.dumps(dict(sorted(pushes.items())), indent=2) + "\n", encoding="utf-8")
    print(f"wrote {len(pushes)} of {len(repos)} repos to {OUT.relative_to(ROOT)}")

if __name__ == "__main__":
    main()
