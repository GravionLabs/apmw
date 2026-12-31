import os
from pathlib import Path

import pytest

ROOT = Path(__file__).parent.parent
ROOT_BUDGET = 8000
NESTED_BUDGET = 2000
REFS = "docs/agents-md-refs"
SKIPPED = {"node_modules", "fixtures", "templates", "skills"}


def problems(root: Path) -> list[str]:
    found = []
    for current, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in SKIPPED and not d.startswith("."))
        folder = Path(current)
        if (folder / REFS).exists():
            name = (folder / REFS).relative_to(root).as_posix()
            found.append(f"{name}: delete it; a rule goes into the AGENTS.md of the folder it holds for")
        if "AGENTS.md" in files:
            path = folder / "AGENTS.md"
            size = len(path.read_text(encoding="utf-8"))
            budget = ROOT_BUDGET if folder == root else NESTED_BUDGET
            if size > budget:
                name = path.relative_to(root).as_posix()
                found.append(f"{name}: {size} of {budget} characters; drop what the code or a check already says")
    return found


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def test_repository_agents_md_files_are_small_and_have_no_references():
    found = problems(ROOT)
    assert not found, "\n".join(found)


@pytest.mark.parametrize(("file", "budget"), [("AGENTS.md", ROOT_BUDGET), ("pkg/AGENTS.md", NESTED_BUDGET)])
def test_file_over_budget_fails(tmp_path: Path, file: str, budget: int):
    _write(tmp_path / "AGENTS.md", "# root\n")
    _write(tmp_path / file, "ü" * budget)
    assert problems(tmp_path) == []
    _write(tmp_path / file, "ü" * (budget + 1))
    [message] = problems(tmp_path)
    assert message.startswith(f"{file}: {budget + 1} of {budget} characters; ")


@pytest.mark.parametrize("folder", ["tests/fixtures/a", "templates", "skills/a", "node_modules/a"])
def test_agents_md_of_a_fixture_template_or_skill_is_not_counted(tmp_path: Path, folder: str):
    _write(tmp_path / "AGENTS.md", "# root\n")
    _write(tmp_path / folder / "AGENTS.md", "x" * (ROOT_BUDGET + 1))
    assert problems(tmp_path) == []


@pytest.mark.parametrize("folder", ["", "pkg/"])
def test_reference_folder_fails(tmp_path: Path, folder: str):
    _write(tmp_path / "AGENTS.md", "# root\n")
    _write(tmp_path / folder / REFS / "a.md", "a\n")
    [message] = problems(tmp_path)
    assert message.startswith(f"{folder}{REFS}: delete it; ")
