import re
import unittest
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
MARKDOWN_LINK = re.compile(r"\]\(([^\s)]+)\)")


class FinalDocumentationTests(unittest.TestCase):
    def test_readme_local_links_use_existing_paths(self):
        for readme in (ROOT / "README.md", ROOT / "docs/README.md"):
            for target in MARKDOWN_LINK.findall(readme.read_text(encoding="utf-8")):
                url = urlsplit(target)
                if url.scheme or url.netloc or not url.path:
                    continue
                path = (readme.parent / unquote(url.path)).resolve()
                with self.subTest(readme=readme.relative_to(ROOT), target=target):
                    self.assertTrue(path.exists(), f"Missing link target: {target}")
                    self.assertIn(
                        path.name,
                        {entry.name for entry in path.parent.iterdir()},
                        f"Link must match the filename's capitalization: {target}",
                    )

    def test_required_files_table_links_to_two_decision_records(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        heading = "## Required files for final\n"
        self.assertIn(heading, readme)
        section = readme.split(heading, 1)[1].split("\n## ", 1)[0]
        decisions = {
            link for link in MARKDOWN_LINK.findall(section)
            if link.startswith("docs/architecture/adr/") and link.endswith(".md")
        }
        self.assertGreaterEqual(len(decisions), 2)
