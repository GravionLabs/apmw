import os
import re
from pathlib import Path

import pytest

ROOT = Path(__file__).parent.parent
BUDGET = 8000
REFS = "docs/agents-md-refs"
NAMED = re.compile(r"[^\s`'\"()<>\[\]]*docs/agents-md-refs/[^\s`'\"()<>\[\]]+\.md")


def problems(root: Path) -> list[str]:
    agents, refs = [], []
    for current, dirs, files in os.walk(root):
        dirs[:] = [d for d in dirs if d != "node_modules" and not d.startswith(".")]
        if "AGENTS.md" in files:
            agents.append(Path(current) / "AGENTS.md")
    for owner in {root, *(a.parent for a in agents)}:
        refs.extend((owner / REFS).rglob("*.md"))

    found = []
    for path in sorted(agents + refs):
        size = len(path.read_text(encoding="utf-8"))
        if size > BUDGET:
            fix = "split it by topic" if path in refs else f"move what only some tasks need to {REFS}/<topic>.md"
            found.append(f"{path.relative_to(root).as_posix()}: {size} of {BUDGET} characters; {fix}")

    named = set()
    for path in agents:
        for name in NAMED.findall(path.read_text(encoding="utf-8")):
            named.update({(root / name).resolve(), (path.parent / name).resolve()})
    for ref in sorted(refs):
        if ref.resolve() not in named:
            name = ref.relative_to(root).as_posix()
            found.append(f'{name}: no AGENTS.md names it; add "Before <task>, read `{name}`" to AGENTS.md or delete it')
    return found


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def test_repository_agents_md_files_are_small_and_name_their_references():
    found = problems(ROOT)
    assert not found, "\n".join(found)


@pytest.mark.parametrize("file", ["AGENTS.md", "pkg/AGENTS.md", f"{REFS}/a.md", f"pkg/{REFS}/a.md"])
def test_file_over_budget_fails(tmp_path: Path, file: str):
    _write(tmp_path / "AGENTS.md", f"Before x, read `{REFS}/a.md`.\n")
    _write(tmp_path / "pkg" / "AGENTS.md", f"Before x, read `{REFS}/a.md`.\n")
    _write(tmp_path / REFS / "a.md", "a\n")
    _write(tmp_path / "pkg" / REFS / "a.md", "a\n")
    _write(tmp_path / file, f"{REFS}/a.md".ljust(BUDGET, "x"))
    assert problems(tmp_path) == []
    _write(tmp_path / file, f"{REFS}/a.md".ljust(BUDGET + 1, "x"))
    [message] = problems(tmp_path)
    assert message.startswith(f"{file}: {BUDGET + 1} of {BUDGET} characters; ")
    assert ("split it" if REFS in file else "move what") in message


@pytest.mark.parametrize("folder", ["", "pkg/"])
def test_reference_file_not_named_fails(tmp_path: Path, folder: str):
    _write(tmp_path / "AGENTS.md", "# root\n")
    _write(tmp_path / folder / "AGENTS.md", "# rules\n")
    _write(tmp_path / folder / REFS / "a.md", "a\n")
    [message] = problems(tmp_path)
    assert message.startswith(f"{folder}{REFS}/a.md: no AGENTS.md names it; add ")
    _write(tmp_path / folder / "AGENTS.md", f"Before x, read [a]({REFS}/a.md).\n")
    assert problems(tmp_path) == []


def test_naming_a_nested_reference_does_not_name_the_root_one(tmp_path: Path):
    _write(tmp_path / "AGENTS.md", f"Before x, read `pkg/{REFS}/a.md`.\n")
    _write(tmp_path / REFS / "a.md", "a\n")
    _write(tmp_path / "pkg" / REFS / "a.md", "a\n")
    _write(tmp_path / "pkg" / "AGENTS.md", "# pkg\n")
    [message] = problems(tmp_path)
    assert message.startswith(f"{REFS}/a.md: ")
