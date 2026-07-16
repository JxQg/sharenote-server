#!/usr/bin/env python3
import argparse
import os
import re
import subprocess
from pathlib import Path


CATEGORIES = [
    ("breaking", "破坏性变更"),
    ("features", "新功能"),
    ("fixes", "问题修复"),
    ("performance", "性能优化"),
    ("refactors", "重构"),
    ("docs", "文档"),
    ("tests", "测试"),
    ("build_ci", "构建与 CI"),
    ("chores", "维护"),
    ("styles", "样式"),
    ("others", "其他变更"),
]

COMMIT_TYPE_PATTERN = re.compile(
    r"^(?P<type>[a-zA-Z]+)(?:\([^)]+\))?(?P<breaking>!)?:"
)
GITHUB_MENTION_PATTERN = re.compile(r"@(?=[A-Za-z0-9])")


def run_git(*args: str, check: bool = True) -> str:
    result = subprocess.run(
        ["git", *args],
        check=False,
        encoding="utf-8",
        errors="replace",
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    if check and result.returncode != 0:
        raise RuntimeError(result.stderr.strip())
    return result.stdout.strip()


def resolve_previous_tag(tag_name: str) -> str:
    current_commit = run_git("rev-list", "-n", "1", tag_name)
    return run_git(
        "describe",
        "--tags",
        "--abbrev=0",
        f"{current_commit}^",
        check=False,
    )


def categorize_commit(subject: str, message: str) -> str:
    match = COMMIT_TYPE_PATTERN.match(subject)
    commit_type = match.group("type").lower() if match else ""
    is_breaking = bool(match and match.group("breaking")) or "BREAKING CHANGE:" in message

    if is_breaking:
        return "breaking"
    if commit_type in {"feat", "feature"}:
        return "features"
    if commit_type in {"fix", "bugfix", "hotfix"}:
        return "fixes"
    if commit_type == "perf":
        return "performance"
    if commit_type == "refactor":
        return "refactors"
    if commit_type in {"docs", "doc"}:
        return "docs"
    if commit_type in {"test", "tests"}:
        return "tests"
    if commit_type in {"build", "ci"}:
        return "build_ci"
    if commit_type in {"chore", "deps"}:
        return "chores"
    if commit_type == "style":
        return "styles"
    return "others"


def escape_github_mentions(text: str) -> str:
    return GITHUB_MENTION_PATTERN.sub("&#64;", text)


def collect_commits(rev_range: str, repo_url: str) -> dict[str, list[str]]:
    grouped = {key: [] for key, _ in CATEGORIES}
    commits = [
        line
        for line in run_git("log", "--no-merges", "--format=%H", rev_range, check=False).splitlines()
        if line.strip()
    ]

    for commit in commits:
        message = run_git("show", "-s", "--format=%B", commit, check=False)
        subject = next((line.strip() for line in message.splitlines() if line.strip()), commit[:7])
        category = categorize_commit(subject, message)
        grouped[category].append(
            f"- {escape_github_mentions(subject)} ([{commit[:7]}]({repo_url}/commit/{commit}))"
        )

    return grouped


def build_release_notes(tag_name: str, image_name: str) -> str:
    repo = os.environ["GITHUB_REPOSITORY"]
    server_url = os.environ.get("GITHUB_SERVER_URL", "https://github.com")
    repo_url = f"{server_url}/{repo}"
    previous_tag = resolve_previous_tag(tag_name)

    if previous_tag:
        rev_range = f"{previous_tag}..{tag_name}"
        range_label = f"`{previous_tag}` -> `{tag_name}`"
        compare_url = f"{repo_url}/compare/{previous_tag}...{tag_name}"
    else:
        rev_range = tag_name
        range_label = f"首次发布 `{tag_name}`"
        compare_url = ""

    grouped = collect_commits(rev_range, repo_url)
    has_commits = any(items for items in grouped.values())

    lines = [
        f"# {tag_name}",
        "",
        "## Docker 镜像",
        f"- `{image_name}:{tag_name}`",
        f"- `{image_name}:latest`",
        "",
        "## 更新范围",
        f"- {range_label}",
    ]

    if compare_url:
        lines.append(f"- [查看完整差异]({compare_url})")

    lines.extend(["", "## 更新内容"])

    if not has_commits:
        lines.append("- 本次 tag 未包含新的提交。")
    else:
        for key, heading in CATEGORIES:
            items = grouped[key]
            if items:
                lines.extend(["", f"### {heading}", *items])

    return "\n".join(lines).rstrip() + "\n"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate categorized GitHub release notes.")
    parser.add_argument("--tag", required=True, help="Release tag name, for example v1.2.3.")
    parser.add_argument("--image", required=True, help="Docker image name.")
    parser.add_argument("--output", required=True, help="Output markdown file path.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    notes = build_release_notes(args.tag, args.image)
    Path(args.output).write_text(notes, encoding="utf-8")


if __name__ == "__main__":
    main()
