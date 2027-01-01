"""python3 -I sheet.py OUT HEIGHT IMG... : contact sheet for reviewing many shots at once."""
import sys
from PIL import Image
out, h = sys.argv[1], int(sys.argv[2])
ims = [Image.open(p).convert("RGB") for p in sys.argv[3:]]
ims = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in ims]
rows, row, w = [], [], 0
for i in ims:
    if row and w + i.width > 2000:
        rows.append(row); row, w = [], 0
    row.append(i); w += i.width + 12
rows.append(row)
W = max(sum(i.width + 12 for i in r) for r in rows)
s = Image.new("RGB", (W, (h + 12) * len(rows)), (120, 0, 120))
y = 0
for r in rows:
    x = 0
    for i in r:
        s.paste(i, (x, y)); x += i.width + 12
    y += h + 12
s.save(out)
