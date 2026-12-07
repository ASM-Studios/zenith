import re
from typing import NamedTuple

from repo import REPO, git

from advisory_rules import advisory_id, ghsa_of

__all__ = ["Target", "advisory_id", "ghsa_of", "repo_of_url", "target_of"]

GITHUB_REPO = re.compile(r"github\.com[:/](?P<repo>[^/]+/[^/]+?)(\.git)?/?$")


class Target(NamedTuple):
    repo: str | None
    remote: str
    waits_for_checks: bool


def repo_of_url(url):
    match = GITHUB_REPO.search(url or "")
    return match.group("repo") if match else None


def target_of(root, branch):
    ghsa = ghsa_of(branch)
    if not ghsa:
        return Target(REPO, "origin", True)
    return Target(repo_of_url(git(root, "remote", "get-url", ghsa)), ghsa, False)
