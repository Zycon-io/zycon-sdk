"""The typed areas are generated from spec/panel-ops.json: a hand edit of
a generated file, or a table change not regenerated, is caught here."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def test_generated_areas_match_the_table():
    r = subprocess.run([sys.executable, str(ROOT / "tools" / "gen_panel.py"), "--check"],
                       capture_output=True, text=True)
    assert r.returncode == 0, r.stdout
