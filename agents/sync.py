import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from layouts import ROOT, generated_files  # noqa: E402


def drifted(files):
    return [name for name, content in files.items() if not (ROOT / name).is_file() or (ROOT / name).read_text() != content]


def write(files):
    for name, content in files.items():
        target = ROOT / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content)


def main(argv):
    files = generated_files()
    if "--check" in argv:
        stale = drifted(files)
        for name in stale:
            sys.stderr.write(f"out of date: {name}, run python3 agents/sync.py\n")
        return 1 if stale else 0
    write(files)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
