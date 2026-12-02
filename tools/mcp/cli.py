import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import gh_calls  # noqa: E402


def build_parser():
    parser = argparse.ArgumentParser(description="Zenith GitHub lookups for agents without MCP.")
    commands = parser.add_subparsers(dest="command", required=True)
    board = commands.add_parser("pr-board", help="open PRs with CI state")
    board.add_argument("--author", default="@me")
    failure = commands.add_parser("ci-failure", help="first error lines of a failed run")
    failure.add_argument("repo")
    failure.add_argument("run_id")
    return parser


def main(argv=None):
    args = build_parser().parse_args(argv)
    try:
        if args.command == "pr-board":
            result = gh_calls.pr_board(args.author)
        else:
            result = gh_calls.ci_failure(args.repo, args.run_id)
    except (RuntimeError, OSError) as exc:
        sys.stderr.write(f"{type(exc).__name__}: {exc}\n")
        return 1
    print(json.dumps(result, separators=(",", ":")))
    return 0


if __name__ == "__main__":
    sys.exit(main())
