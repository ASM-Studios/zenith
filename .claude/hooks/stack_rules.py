from gh_rules import option
from stack_base import DEFAULT_BASE, behind_dev, unmerged_ancestor

DEV = DEFAULT_BASE.removeprefix("origin/")


def branch_of(ref):
    return ref.removeprefix("origin/")


def check_base(cwd, base):
    ancestor = unmerged_ancestor(cwd)
    if ancestor and base == DEV:
        target = branch_of(ancestor)
        return (
            f"PR into {DEV} that contains the unmerged branch {target}",
            f"Target it: `--base {target}`. After it merges, `git rebase --onto {DEFAULT_BASE} <its old tip>` then change the base to {DEV}.",
        )
    return None


def check_pr_base(cwd, args):
    return check_base(cwd, option(args, ["--base", "-B"]) or DEV)


def check_fresh(cwd):
    if not behind_dev(cwd):
        return None
    ancestor = unmerged_ancestor(cwd)
    command = f"git rebase --onto {DEFAULT_BASE} {ancestor}" if ancestor else f"git rebase {DEFAULT_BASE}"
    return (
        f"push of a branch behind {DEFAULT_BASE}",
        f"Fetch, then run `{command}`, bottom branch of the stack first, and push again.",
    )
