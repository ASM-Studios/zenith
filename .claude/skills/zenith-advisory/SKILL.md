---
name: zenith-advisory
description: Patch a Zenith repository security advisory (GHSA) in its temporary private fork. Use when asked to fix, patch or resolve a GitHub security advisory, a GHSA id, or a vulnerability that has not been published yet.
---

# Patch a security advisory

A draft advisory describes a vulnerability that is not public yet. It is fixed in the advisory's *temporary private fork*, with the same gates as a `zenith-pr` PR. Nothing public may describe it before it is published: no issue, PR, branch, comment or commit text in `ASM-Studios/zenith` that names the flaw.

## Steps

1. **Pick and read.** Run `python3 .claude/scripts/advisory.py list` (open advisories, severity, fork) and `python3 .claude/scripts/advisory.py show <GHSA>` (summary, URL, description). Read the Finding, Fix and Acceptance criteria sections and note the advisories it refers to. Each linked advisory is fixed in its own fork. Done when you can state the fix and every acceptance criterion.
2. **Fork and branch.** Creating the fork creates a repository, so ask the user first. Then `python3 .claude/scripts/advisory.py fork <GHSA>` creates the fork or reuses the existing one, waits until it is reachable (up to 5 minutes), adds it as the git remote `ghsa-<id>` and fetches it. Then `python3 .claude/scripts/worktree.py <GHSA> <desc>` cuts `<trigram>/ghsa-<id>/<desc>` from `origin/dev` in its own worktree. There is no public issue: the advisory replaces it. Done when the worktree exists and `git remote -v` lists the fork.
3. **Plan.** As in `zenith-pr` step 3, in plan mode. Every part is sensitive: implement it yourself on the default model, never on a low-cost sub-agent, and consult the advisor before leaving plan mode. One advisory is one PR in its fork. Done when the plan is approved.
4. **Proof first.** Turn each acceptance criterion into a check that fails on the vulnerable code and passes on the fix: a vitest test next to the module, a case in `.claude/tests`, or `python3 .claude/scripts/smoke.py --expect <service>:<regex>` for compose, nginx and runtime criteria. Run it before the fix and quote the red result. Done when every criterion has a red check.
5. **Fix, simplify, review, commit.** Follow `zenith-pr` steps 5 to 9: clean code, `check_summary.py`, simplify, `prepare_commit.py`, `zenith-review` stamp, `git commit -s`. Commit subjects describe the change, not the attack (`fix(infra): bind the api port to localhost`, not `fix(infra): stop nginx bypass`). Quote the green result of each proof. Done when every check of step 4 is green and the work is committed.
6. **Local CI is the only CI.** No CI or integration runs in a private fork. Run `python3 .claude/hooks/ci_local.py` and fix any red run. Then push to the fork, never to `origin`: `git push -u ghsa-<id> <branch>`. Done when `local CI passed` is printed and the branch is on the fork.
7. **Open the PR in the fork.** Run `python3 .claude/scripts/pr_open.py [--body-file <file>]`. It finds the fork from the branch name, opens the PR into `dev` as a draft with an `Advisory GHSA-<id>` line in place of `Closes #<issue>`, and does not wait for checks. The rest of the body follows `zenith-pr` Descriptions. Hand over the fork PR URL and the advisory URL. Ask whether the user reviewed the PR by hand and wants it ready. Only on a yes, run `pr_open.py --ready`. An advisory admin (the user) merges it from the advisory page.
8. **Fill in, keep draft.** After the merge, take the merge commit on `origin/dev` and run `python3 .claude/scripts/advisory.py fill <GHSA> --patched <sha> [--cwe CWE-<n>] [--credit <login>:<type>]`. Existing CWEs and credits are kept, and the state is never changed. Done when it prints the advisory URL with state `draft`. Then ask the user whether to publish it. Publishing stays their call, done on the advisory page.

## Rules

- **No leak before publication.** The advisory, its fork and its PR hold the details. No public issue, PR, branch or comment mentions the flaw until the advisory is published.
- **The guard knows the fork.** It accepts `<trigram>/ghsa-<id>/<desc>` branches and an `Advisory GHSA-<id>` PR body, and it refuses to push an advisory branch to any remote but `ghsa-<id>`. Review stamp, sign-off, CI stamp and the no-force-push rule are unchanged.
- **One PR per fork.** The advisory merges every open PR of its fork at once. Keep a single one, rebased onto `dev` when `dev` moves (the user runs any force-push).

## Feedback log

Corrections from the team, newest first. `zenith-guidelines` adds to it.
