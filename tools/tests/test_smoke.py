import argparse
import io
import json
import sys
import tempfile
import unittest
import urllib.error
from contextlib import redirect_stdout
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parent.parent.parent / "tools"
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT / "guards"))

import lint_ts  # noqa: E402
import smoke  # noqa: E402
import smoke_headers  # noqa: E402

ALL_HEADERS = {name.lower(): "value" for name in smoke_headers.REQUIRED_HEADERS}


class ComposeState(unittest.TestCase):
    def test_parses_line_delimited_and_array_json(self):
        rows = [{"Service": "api"}, {"Service": "db"}]
        self.assertEqual(smoke.parse_ps("\n".join(json.dumps(r) for r in rows)), rows)
        self.assertEqual(smoke.parse_ps(json.dumps(rows)), rows)
        self.assertEqual(smoke.parse_ps(""), [])

    def test_classifies_containers(self):
        cases = [
            ({"State": "running", "Health": "healthy"}, "ready"),
            ({"State": "running", "Health": ""}, "ready"),
            ({"State": "running", "Health": "starting"}, "waiting"),
            ({"State": "running", "Health": "unhealthy"}, "failed"),
            ({"State": "exited", "ExitCode": 0}, "ready"),
            ({"State": "exited", "ExitCode": 1}, "failed"),
            ({"State": "restarting"}, "waiting"),
        ]
        for container, expected in cases:
            self.assertEqual(smoke.container_state(container), expected, container)

    def test_stops_dependents_before_their_dependencies(self):
        depends = {"api": {"migrate", "redis"}, "migrate": {"db"}, "worker": {"redis"}, "db": set(), "redis": set()}
        order = smoke.stop_order(depends)
        self.assertEqual(sorted(order), sorted(depends))
        for service, deps in depends.items():
            for dep in deps:
                self.assertLess(order.index(service), order.index(dep), f"{service} before {dep}")

    def test_stop_order_terminates_on_a_cycle(self):
        self.assertEqual(sorted(smoke.stop_order({"a": {"b"}, "b": {"a"}})), ["a", "b"])

    def test_only_a_quick_zero_exit_is_graceful(self):
        self.assertEqual(smoke.stop_verdict(200, 0), "graceful")
        self.assertIn("exit 137", smoke.stop_verdict(10_300, 137))
        self.assertIn("not graceful", smoke.stop_verdict(6000, 0))

    def test_parses_expected_log_lines(self):
        service, pattern = smoke.parse_expect("worker:worker heartbeat")
        self.assertEqual(service, "worker")
        self.assertTrue(pattern.search('{"msg":"worker heartbeat"}'))
        with self.assertRaises(argparse.ArgumentTypeError):
            smoke.parse_expect("no-pattern")


class LintHook(unittest.TestCase):
    def payload(self, path):
        return {"tool_input": {"file_path": str(path)}}

    def test_targets_existing_typescript_files_only(self):
        tmp = Path(tempfile.mkdtemp())
        for name in ("a.ts", "b.py", "node_modules/c.ts"):
            (tmp / name).parent.mkdir(parents=True, exist_ok=True)
            (tmp / name).touch()
        self.assertEqual(lint_ts.target(self.payload(tmp / "a.ts")), tmp / "a.ts")
        self.assertIsNone(lint_ts.target(self.payload(tmp / "b.py")))
        self.assertIsNone(lint_ts.target(self.payload(tmp / "node_modules/c.ts")))
        self.assertIsNone(lint_ts.target(self.payload(tmp / "missing.ts")))
        self.assertIsNone(lint_ts.target({}))

    def test_skips_silently_when_oxlint_is_not_installed(self):
        tmp = Path(tempfile.mkdtemp())
        (tmp / "a.ts").touch()
        with mock.patch.object(lint_ts, "toplevel", return_value=tmp):
            self.assertIsNone(lint_ts.lint(tmp / "a.ts"))


class SecurityHeaders(unittest.TestCase):
    def test_reports_nothing_missing_when_all_headers_are_present_in_any_case(self):
        headers = {name.upper(): "value" for name in smoke_headers.REQUIRED_HEADERS}
        self.assertEqual(smoke_headers.missing_headers(headers), [])

    def test_lists_the_absent_headers_in_sorted_order(self):
        missing = smoke_headers.missing_headers({"Referrer-Policy": "no-referrer"})
        expected = sorted(name for name in smoke_headers.REQUIRED_HEADERS if name != "Referrer-Policy")
        self.assertEqual(missing, expected)

    def test_reads_the_host_port_from_a_compose_port_binding(self):
        self.assertEqual(smoke_headers.published_port("0.0.0.0:9090\n"), 9090)
        self.assertEqual(smoke_headers.published_port("[::]:8080"), 8080)

    def test_check_headers_reports_a_failed_request_as_false(self):
        output = io.StringIO()
        failure = mock.patch("urllib.request.urlopen", side_effect=urllib.error.URLError("refused"))
        with failure, redirect_stdout(output):
            self.assertFalse(smoke_headers.check_headers("web", "http://localhost:8080/"))
        self.assertIn("headers web: request failed", output.getvalue())

    def test_check_headers_is_true_when_the_response_carries_every_header(self):
        response = mock.MagicMock()
        response.__enter__.return_value.headers = ALL_HEADERS
        output = io.StringIO()
        with mock.patch("urllib.request.urlopen", return_value=response), redirect_stdout(output):
            self.assertTrue(smoke_headers.check_headers("api", "http://localhost:3000/ping"))
        self.assertEqual(output.getvalue().strip(), "headers api: ok")


if __name__ == "__main__":
    unittest.main()
