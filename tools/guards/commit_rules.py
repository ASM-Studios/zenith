import re

from git_message import forbidden_in
from hookio import RULES

GENERATED_SUBJECTS = ("Merge ", 'Revert "', "fixup! ", "squash! ")
SCISSORS = "# ------------------------ >8 ------------------------"
FORMAT_FIX = "One line: `type(scope): desc`, no body, type in feat|fix|docs|evol|test|chore, scope in core|api|web|mobile|infra|ci|data|docs."


def clean_message(raw):
    kept = []
    for line in raw.splitlines():
        if line == SCISSORS:
            break
        if not line.startswith("#"):
            kept.append(line)
    return "\n".join(kept).strip()


def message_problem(message):
    bad = forbidden_in(message)
    if bad:
        return (f"commit text contains {bad!r}", "Remove it, no AI attribution and no em dash.")
    lines = [line for line in message.splitlines() if line.strip()]
    subject = lines[0] if lines else ""
    if subject.startswith(GENERATED_SUBJECTS):
        return None
    trailers_only = all(line.startswith("Signed-off-by:") for line in lines[1:])
    if not re.match(RULES["commit_pattern"], subject) or not trailers_only:
        return ("commit message format", FORMAT_FIX)
    return None


def signoff_problem(message):
    lines = [line for line in message.splitlines() if line.strip()]
    if lines and lines[0].startswith(GENERATED_SUBJECTS):
        return None
    if not any(line.startswith("Signed-off-by:") for line in lines):
        return ("commit without sign-off", "Add `-s` (git commit -s).")
    return None
