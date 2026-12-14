import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "hooks"))

import docker_socket  # noqa: E402

RYUK_OFF = ["-e", "TESTCONTAINERS_RYUK_DISABLED=true"]


class DockerSocketArgs(unittest.TestCase):
    def test_unset_docker_host_mounts_the_default_socket(self):
        self.assertEqual(
            docker_socket.run_args(None),
            ["-v", "/var/run/docker.sock:/var/run/docker.sock", *RYUK_OFF],
        )

    def test_empty_docker_host_mounts_the_default_socket(self):
        self.assertEqual(docker_socket.run_args(""), docker_socket.run_args(None))

    def test_unix_docker_host_mounts_that_socket_as_the_container_default(self):
        self.assertEqual(
            docker_socket.run_args("unix:///run/user/1000/docker.sock"),
            ["-v", "/run/user/1000/docker.sock:/var/run/docker.sock", *RYUK_OFF],
        )

    def test_tcp_docker_host_is_forwarded_without_a_mount(self):
        self.assertEqual(
            docker_socket.run_args("tcp://10.0.0.5:2375"),
            ["-e", "DOCKER_HOST=tcp://10.0.0.5:2375", *RYUK_OFF],
        )

    def test_ssh_docker_host_is_forwarded_without_a_mount(self):
        self.assertNotIn("-v", docker_socket.run_args("ssh://user@host"))


if __name__ == "__main__":
    unittest.main()
