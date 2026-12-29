"""
What the outlines of a big island are made with (task 5.133). Plain Python, no Blender:
a script of its own for each island (`shape_<id>.py`) draws the coast, the lawns and the
ways once for the whole island, and this cuts them along the boxes of its parts and writes
packages/content/src/places/<id>.json, which the game and the island's ground models read.

    python tools/models/shape_hollowkeel.py
"""

import json
import math
import os
import random

_PLACES = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "..", "..", "packages", "content", "src", "places"
)


def rough(corners, seed, every=5.0, by=0.7, keep=()):
    """A coast that is not ruled: corners between the corners, each nudged. Those near a spot of `keep` stay."""
    dice = random.Random(seed)
    out = []
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        long = math.hypot(bx - ax, bz - az)
        count = max(1, round(long / every))
        for i in range(count):
            x, z = ax + (bx - ax) * i / count, az + (bz - az) * i / count
            if i and not any(math.hypot(x - kx, z - kz) < r for kx, kz, r in keep):
                push = dice.uniform(-by, by)
                x, z = x - (bz - az) / long * push, z + (bx - ax) / long * push
            out.append((x, z))
    return out


def _half(corners, inside, cross):
    out = []
    for p, q in zip(corners, corners[1:] + corners[:1]):
        if inside(p):
            out.append(p)
        if inside(p) != inside(q):
            out.append(cross(p, q))
    return out


def cut(corners, box):
    """What of an outline lies in a box. An outline should cross each side of a box twice at most."""
    min_x, min_z, max_x, max_z = box
    at_x = lambda x: lambda p, q: (x, p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]))
    at_z = lambda z: lambda p, q: (p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1]), z)
    for inside, cross in (
        (lambda p: p[0] >= min_x, at_x(min_x)),
        (lambda p: p[0] <= max_x, at_x(max_x)),
        (lambda p: p[1] >= min_z, at_z(min_z)),
        (lambda p: p[1] <= max_z, at_z(max_z)),
    ):
        corners = _half(corners, inside, cross)
        if not corners:
            return []
    neat = [p for i, p in enumerate(corners) if math.dist(p, corners[i - 1]) > 0.02]
    return neat if len(neat) > 2 else []


def rounded(value):
    if isinstance(value, float):
        return round(value, 2)
    if isinstance(value, dict):
        return {key: rounded(one) for key, one in value.items()}
    return [rounded(one) for one in value] if isinstance(value, (list, tuple)) else value


def write(name, boxes, layers, **more):
    """`layers`: outlines by name for each kind of ground, such as sand and lawn. Each part gets its own pieces."""
    parts = {
        part: {
            kind: {key: piece for key, corners in outlines.items() if (piece := cut(corners, box))}
            for kind, outlines in layers.items()
        }
        for part, box in boxes.items()
    }
    with open(os.path.join(_PLACES, name + ".json"), "w", encoding="utf-8", newline="\n") as file:
        json.dump(rounded({"boxes": boxes, "parts": parts, **more}), file, separators=(",", ":"))
        file.write("\n")
