import sys
import tempfile
import unittest
from pathlib import Path

HOOKS = Path(__file__).resolve().parent.parent / "hooks"
sys.path.insert(0, str(HOOKS))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import guard_git  # noqa: E402
import stack_base  # noqa: E402
import stack_rules  # noqa: E402
from test_stack_base import commit, publish, run  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent.parent


class StackRules(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.cwd = self.dir.name
        run(self.cwd, "init", "-b", "dev")
        commit(self.cwd, "root")
        publish(self.cwd, "dev")
        run(self.cwd, "switch", "-c", "cma/first")
        commit(self.cwd, "first")
        publish(self.cwd, "cma/first")
        run(self.cwd, "switch", "-c", "cma/second")
        commit(self.cwd, "second")

    def tearDown(self):
        self.dir.cleanup()

    def advance_dev(self):
        run(self.cwd, "switch", "-c", "cma/tmp", "origin/dev")
        commit(self.cwd, "newer")
        publish(self.cwd, "dev")

    def branch_from_dev(self):
        run(self.cwd, "switch", "-c", "cma/alone", "origin/dev")
        commit(self.cwd, "alone")

    def test_unmerged_ancestor_is_the_pushed_branch_below(self):
        self.assertEqual(stack_base.unmerged_ancestor(self.cwd), "origin/cma/first")

    def test_unmerged_ancestor_is_none_for_a_branch_cut_from_dev(self):
        self.branch_from_dev()

        self.assertIsNone(stack_base.unmerged_ancestor(self.cwd))

    def test_unmerged_ancestor_ignores_a_branch_already_in_dev(self):
        publish(self.cwd, "dev")

        self.assertIsNone(stack_base.unmerged_ancestor(self.cwd))

    def test_a_pr_into_dev_is_refused_with_the_branch_to_target(self):
        problem = stack_rules.check_base(self.cwd, "dev")

        self.assertIn("cma/first", problem[0])
        self.assertIn("--base cma/first", problem[1])

    def test_a_pr_into_the_unmerged_branch_is_allowed(self):
        self.assertIsNone(stack_rules.check_base(self.cwd, "cma/first"))

    def test_gh_pr_create_without_base_is_refused_on_a_stack(self):
        self.assertIsNotNone(stack_rules.check_pr_base(self.cwd, ["--title", "t"]))
        self.assertIsNone(stack_rules.check_pr_base(self.cwd, ["--base", "cma/first"]))

    def test_gh_pr_create_is_allowed_for_a_branch_cut_from_dev(self):
        self.branch_from_dev()

        self.assertIsNone(stack_rules.check_pr_base(self.cwd, ["--base", "dev"]))

    def test_push_up_to_date_with_dev_is_allowed(self):
        self.assertIsNone(stack_rules.check_fresh(self.cwd))

    def test_push_behind_dev_names_the_rebase_onto_command_for_a_stack(self):
        self.advance_dev()
        run(self.cwd, "switch", "cma/second")

        problem = stack_rules.check_fresh(self.cwd)

        self.assertIn("git rebase --onto origin/dev origin/cma/first", problem[1])

    def test_push_behind_dev_names_the_plain_rebase_without_a_stack(self):
        self.branch_from_dev()
        self.advance_dev()
        run(self.cwd, "switch", "cma/alone")

        self.assertIn("`git rebase origin/dev`", stack_rules.check_fresh(self.cwd)[1])

    def test_guard_blocks_a_push_behind_dev_with_the_rebase_command(self):
        self.advance_dev()
        run(self.cwd, "switch", "cma/second")

        verdict = guard_git.check("git push -u origin cma/second", self.cwd)

        self.assertIn("behind origin/dev", verdict[0])
        self.assertIn("git rebase --onto", verdict[1])

    def test_guard_blocks_a_gh_pr_create_into_dev_from_a_stack(self):
        command = 'gh pr create --base dev --title "feat(ci): b" --body "Closes #1"'

        self.assertIn("cma/first", guard_git.check(command, self.cwd)[0])


class StackDocs(unittest.TestCase):
    def test_the_stack_rule_is_written_in_the_guidelines(self):
        for path in ("CLAUDE.md", ".claude/skills/zenith-pr/SKILL.md", ".claude/skills/zenith-review/SKILL.md"):
            text = (ROOT / path).read_text()
            self.assertIn("unmerged branch", text, path)
            self.assertIn("rebased onto `dev`", text, path)

    def test_the_scout_reports_the_base_chain(self):
        self.assertIn("base chain", (ROOT / ".claude/agents/zenith-pr-scout.md").read_text())


if __name__ == "__main__":
    unittest.main()
