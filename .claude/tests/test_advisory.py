import sys
import unittest
from pathlib import Path
from unittest import mock

SCRIPTS = Path(__file__).resolve().parent.parent / "scripts"
sys.path.insert(0, str(SCRIPTS))

import advisory  # noqa: E402

DRAFT = {
    "ghsa_id": "GHSA-m778-5pfx-j9v3",
    "state": "draft",
    "severity": "medium",
    "summary": "s",
    "private_fork": None,
    "cwe_ids": ["CWE-668"],
    "credits": [{"login": "mbo", "type": "finder"}],
    "vulnerabilities": [
        {"package": {"ecosystem": "other", "name": "ASM-Studios/zenith"}, "patched_versions": None, "vulnerable_version_range": None}
    ],
}


class Advisory(unittest.TestCase):
    def test_normalises_the_id_for_the_api(self):
        self.assertEqual(advisory.advisory_id("ghsa-M778-5pfx-j9v3"), "GHSA-m778-5pfx-j9v3")

    def test_fill_never_changes_the_state(self):
        body = advisory.fill_body(DRAFT, "abc123", ["CWE-284"], [{"login": "x", "type": "remediation_developer"}])
        self.assertNotIn("state", body)

    def test_fill_sets_the_patched_version_on_every_vulnerability(self):
        body = advisory.fill_body(DRAFT, "abc123", [], [])
        self.assertEqual([v["patched_versions"] for v in body["vulnerabilities"]], ["abc123"])
        self.assertEqual(body["vulnerabilities"][0]["package"]["name"], "ASM-Studios/zenith")

    def test_fill_keeps_existing_cwes_and_credits(self):
        body = advisory.fill_body(DRAFT, "abc123", ["CWE-284"], [{"login": "mbo", "type": "finder"}, {"login": "x", "type": "tool"}])
        self.assertEqual(body["cwe_ids"], ["CWE-284", "CWE-668"])
        self.assertEqual(body["credits"], [{"login": "mbo", "type": "finder"}, {"login": "x", "type": "tool"}])

    def test_fill_leaves_cwes_and_credits_out_when_none_are_given(self):
        self.assertEqual(set(advisory.fill_body(DRAFT, "abc123", [], [])), {"vulnerabilities"})

    def test_rejects_a_credit_with_an_unknown_type(self):
        self.assertEqual(advisory.parse_credit("mbo:finder"), {"login": "mbo", "type": "finder"})
        for text in ("mbo", "mbo:author", ":finder"):
            with self.assertRaises(SystemExit):
                advisory.parse_credit(text)

    def test_reuses_the_fork_the_advisory_already_has(self):
        forked = dict(DRAFT, private_fork={"full_name": "ASM-Studios/zenith-ghsa-m778"})
        with mock.patch.object(advisory, "api", return_value=forked) as api:
            self.assertEqual(advisory.ensure_fork("GHSA-m778-5pfx-j9v3"), ("ASM-Studios/zenith-ghsa-m778", "exists"))
        self.assertEqual(api.call_count, 1)

    def test_creates_the_fork_when_the_advisory_has_none(self):
        with mock.patch.object(advisory, "api", side_effect=[DRAFT, {"full_name": "o/f"}]) as api:
            self.assertEqual(advisory.ensure_fork("GHSA-m778-5pfx-j9v3"), ("o/f", "created"))
        self.assertEqual(api.call_args.args, ("--method", "POST", f"{advisory.API}/GHSA-m778-5pfx-j9v3/forks"))

    def test_builds_the_fork_url_in_the_same_scheme_as_origin(self):
        self.assertEqual(advisory.fork_url("git@github.com:ASM-Studios/zenith.git", "ASM-Studios/zenith-ghsa-x"), "git@github.com:ASM-Studios/zenith-ghsa-x.git")
        self.assertEqual(advisory.fork_url(None, "o/f"), "https://github.com/o/f.git")

    def test_keeps_an_existing_remote(self):
        with mock.patch.object(advisory, "git", return_value="git@github.com:o/f.git") as git:
            self.assertEqual(advisory.add_remote(".", "GHSA-m778-5pfx-j9v3", "o/f"), ("ghsa-m778-5pfx-j9v3", "exists"))
        self.assertEqual(git.call_count, 1)


if __name__ == "__main__":
    unittest.main()
