"""Tests for the SessionStart hooks of vi-voice, vi-code and vi-work: print the rules file intact, stay silent without it, and mark the version for tidemark."""

import json
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLUGINS = {"vi-voice": "style.md", "vi-code": "rules.md", "vi-work": "work.md"}


def run_session_hook(plugin_dir):
    hooks = json.loads((plugin_dir / "hooks/hooks.json").read_text())["hooks"]["SessionStart"]
    env = {**os.environ, "CLAUDE_PLUGIN_ROOT": str(plugin_dir)}
    return subprocess.run(hooks[0]["hooks"][0]["command"], shell=True, env=env, capture_output=True, text=True)


class SessionStartHookTest(unittest.TestCase):
    def test_prints_rules_verbatim_from_a_path_with_spaces(self):
        for name, rules in PLUGINS.items():
            with self.subTest(name), tempfile.TemporaryDirectory() as d:
                copy = Path(d) / "with space" / name
                shutil.copytree(ROOT / "plugins" / name, copy)
                out = run_session_hook(copy)
                self.assertEqual((out.returncode, out.stdout), (0, (copy / rules).read_text()))

    def test_missing_rules_prints_nothing(self):
        for name, rules in PLUGINS.items():
            with self.subTest(name), tempfile.TemporaryDirectory() as d:
                copy = Path(d) / name
                shutil.copytree(ROOT / "plugins" / name, copy)
                (copy / rules).unlink()
                out = run_session_hook(copy)
                self.assertEqual((out.returncode, out.stdout, out.stderr), (0, "", ""))


def run_mark_hook(plugin_dir):
    hooks = json.loads((plugin_dir / "hooks/hooks.json").read_text())["hooks"]["SessionStart"][0]["hooks"]
    command = next(h["command"] for h in hooks if "mark.sh" in h["command"])
    env = {**os.environ, "CLAUDE_PLUGIN_ROOT": str(plugin_dir)}
    return subprocess.run(command, shell=True, env=env, capture_output=True, text=True)


class MarkHookTest(unittest.TestCase):
    """The second SessionStart hook: the line the tidemark band reads, name, version and folder."""

    def test_names_the_plugin_its_version_and_folder(self):
        for name in PLUGINS:
            with self.subTest(name), tempfile.TemporaryDirectory() as d:
                copy = Path(d) / 'with "space" \\' / name
                shutil.copytree(ROOT / "plugins" / name, copy)
                version = json.loads((copy / ".claude-plugin/plugin.json").read_text())["version"]
                out = run_mark_hook(copy)
                ctx = json.loads(out.stdout)["hookSpecificOutput"]
                self.assertEqual(ctx["hookEventName"], "SessionStart")
                self.assertEqual(ctx["additionalContext"], f"tidemark:plugin {name} {version} {copy}")

    def test_missing_manifest_prints_nothing(self):
        with tempfile.TemporaryDirectory() as d:
            copy = Path(d) / "vi-voice"
            shutil.copytree(ROOT / "plugins/vi-voice", copy)
            (copy / ".claude-plugin/plugin.json").unlink()
            out = run_mark_hook(copy)
            self.assertEqual((out.returncode, out.stdout, out.stderr), (0, "", ""))

    def test_one_script_in_every_plugin(self):
        scripts = {(ROOT / "plugins" / name / "hooks/mark.sh").read_text() for name in PLUGINS}
        self.assertEqual(len(scripts), 1)


if __name__ == "__main__":
    unittest.main()
