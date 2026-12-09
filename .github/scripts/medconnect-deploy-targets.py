"""Select MedConnect production targets for a push to main."""

import re
import subprocess
import sys


DEPLOY_SUBJECT = re.compile(
    r"^(?:(?:feat(?:ure)?|fix|chores?|security(?: update)?)(?:\([^()]+\))?!?:"
    r"|Potential fix for (?:code scanning alert|pull request finding 'CodeQL\b))",
    re.IGNORECASE,
)
TARGET_PATHS = {
    "backend": ["backend/", "deploy.sh", "docker-compose.yml"],
    "frontend": ["next/"],
}
DOC_PATHS = [
    ":(exclude,icase,glob)**/*.md",
    ":(exclude,icase,glob)**/*.mdx",
    ":(exclude)backend/docs/",
    ":(exclude)next/docs/",
]


def git(*args):
    return subprocess.check_output(["git", *args], text=True)


def deploy_targets(before, after):
    initial_push = not before.strip("0")
    revision_range = after if initial_push else f"{before}..{after}"
    diff_base = git("hash-object", "-t", "tree", "/dev/null").strip() if initial_push else before
    for target, paths in TARGET_PATHS.items():
        pathspec = ["--", *paths, *DOC_PATHS]
        changed = git("diff", "--name-only", "-z", diff_base, after, *pathspec)
        subjects = git("log", "--full-history", "--format=%s", revision_range, *pathspec)
        yield target, bool(changed) and any(DEPLOY_SUBJECT.match(subject) for subject in subjects.splitlines())


if __name__ == "__main__":
    for target, deploy in deploy_targets(*sys.argv[1:]):
        print(f"{target}={str(deploy).lower()}")
