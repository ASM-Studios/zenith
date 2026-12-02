import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

TRAILER = "Co-Authored" + "-By"
ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "tools" / "guards"))
sys.path.insert(0, str(ROOT / "tools" / "scripts"))
sys.path.insert(0, str(ROOT / "agents"))

import commit_rules  # noqa: E402
import git_hook  # noqa: E402


def run(cwd, *command, **options):
    return subprocess.run(command, cwd=cwd, capture_output=True, text=True, **options)


class CommitMessageRules(unittest.TestCase):
    def test_comment_lines_and_scissors_are_dropped(self):
        raw = "feat(api): add x\n\n# Please enter\nSigned-off-by: A <a@b.c>\n# ------------------------ >8 ------------------------\ndiff"
        self.assertEqual(commit_rules.clean_message(raw), "feat(api): add x\n\nSigned-off-by: A <a@b.c>")

    def test_merge_revert_and_fixup_subjects_skip_the_format(self):
        for subject in ("Merge branch 'x' into y", 'Revert "feat(api): add x"', "fixup! feat(api): add x"):
            self.assertIsNone(commit_rules.message_problem(subject))
            self.assertIsNone(commit_rules.signoff_problem(subject))

    def test_forbidden_text_is_refused_even_in_a_merge_subject(self):
        self.assertIn(TRAILER, commit_rules.message_problem(f"Merge x\n\n{TRAILER}: B")[0])

    def test_a_body_line_is_refused(self):
        self.assertEqual(commit_rules.message_problem("feat(api): add x\n\nwhy")[0], "commit message format")

    def test_a_message_without_trailer_has_no_sign_off(self):
        self.assertEqual(commit_rules.signoff_problem("feat(api): add x")[0], "commit without sign-off")


class LayoutDrift(unittest.TestCase):
    def test_a_commit_touching_agents_is_refused_when_a_layout_is_stale(self):
        with mock.patch.object(git_hook.review_stamp, "staged_files", return_value=["agents/roles/x.md"]), mock.patch(
            "sync.drifted", return_value=[".vibe/config.toml"]
        ), mock.patch.object(git_hook, "git", return_value=""):
            self.assertIn(".vibe/config.toml is out of date", git_hook.pre_commit(str(ROOT))[0])

    def test_a_commit_outside_agents_skips_the_layout_check(self):
        with mock.patch.object(git_hook.review_stamp, "staged_files", return_value=["README.md"]):
            self.assertEqual(git_hook.layout_drift(str(ROOT)), [])


class GitHooks(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmp.name) / "work"
        self.remote = Path(self.tmp.name) / "remote.git"
        self.repo.mkdir()
        for folder in ("tools/guards", "tools/scripts", ".githooks"):
            shutil.copytree(ROOT / folder, self.repo / folder, ignore=shutil.ignore_patterns("__pycache__"))
        run(self.repo, "git", "init", "-q", "-b", "mbo/#1/work")
        run(self.repo, "git", "config", "core.hooksPath", ".githooks")
        run(self.repo, "git", "config", "user.email", "a@b.c")
        run(self.repo, "git", "config", "user.name", "A")
        run(self.tmp.name, "git", "init", "-q", "--bare", str(self.remote))
        run(self.repo, "git", "remote", "add", "origin", str(self.remote))

    def tearDown(self):
        self.tmp.cleanup()

    def stage(self, text):
        (self.repo / "note.md").write_text(text)
        run(self.repo, "git", "add", "note.md")

    def review(self):
        template = run(self.repo, sys.executable, "tools/guards/review_stamp.py", "template").stdout
        report = self.repo / "report.txt"
        report.write_text(template.replace("<merge | merge after fixes | needs rework>", "merge"))
        return run(self.repo, sys.executable, "tools/guards/review_stamp.py", str(report))

    def commit(self, message="docs(docs): add note"):
        return run(self.repo, "git", "commit", "-s", "-m", message)

    def test_a_commit_without_review_is_refused(self):
        self.stage("note\n")
        done = self.commit()
        self.assertNotEqual(done.returncode, 0)
        self.assertIn("zenith-review", done.stderr)

    def test_a_commit_with_review_passes(self):
        self.stage("note\n")
        self.assertEqual(self.review().returncode, 0, self.review().stderr)
        self.assertEqual(self.commit().returncode, 0)

    def test_a_staged_em_dash_is_refused(self):
        self.stage("a " + chr(0x2014) + " b\n")
        self.assertIn("added line contains", self.commit().stderr)

    def test_ai_attribution_in_the_message_is_refused(self):
        self.stage("note\n")
        self.review()
        done = self.commit(f"docs(docs): add note\n\n{TRAILER}: Bot <b@c.d>")
        self.assertNotEqual(done.returncode, 0)
        self.assertIn(TRAILER, done.stderr)

    def test_a_commit_without_sign_off_is_refused(self):
        self.stage("note\n")
        self.review()
        done = run(self.repo, "git", "commit", "-m", "docs(docs): add note")
        self.assertIn("sign-off", done.stderr)

    def test_a_push_to_dev_is_refused(self):
        self.stage("note\n")
        self.review()
        self.commit()
        done = run(self.repo, "git", "push", "origin", "HEAD:dev")
        self.assertNotEqual(done.returncode, 0)
        self.assertIn("protected branch", done.stderr)

    def test_a_push_without_local_ci_is_refused_then_allowed_with_the_stamp(self):
        self.stage("note\n")
        self.review()
        self.commit()
        refused = run(self.repo, "git", "push", "origin", "HEAD")
        self.assertIn("local CI", refused.stderr)
        stamp = run(self.repo, "git", "rev-parse", "--git-path", "zenith-ci-ok").stdout.strip()
        tree = run(self.repo, "git", "rev-parse", "HEAD^{tree}").stdout.strip()
        (self.repo / stamp).write_text(tree)
        self.assertEqual(run(self.repo, "git", "push", "origin", "HEAD").returncode, 0)

    def test_a_badly_named_branch_is_refused(self):
        self.stage("note\n")
        self.review()
        self.commit()
        done = run(self.repo, "git", "push", "origin", "HEAD:wip")
        self.assertIn("branch name format", done.stderr)


if __name__ == "__main__":
    unittest.main()
