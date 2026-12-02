import urllib.error
import urllib.request

REQUIRED_HEADERS = (
    "Strict-Transport-Security",
    "Content-Security-Policy",
    "X-Content-Type-Options",
    "Referrer-Policy",
    "Permissions-Policy",
)
TIMEOUT_SECONDS = 10


def missing_headers(headers):
    present = {name.lower() for name in headers}
    return sorted(name for name in REQUIRED_HEADERS if name.lower() not in present)


def published_port(binding):
    return int(binding.strip().rsplit(":", 1)[-1])


def check_headers(name, url):
    try:
        with urllib.request.urlopen(url, timeout=TIMEOUT_SECONDS) as response:
            missing = missing_headers(response.headers)
    except (urllib.error.URLError, OSError) as error:
        print(f"headers {name}: request failed ({error})")
        return False
    if missing:
        print(f"headers {name}: missing {', '.join(missing)}")
        return False
    print(f"headers {name}: ok")
    return True
