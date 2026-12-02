import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AGENTS = ROOT / "agents"
TIERS = json.loads((AGENTS / "tiers.json").read_text())


def split_frontmatter(text):
    _, head, body = text.split("---\n", 2)
    fields = dict(line.split(": ", 1) for line in head.splitlines() if ": " in line)
    return fields, head, body


def claude_roles():
    files = {}
    for role in sorted((AGENTS / "roles").glob("*.md")):
        fields, head, body = split_frontmatter(role.read_text())
        model = TIERS["claude"][fields["tier"]]
        files[f".claude/agents/{role.name}"] = f"---\n{head.replace('tier: ' + fields['tier'], 'model: ' + model)}---\n{body}"
    return files


def vibe_skills():
    files = {}
    for path in sorted((AGENTS / "skills").glob("*/*")):
        files[f".agents/skills/{path.parent.name}/{path.name}"] = path.read_text()
    return files


def vibe_config():
    server = '[[mcp_servers]]\nname = "zenith-gh"\ntransport = "stdio"\ncommand = "python3"\nargs = ["tools/mcp/zenith_gh.py"]\n'
    return {".vibe/config.toml": server}


def generated_files():
    return {**claude_roles(), **vibe_skills(), **vibe_config()}
