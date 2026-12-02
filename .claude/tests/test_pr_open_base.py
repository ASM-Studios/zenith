import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent / "tools" / "scripts"))

import pr_open  # noqa: E402


class StackedPr(unittest.TestCase):
    def test_a_stacked_pr_is_created_into_its_base_branch(self):
        pr = {"number": 6, "url": "u"}
        calls = []
        done = SimpleNamespace(returncode=0, stdout="", stderr="")
        with mock.patch.object(pr_open, "find_pr", side_effect=[None, pr]), mock.patch.object(
            pr_open, "gh", side_effect=lambda *a: calls.append(a) or done
        ):
            pr_open.open_or_update("b", "t", "body", None, "mbo/#1/base")
        self.assertEqual(calls[0][calls[0].index("--base") + 1], "mbo/#1/base")


if __name__ == "__main__":
    unittest.main()
