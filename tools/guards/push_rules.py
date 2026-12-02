import re

import ci_stamp
import size_rules
import stack_base
from hookio import RULES

ZERO_SHA = "0" * 40
BRANCH_FIX = "Name it `<trigram>/#<issue>/<desc>`, e.g. `mbo/#11/ci-pipeline`."


def branch_of(remote_ref):
    return remote_ref.removeprefix("refs/heads/") if remote_ref.startswith("refs/heads/") else None


def ref_problem(remote_ref):
    name = branch_of(remote_ref)
    if name is None:
        return None
    if name in RULES["protected_branches"]:
        return ("push to a protected branch", "Push your own branch and open a PR.")
    if not re.match(RULES["branch_pattern"], name):
        return ("branch name format", BRANCH_FIX)
    return None


def content_problem(cwd, sha="HEAD"):
    base = stack_base.stack_base(cwd) if sha == "HEAD" else stack_base.DEFAULT_BASE
    oversized = size_rules.size_problems(cwd, [f"{base}...{sha}"], sha)
    if oversized:
        return oversized[0]
    if not ci_stamp.is_fresh(cwd, sha):
        return (
            "push without a passing local CI run on this commit",
            "Run `python3 tools/guards/ci_local.py` (Docker or Node 24, any platform), then push.",
        )
    return None
