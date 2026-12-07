import re

GHSA_BRANCH = re.compile(r"^[a-z]{3}/(ghsa(-[a-z0-9]{4}){3})/")


def ghsa_of(branch):
    match = GHSA_BRANCH.match(branch or "")
    return match.group(1) if match else None


def advisory_id(ghsa):
    return "GHSA-" + ghsa[5:].lower()


def check_push_remote(remote, branches):
    for branch in branches:
        ghsa = ghsa_of(branch)
        if ghsa and remote != ghsa:
            return (
                "push of an advisory branch outside its private fork",
                f"Push it with `git push {ghsa} {branch}`; the fix stays private until the advisory is published.",
            )
    return None
