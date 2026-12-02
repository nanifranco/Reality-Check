# Demo asset scripts

These Python scripts produced the before/after images in `src/assets/demo/`. They are kept for
transparency and reproducibility; the app does not need them to run.

Requirements: `pip install opencv-python-headless numpy pillow`

1. Download the source files listed in `../../CREDITS.md` into `/tmp/src/` (the scripts use those paths).
   For the crowd scene, first extract a median background and frames from `vtest.avi` (see the top of `crowd.py`).
2. Run `python crowd.py`, `python edits.py` and `python aiart.py`. Output goes to `/tmp/work/`.
3. Copy the results into `src/assets/demo/`.
