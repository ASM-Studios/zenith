import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


class SplitRule(unittest.TestCase):
    def test_the_guard_rules_hold_no_line_limit(self):
        rules = json.loads((ROOT / ".claude/hooks/rules.json").read_text())

        self.assertEqual({"max_pr_lines", "max_file_lines", "size_exempt"} & rules.keys(), set())

    def test_the_split_by_responsibility_rule_is_written_in_the_guidelines(self):
        for path in ("CLAUDE.md", "CONTRIBUTING.md", ".claude/skills/zenith-pr/SKILL.md", ".claude/skills/zenith-review/SKILL.md"):
            self.assertIn("one reason to change", (ROOT / path).read_text(), path)

    def test_prs_are_sized_for_review(self):
        for path in ("CLAUDE.md", "CONTRIBUTING.md", ".claude/skills/zenith-pr/SKILL.md"):
            self.assertIn("200 to 500 changed lines", (ROOT / path).read_text(), path)


if __name__ == "__main__":
    unittest.main()
