import subprocess
import sys
import unittest
from pathlib import Path
from unittest import mock

SCRIPTS = Path(__file__).resolve().parent.parent / "scripts"
sys.path.insert(0, str(SCRIPTS))

import pr_open  # noqa: E402


def done():
    return subprocess.CompletedProcess([], 0, "", "")


class PrOpenBase(unittest.TestCase):
    def test_creates_the_pr_into_the_given_base(self):
        pr = {"number": 6, "url": "u"}
        calls = []
        with mock.patch.object(pr_open, "find_pr", side_effect=[None, pr]), mock.patch.object(
            pr_open, "gh", side_effect=lambda *a: calls.append(a) or done()
        ):
            pr_open.open_or_update("b", "t", "body", None, "cma/first")
        self.assertEqual(calls[0][calls[0].index("--base") + 1], "cma/first")

    def test_retargets_an_existing_pr_whose_base_differs(self):
        pr = {"number": 5, "url": "u", "baseRefName": "dev"}
        calls = []
        with mock.patch.object(pr_open, "find_pr", return_value=pr), mock.patch.object(
            pr_open, "gh", side_effect=lambda *a: calls.append(a) or done()
        ):
            pr_open.open_or_update("b", "t", "body", None, "cma/first")
        self.assertEqual(calls[0][-2:], ("--base", "cma/first"))

    def test_chooses_the_unmerged_ancestor_as_base(self):
        with mock.patch.object(pr_open, "unmerged_ancestor", return_value="origin/cma/first"):
            self.assertEqual(pr_open.base_of("."), "cma/first")
        with mock.patch.object(pr_open, "unmerged_ancestor", return_value=None):
            self.assertEqual(pr_open.base_of("."), "dev")


if __name__ == "__main__":
    unittest.main()
