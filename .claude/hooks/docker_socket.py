DEFAULT_SOCKET = "/var/run/docker.sock"
UNIX_PREFIX = "unix://"
RYUK_OFF = ["-e", "TESTCONTAINERS_RYUK_DISABLED=true"]


def run_args(docker_host):
    if not docker_host:
        return ["-v", f"{DEFAULT_SOCKET}:{DEFAULT_SOCKET}", *RYUK_OFF]
    if docker_host.startswith(UNIX_PREFIX):
        return ["-v", f"{docker_host[len(UNIX_PREFIX):]}:{DEFAULT_SOCKET}", *RYUK_OFF]
    return ["-e", f"DOCKER_HOST={docker_host}", *RYUK_OFF]
