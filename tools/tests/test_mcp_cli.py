import json
import os
import shlex
import subprocess
import sys
import unittest
from pathlib import Path

CLI = Path(__file__).resolve().parent.parent.parent / "tools" / "mcp" / "cli.py"
FAKE = Path(__file__).resolve().parent / "fake_gh.py"


def run(*args):
    env = dict(os.environ, ZENITH_GH=f"{shlex.quote(sys.executable)} {shlex.quote(str(FAKE))}")
    return subprocess.run([sys.executable, str(CLI), *args], capture_output=True, text=True, env=env, timeout=30)


class Cli(unittest.TestCase):
    def test_pr_board_prints_the_same_board_as_the_mcp_tool(self):
        done = run("pr-board")
        self.assertEqual(done.returncode, 0)
        self.assertEqual(json.loads(done.stdout)[0]["ci"], "red")

    def test_ci_failure_prints_only_error_lines(self):
        done = run("ci-failure", "zenith", "9")
        self.assertEqual(json.loads(done.stdout)["first_errors"], ["job | ERROR: build timed out"])

    def test_a_missing_argument_fails(self):
        self.assertNotEqual(run("ci-failure").returncode, 0)


if __name__ == "__main__":
    unittest.main()
