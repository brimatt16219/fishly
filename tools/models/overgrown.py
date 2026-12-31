"""
What the builders of old and overgrown places share: loose faces by colour, limbs and bars, white marble,
and what grows over it: ivy with ragged ends, roses, and tall windows that have lost most of their panes.
"""

import math

import bmesh
from kit import Part, to_blender

# Marble, once white: `WARM` is where the sun still finds it, `SHADE` its grey veins.
PALE, STONE, WARM, SHADE, WET = "marble", "marbleShade", "marbleLight", "marbleVein", "marbleWet"


def dice(x, z, k=0):
    """A number from 0 to 1 that belongs to a spot, so that two parts agree where they meet."""
    n = math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453
    return n - math.floor(n)


def mesh_of(m, colours):
    """Faces gathered by their colour, each colour one piece of the model."""
    for colour, faces in colours.items():
        bm = bmesh.new()
        for corners in faces:
            verts = [bm.verts.new(to_blender(*p)) for p in corners]
            bm.faces.new(verts)
        # As they are given: `_add` would turn loose faces about, each as it likes, and the page draws no backs.
        part = Part(m, bm)
        m.parts.append(part)
        part.paint(colour)


class Faces:
    """Loose faces by colour, each turned to the side that it is seen from."""

    def __init__(self):
        self.all = {}

    def add(self, colour, corners, toward):
        (ax, ay, az), (bx, by, bz), (cx, cy, cz) = corners[0], corners[1], corners[-1]
        u, w = (bx - ax, by - ay, bz - az), (cx - ax, cy - ay, cz - az)
        n = (u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0])
        if sum(a * b for a, b in zip(n, toward)) < 0:
            corners = corners[::-1]
        faces = self.all.setdefault(colour, [])
        faces += [tuple(corners[:3]), (corners[0], corners[2], corners[3])] if len(corners) == 4 else [tuple(corners)]

    def put(self, m, use=None):
        first = len(m.parts)
        mesh_of(m, self.all)
        if use:
            for part in m.parts[first:]:
                part.use(use)


GREENS, SUNNY = ("hallLeaf", "pine", "leaves"), ("leavesLight", "leaves", "hallLeafLight")
ROSES = ("porcelain", "blossomLight", "roseDeep", "blossom", "blossomLight", "roseDeep", "porcelain")


def flower(faces, x, y, z, size, colour, toward=(0, 1, 0)):
    """A bloom of four petals that points `toward` where it is seen from."""
    long = math.sqrt(sum(c * c for c in toward)) or 1
    n = [c / long for c in toward]
    u = (1, 0, 0) if abs(n[0]) < 0.7 else (0, 0, 1)
    d = sum(a * b for a, b in zip(u, n))
    u = [a - b * d for a, b in zip(u, n)]
    w = (n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0])
    tip = (x + n[0] * size, y + n[1] * size, z + n[2] * size)
    rim_ = [tuple(p + (a * math.cos(k * math.pi / 2) + b * math.sin(k * math.pi / 2)) * size for p, a, b in zip((x, y, z), u, w)) for k in range(4)]
    for k in range(4):
        q, r = rim_[k], rim_[(k + 1) % 4]
        faces.add(colour, [q, r, tip], tuple((a + b) / 2 - c + e * 0.4 * size for a, b, c, e in zip(q, r, (x, y, z), n)))


def ivy(m, x, y, z, turn, wide, drop, seed=0, roses=0, out=0.06):
    """Ivy that hangs down a wall from (x, y, z), which looks towards `turn`: strands of every length, two deep, with roses in it."""
    a = math.radians(turn)
    n, u = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
    faces = Faces()
    spot = lambda s, down, far: (x + u[0] * s + n[0] * far, y - down, z + u[1] * s + n[1] * far)
    look = (n[0], 0.25, n[1])
    count = max(2, round(wide / 0.46))
    for layer, share in enumerate((1.0, 0.62)):
        far = out + layer * 0.09
        for i in range(count):
            t = (i + 0.5) / count * 2 - 1
            long = drop * share * (1 - 0.5 * t * t) * (0.4 + 0.6 * dice(i + seed, layer, 3))
            s0, s1 = (t - 1 / count) * wide / 2 - 0.05, (t + 1 / count) * wide / 2 + 0.05
            knee, lean = long * (0.45 + 0.3 * dice(i, seed, layer)), (dice(seed, i, layer + 5) - 0.5) * 0.4
            colour = (GREENS, SUNNY)[layer][int(dice(i, seed, layer + 9) * 3)]
            faces.add(colour, [spot(s0, -0.06, far - 0.03), spot(s1, -0.06, far - 0.03), spot(s1 + lean * 0.4 - 0.05, knee, far + 0.05), spot(s0 + lean * 0.4 + 0.05, knee, far + 0.05)], look)
            faces.add(colour, [spot(s0 + lean * 0.4 - 0.06, knee - 0.1, far + 0.05), spot(s1 + lean * 0.4 + 0.06, knee - 0.1, far + 0.05), spot((s0 + s1) / 2 + lean, long, far)], look)
            if layer:
                # A leaf that stands out from the rest, on either side.
                side, down = (-1) ** i, long * dice(i, seed, 13)
                faces.add("hallLeafLight", [spot(s0, down, far + 0.09), spot(s0 + side * 0.26, down + 0.06, far + 0.14), spot(s0 + side * 0.06, down + 0.24, far + 0.09)], look)
    for i in range(roses):
        s, down = (dice(i, seed, 21) - 0.5) * wide * 0.9, drop * 0.6 * dice(i, seed, 22)
        fx, fy, fz = spot(s, down, out + 0.16)
        flower(faces, fx, fy, fz, 0.15 + 0.06 * dice(i, seed, 23), ROSES[(i + seed) % 7], (n[0], 0.5, n[1]))
    faces.put(m)


def panes(m, at, wide, low, high, seed, columns=4, share=0.34):
    """
    What is left of a tall window: thin gilded bars, more of them bent out than not, and here and there a small
    pane that still has its glass. `at(s, y)` is a spot of it, `s` metres to the side.
    """
    lead, glass = Faces(), Faces()
    rows = max(3, round((high - low) / 1.15))
    near = at(0, low)
    ahead = at(1, low)
    n = (-(ahead[2] - near[2]), 0, ahead[0] - near[0])
    back = tuple(-c for c in n)
    both = lambda faces, colour, corners: (faces.add(colour, corners, n), faces.add(colour, corners, back))
    for i in range(1, columns):
        s = (i / columns - 0.5) * wide
        top = high - (0 if i == columns // 2 else (high - low) * 0.5 * dice(seed, i, 41))
        both(lead, "crownGoldDark", [at(s - 0.05, low), at(s + 0.05, low), at(s + 0.05, top), at(s - 0.05, top)])
    for k in range(1, rows):
        y = low + (high - low) * k / rows
        s0, s1 = -0.5, 0.5
        if dice(seed, k, 42) < 0.4:
            s0, s1 = (0.0, 0.5) if k % 2 else (-0.5, 0.0)
        both(lead, "crownGoldDark", [at(s0 * wide, y - 0.045), at(s1 * wide, y - 0.045), at(s1 * wide, y + 0.045), at(s0 * wide, y + 0.045)])
    for i in range(columns):
        for k in range(rows):
            # The lower ones went first.
            if dice(seed, i * 7 + k, 43) > share * (0.6 + 0.8 * k / rows):
                continue
            s0, s1 = (i / columns - 0.5) * wide + 0.07, ((i + 1) / columns - 0.5) * wide - 0.07
            y0, y1 = low + (high - low) * k / rows + 0.07, low + (high - low) * (k + 1) / rows - 0.07
            corners = [at(s0, y0), at(s1, y0), at(s1, y1), at(s0, y1)]
            # One in three has lost a corner.
            if dice(seed, i + k * 5, 44) < 0.33:
                corners = corners[:3]
            both(glass, ("paneRose", "paneAmber", "paneTeal", "paneViolet")[int(dice(i, k + seed, 45) * 4)], corners)
    lead.put(m)
    glass.put(m, "window")


#: Coloured light as it lies on pale stone.
CAST = ("blossomLight", "crownGoldPale", "hallLeafLight", "snowLilac")


def coloured(m, spot, seed, count=6):
    """Small fields of coloured light on a floor, where the panes let it through: `spot(s, far)` is one of its spots."""
    faces = Faces()
    for k in range(count):
        s, far = (dice(seed, k, 51) - 0.5) * 3.4, 6 * dice(seed, k, 52)
        w, d = 0.36, 0.62
        faces.add(CAST[int(dice(seed, k, 53) * 4)], [spot(s - w, far), spot(s + w, far), spot(s + w + 0.2, far + d * 2), spot(s - w + 0.2, far + d * 2)], (0, 1, 0))
    faces.put(m)


def beam(m, p, q, a, thick, colour):
    """A square bar from one spot to another. With `a` it stands across the way out at that angle."""
    faces = Faces()
    d = [q[j] - p[j] for j in range(3)]
    long = math.sqrt(sum(c * c for c in d)) or 1
    d = [c / long for c in d]
    side = (math.cos(a), 0, -math.sin(a)) if a is not None else (d[1] * 0 - d[2], 0, d[0])
    if a is None:
        n = math.hypot(side[0], side[2]) or 1
        side = (0, 1, 0)
    up = (side[1] * d[2] - side[2] * d[1], side[2] * d[0] - side[0] * d[2], side[0] * d[1] - side[1] * d[0])
    h = thick / 2
    corner = lambda o, s, u: tuple(o[j] - d[j] * 0.05 * (1 if o is p else -1) + side[j] * h * s + up[j] * h * u for j in range(3))
    for (s0, u0), (s1, u1), toward in (((-1, 1), (1, 1), up), ((-1, -1), (1, -1), [-c for c in up]), ((1, -1), (1, 1), side), ((-1, -1), (-1, 1), [-c for c in side])):
        faces.add(colour, [corner(p, s0, u0), corner(p, s1, u1), corner(q, s1, u1), corner(q, s0, u0)], toward)
    faces.put(m)


def limb(m, path, sides, colour="dawnTrunkTop"):
    """A trunk or a bough along a line of spots, each with how thick it is there."""
    faces = Faces()
    rings = []
    for k, (x, y, z, r) in enumerate(path):
        rings.append([(x + r * math.cos(i / sides * math.tau) * (1 + 0.16 * (dice(i, k, 5) - 0.5)), y, z + r * math.sin(i / sides * math.tau) * (1 + 0.16 * (dice(i, k, 6) - 0.5))) for i in range(sides)])
    for k in range(len(rings) - 1):
        for i in range(sides):
            j = (i + 1) % sides
            a = (i + 0.5) / sides * math.tau
            faces.add(colour if i % 3 else "dawnTrunk", [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]], (math.cos(a), 0.05, math.sin(a)))
    x, y, z, _ = path[-1]
    for i in range(sides):
        faces.add(colour, [rings[-1][i], rings[-1][(i + 1) % sides], (x, y + 0.1, z)], (0, 1, 0))
    faces.put(m)
