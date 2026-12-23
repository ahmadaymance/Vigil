import json
from pathlib import Path

atlas = json.loads(Path("node_modules/world-atlas/land-110m.json").read_text(encoding="utf-8"))
scale, shift = (atlas["transform"][k] for k in ("scale", "translate"))
arcs = []
for arc in atlas["arcs"]:
    x = y = 0
    coords = []
    for dx, dy in arc:
        x += dx
        y += dy
        coords.append((x * scale[0] + shift[0], y * scale[1] + shift[1]))
    arcs.append(coords)

def ring(indices):
    points = []
    for index in indices:
        arc = arcs[index] if index >= 0 else arcs[~index][::-1]
        points.extend(arc if not points else arc[1:])
    return points

def contains(x, y, points):
    inside = False
    for (xa, ya), (xb, yb) in zip(points, points[1:] + points[:1]):
        if (ya > y) != (yb > y) and x < (xb - xa) * (y - ya) / (yb - ya) + xa:
            inside = not inside
    return inside

polys = []
for geometry in atlas["objects"]["land"]["geometries"]:
    for polygon in geometry["arcs"] if geometry["type"] == "MultiPolygon" else [geometry["arcs"]]:
        rings = [ring(indices) for indices in polygon]
        xs, ys = zip(*rings[0])
        polys.append((min(xs), max(xs), min(ys), max(ys), rings))

dots = []
for px in range(2, 540, 4):
    for py in range(2, 232, 4):
        x, y = px / 540 * 360 - 180, 83 - py / 237 * 143
        if any(left <= x <= right and bottom <= y <= top and contains(x, y, rings[0]) and not any(contains(x,y,hole) for hole in rings[1:]) for left,right,bottom,top,rings in polys):
            dots.append(f"M{px} {py}h.01")

Path("public").mkdir(exist_ok=True)
Path("public/land-dots.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 237"><path fill="none" stroke="#517e96" stroke-width="1.6" stroke-linecap="round" d="' + ' '.join(dots) + '"/></svg>\n', encoding="utf-8")
