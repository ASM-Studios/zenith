import argparse
import json
import subprocess
import sys
import time

from advisory_branch import advisory_id
from repo import REPO, gh, git, toplevel

API = f"repos/{REPO}/security-advisories"
OPEN_STATES = ("draft", "triage")
CREDIT_TYPES = (
    "analyst",
    "finder",
    "reporter",
    "coordinator",
    "remediation_developer",
    "remediation_reviewer",
    "remediation_verifier",
    "tool",
    "sponsor",
    "other",
)
FORK_WAIT_SECONDS = 300
POLL_SECONDS = 15


def advisory_url(ghsa):
    return f"https://github.com/{REPO}/security/advisories/{advisory_id(ghsa)}"


def api(*args, body=None):
    if body is None:
        done = gh("api", *args)
    else:
        done = gh("api", *args, "--input", "-", input=json.dumps(body))
    if done.returncode != 0:
        sys.exit(done.stderr.strip() or "gh api failed")
    return json.loads(done.stdout or "null")


def fetch(ghsa):
    return api(f"{API}/{advisory_id(ghsa)}")


def fork_of(advisory):
    fork = advisory.get("private_fork")
    return fork["full_name"] if fork else None


def summary_line(advisory):
    fork = fork_of(advisory) or "no fork"
    return f"{advisory['ghsa_id']}  {advisory['state']}  {advisory['severity']}  {advisory['summary']}  ({fork})"


def ensure_fork(ghsa):
    existing = fork_of(fetch(ghsa))
    if existing:
        return existing, "exists"
    return api("--method", "POST", f"{API}/{advisory_id(ghsa)}/forks")["full_name"], "created"


def wait_reachable(repo, timeout=FORK_WAIT_SECONDS):
    deadline = time.monotonic() + timeout
    while gh("api", f"repos/{repo}").returncode != 0:
        if time.monotonic() > deadline:
            sys.exit(f"fork {repo} still unreachable after {timeout}s, run fork again later")
        time.sleep(POLL_SECONDS)


def fork_url(origin_url, fork):
    return origin_url.replace(REPO, fork) if origin_url and REPO in origin_url else f"https://github.com/{fork}.git"


def add_remote(root, ghsa, fork):
    name = ghsa.lower()
    if git(root, "remote", "get-url", name):
        return name, "exists"
    url = fork_url(git(root, "remote", "get-url", "origin"), fork)
    if git(root, "remote", "add", name, url) is None:
        sys.exit(f"git remote add {name} failed")
    return name, "added"


def parse_credit(text):
    login, _, kind = text.partition(":")
    if not login or kind not in CREDIT_TYPES:
        sys.exit(f"credit {text!r}: use login:type, type one of {', '.join(CREDIT_TYPES)}")
    return {"login": login, "type": kind}


def merged_credits(existing, added):
    merged = [{"login": c["login"], "type": c["type"]} for c in existing]
    return merged + [c for c in added if c not in merged]


def fill_body(advisory, patched, cwes, credits):
    body = {"vulnerabilities": [dict(v, patched_versions=patched) for v in advisory["vulnerabilities"]]}
    if cwes:
        body["cwe_ids"] = sorted(set(advisory.get("cwe_ids") or []) | set(cwes))
    if credits:
        body["credits"] = merged_credits(advisory.get("credits") or [], credits)
    return body


def run_list(_args):
    advisories = api(f"{API}?per_page=100")
    for advisory in advisories:
        if advisory["state"] in OPEN_STATES:
            print(summary_line(advisory))


def run_show(args):
    advisory = fetch(args.ghsa)
    print(summary_line(advisory))
    print(advisory_url(args.ghsa))
    print(advisory.get("description") or "")


def run_fork(args):
    root = toplevel()
    if not root:
        sys.exit("not inside the Zenith git repository")
    fork, action = ensure_fork(args.ghsa)
    print(f"fork {action}: https://github.com/{fork}")
    if action == "created":
        wait_reachable(fork)
    name, remote_action = add_remote(root, args.ghsa, fork)
    print(f"remote {remote_action}: {name}")
    if subprocess.run(["git", "fetch", "-q", name], cwd=root).returncode != 0:
        sys.exit(f"git fetch {name} failed")
    print(f"next: python3 .claude/scripts/worktree.py {name} <desc>")


def run_fill(args):
    advisory = fetch(args.ghsa)
    credits = [parse_credit(c) for c in args.credit]
    updated = api("--method", "PATCH", f"{API}/{advisory_id(args.ghsa)}", body=fill_body(advisory, args.patched, args.cwe, credits))
    print(f"advisory filled, state {updated['state']}: {advisory_url(args.ghsa)}")


def main():
    parser = argparse.ArgumentParser(description="Work with the repository security advisories of Zenith")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("list", help="open advisories, one line each").set_defaults(run=run_list)
    show = commands.add_parser("show", help="summary and description of one advisory")
    show.add_argument("ghsa")
    show.set_defaults(run=run_show)
    fork = commands.add_parser("fork", help="create or reuse the private fork and add it as a git remote")
    fork.add_argument("ghsa")
    fork.set_defaults(run=run_fork)
    fill = commands.add_parser("fill", help="set patched version, CWE and credits, the state stays as it is")
    fill.add_argument("ghsa")
    fill.add_argument("--patched", required=True, help="patched version, e.g. the merge commit sha on dev")
    fill.add_argument("--cwe", action="append", default=[], help="CWE id, e.g. CWE-668")
    fill.add_argument("--credit", action="append", default=[], help="login:type, e.g. mbo:remediation_developer")
    fill.set_defaults(run=run_fill)
    args = parser.parse_args()
    args.run(args)


if __name__ == "__main__":
    main()
