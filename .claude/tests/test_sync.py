import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

AGENTS = Path(__file__).resolve().parent.parent.parent / "agents"
sys.path.insert(0, str(AGENTS))

import layouts  # noqa: E402
import sync  # noqa: E402


class GeneratedLayouts(unittest.TestCase):
    def test_committed_layouts_match_the_sources(self):
        self.assertEqual(sync.drifted(layouts.generated_files()), [])

    def test_a_role_tier_becomes_the_claude_model(self):
        roles = layouts.claude_roles()
        self.assertIn("model: haiku\n", roles[".claude/agents/zenith-pr-scout.md"])
        self.assertIn("model: sonnet\n", roles[".claude/agents/zenith-reviewer.md"])

    def test_no_generated_role_keeps_a_tier_key(self):
        self.assertTrue(all("tier:" not in text for text in layouts.claude_roles().values()))

    def test_gemini_commands_use_the_args_placeholder(self):
        toml = layouts.gemini_commands()[".gemini/commands/ci-triage.toml"]
        self.assertIn("{{args}}", toml)
        self.assertNotIn("$ARGUMENTS", toml)

    def test_every_pointer_lists_every_skill(self):
        for text in layouts.pointers().values():
            for name in layouts.skill_names():
                self.assertIn(f"agents/skills/{name}/SKILL.md", text)


class SyncCommand(unittest.TestCase):
    def test_check_fails_when_a_generated_file_changed(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(sync, "ROOT", Path(tmp)):
            self.assertEqual(sync.main(["--check"]), 1)
            self.assertEqual(sync.main([]), 0)
            self.assertEqual(sync.main(["--check"]), 0)
            (Path(tmp) / "GEMINI.md").write_text("edited")
            self.assertEqual(sync.main(["--check"]), 1)


if __name__ == "__main__":
    unittest.main()
