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


def skill_names():
    return sorted(path.parent.name for path in (AGENTS / "skills").glob("*/SKILL.md"))


def pointer_text():
    skills = "\n".join(f"- agents/skills/{name}/SKILL.md" for name in skill_names())
    return f"Follow the rules in AGENTS.md at the repo root. The procedures are in:\n\n{skills}\n"


def pointers():
    text = pointer_text()
    rule = f"---\nalwaysApply: true\n---\n{text}"
    return {
        "GEMINI.md": "@AGENTS.md\n\n" + text,
        ".cursor/rules/zenith.mdc": rule,
        ".github/copilot-instructions.md": text,
    }


def gemini_commands():
    files = {}
    for command in sorted((AGENTS / "commands").glob("*.md")):
        fields, _, body = split_frontmatter(command.read_text())
        prompt = body.strip().replace("$ARGUMENTS", "{{args}}")
        description = json.dumps(fields["description"])
        files[f".gemini/commands/{command.stem}.toml"] = f'description = {description}\nprompt = """\n{prompt}\n"""\n'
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
    return {**claude_roles(), **pointers(), **gemini_commands(), **vibe_skills(), **vibe_config()}
