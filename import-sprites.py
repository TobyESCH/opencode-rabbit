"""Convert the purchased/downloaded demo ZIP into indexed terminal sprites.

Usage: python3 import-sprites.py '/path/to/Bunny(demo).zip' ['/path/to/sleep.gif']
Requires Pillow. Original assets remain inside the user's download.
"""

import json
from pathlib import Path
import sys
import zipfile

from PIL import Image

ROOT = Path(__file__).resolve().parent
palette = [None]
animations = {}
# Timings from the artist's corresponding preview GIFs.
timings = {"idle": [250, 100, 250, 100], "run": [100] * 7}

with zipfile.ZipFile(sys.argv[1]) as archive:
    for name in ("idle", "run"):
        member = f"Bunny(demo)/Separate animations/{name.title()}.png"
        with archive.open(member) as source:
            sheet = Image.open(source).convert("RGBA")
        assert sheet.height == 27 and sheet.width % 27 == 0
        frames = []
        for offset in range(0, sheet.width, 27):
            rows = []
            for y in range(27):
                row = ""
                for x in range(offset, offset + 27):
                    r, g, b, a = sheet.getpixel((x, y))
                    assert a in (0, 255), "Expected pixel art with binary transparency"
                    color = f"#{r:02x}{g:02x}{b:02x}" if a else None
                    if color not in palette:
                        palette.append(color)
                    assert len(palette) <= 16
                    row += format(palette.index(color), "x")
                rows.append(row)
            frames.append(rows)
        assert len(frames) == len(timings[name])
        animations[name] = {"durations": timings[name], "frames": frames}

if len(sys.argv) > 2:
    frames = []
    durations = []
    with Image.open(sys.argv[2]) as gif:
        for index in range(gif.n_frames):
            gif.seek(index)
            original = gif.convert("RGBA")
            frame = original.resize((27, 27), Image.Resampling.NEAREST)
            # The preview GIF is an integer-scaled sprite, not a resampled image.
            assert frame.resize(original.size, Image.Resampling.NEAREST).tobytes() == original.tobytes()
            rows = []
            for y in range(27):
                row = ""
                for x in range(27):
                    r, g, b, a = frame.getpixel((x, y))
                    assert a in (0, 255)
                    color = f"#{r:02x}{g:02x}{b:02x}" if a else None
                    if color not in palette:
                        palette.append(color)
                    assert len(palette) <= 16
                    row += format(palette.index(color), "x")
                rows.append(row)
            frames.append(rows)
            durations.append(gif.info.get("duration", 100))
    animations["sleep"] = {"durations": durations, "frames": frames}

data = {"width": 27, "height": 27, "palette": palette, "animations": animations}
(ROOT / "sprites.json").write_text(json.dumps(data, indent=2) + "\n")
print(f"Converted {', '.join(animations)} with {len(palette) - 1} opaque colors.")
