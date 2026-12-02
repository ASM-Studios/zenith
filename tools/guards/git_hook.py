import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import commit_rules  # noqa: E402
import push_rules  # noqa: E402
import review_stamp  # noqa: E402
from ci_stamp import git  # noqa: E402
from diff_scan import forbidden_hits  # noqa: E402


def refuse(problem):
    sys.stderr.write(f"zenith rules refused this: {problem[0]}. {problem[1]}\n")
    return 1


def commit_msg(path):
    message = commit_rules.clean_message(Path(path).read_text())
    return commit_rules.message_problem(message) or commit_rules.signoff_problem(message)


def layout_drift(cwd):
    if not any(name.startswith("agents/") for name in review_stamp.staged_files(cwd)):
        return []
    sys.path.insert(0, str(Path(cwd) / "agents"))
    import layouts
    import sync

    return sync.drifted(layouts.generated_files())


def pre_commit(cwd):
    hits = forbidden_hits(git(cwd, "diff", "--cached", "-M", "-U0") or "")
    if hits:
        return (hits[0], "Remove it, no AI attribution and no em dash.")
    stale = layout_drift(cwd)
    if stale:
        return (f"{stale[0]} is out of date", "Run `python3 agents/sync.py` and stage the result.")
    if not review_stamp.is_fresh(cwd):
        return (
            "commit without a zenith-review of the staged diff",
            "Run the zenith-review procedure on `git diff --cached`, then `python3 tools/guards/review_stamp.py <report file>`.",
        )
    return None


def pre_push(lines, cwd):
    for line in lines:
        fields = line.split()
        if len(fields) != 4:
            continue
        _, local_sha, remote_ref, _ = fields
        problem = push_rules.ref_problem(remote_ref)
        if problem is None and local_sha != push_rules.ZERO_SHA:
            problem = push_rules.content_problem(cwd, local_sha if local_sha != git(cwd, "rev-parse", "HEAD") else "HEAD")
        if problem:
            return problem
    return None


def main(argv, stdin):
    name, rest = argv[0], argv[1:]
    cwd = git(".", "rev-parse", "--show-toplevel") or "."
    if name == "commit-msg":
        problem = commit_msg(rest[0])
    elif name == "pre-commit":
        problem = pre_commit(cwd)
    elif name == "pre-push":
        problem = pre_push(stdin.read().splitlines(), cwd)
    else:
        return 0
    return refuse(problem) if problem else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:], sys.stdin))
