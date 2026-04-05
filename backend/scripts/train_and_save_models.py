"""
Deprecated for coursework: use train_from_public_data.py instead.

That script trains on Pima, Cleveland, SAheart, and semi-synthetic anemia
and writes Models/training_report.json with hold-out metrics.

This file is kept only so old links still resolve; it delegates to the new trainer.
"""

from __future__ import annotations

if __name__ == "__main__":
    from pathlib import Path
    import runpy

    runpy.run_path(str(Path(__file__).resolve().parent / "train_from_public_data.py"), run_name="__main__")
