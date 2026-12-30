"""
The outlines of Burnishaw, the machine harbour (task 5.138). See `big_shape.py`.

Three quays round a basin that opens to the south, a terrace ten metres up along the north and
the west, and the three old places out in the sea, each at the end of an iron gangway. A railway
goes round all of it on thin iron legs, level with the terrace, outside the edge of the quays, so
that nobody is ever in its way. The camera looks from the south-east at first, so what is tall
stands along the north and the west.
"""

import math

from big_shape import write

BOXES = {
    "south": (-46, 48, 40, 104),
    "west": (-68, -12, -20, 48),
    "patience": (-44, -56, 40, -12),
    "basin": (-20, -12, 34, 48),
    "east": (34, -12, 73, 104),
    "yard": (40, -112, 73, -12),
    "gallery": (-20, -112, 40, -56),
    "court": (-112, -112, -20, -12),
    "half": (-114, -12, -68, 104),
    "line": (73, -112, 114, -12),
    "pint": (73, -12, 114, 104),
}
LEVELS = {"quay": 1.1, "up": 10.6}

HALF, LINE, PINT = (-88, 38), (86, -54), (88, 30)

# The ground, in pieces that lie flush: the edge that one walks along is `COAST`.
QUAYS = {
    "north": [(-44, -56), (60, -56), (60, -20), (-44, -20)],
    "yard": [(44, -80), (56, -80), (60, -76), (60, -56), (44, -56)],
    "corner": [(-44, -20), (-28, -20), (-28, -12), (-44, -12)],
    "stair": [(-80, -12), (-28, -12), (-28, 8), (-80, 8)],
    "long": [(-56, 8), (-28, 8), (-28, 50), (-56, 50)],
    "mole": [(-56, 50), (-4, 50), (-4, 66), (-50, 66), (-56, 60)],
    "row": [(36, -20), (60, -20), (60, 50), (36, 50)],
    "foot": [(12, 50), (60, 50), (60, 60), (54, 66), (12, 66)],
}
COAST = [
    (44, -80), (56, -80), (60, -76), (60, 60), (54, 66), (12, 66), (12, 50), (36, 50), (36, -20),
    (-28, -20), (-28, 50), (-4, 50), (-4, 66), (-50, 66), (-56, 60), (-56, 8), (-80, 8), (-80, -12),
]
# The terrace, with a slot in its front for the great lift.
UP = [(-80, -12), (-44, -12), (-44, -56), (-27.6, -56), (-27.6, -59), (-24.4, -59), (-24.4, -56), (44, -56), (44, -84), (34, -94), (-62, -94), (-80, -78)]

# The two stairs up to it: the middle of the head, which way they go down, and how far.
STAIRS = {
    "west": {"x": -72, "z": -12, "half": 3.5, "long": 15},
    # Along the wall, from a landing at its head.
    "yard": {"x": 45.9, "z": -76.4, "half": 1.9, "long": 14.6, "landing": 3.6},
}
GANGWAYS = [(-62, 36, 13.6), (66.2, -37, 13.2), (67, 33, 14.6)]
BRIDGE = {"x": 4, "z": 58, "long": 16, "half": 2.6}
CRANE = (2, -34)
# Where the ship lies in the water, where she stands on the quay, and how each lies.
BERTH, CRADLE, REACH = (-16.4, -15.6), (28, -34), 26
SPOTS = {"half": HALF, "line": LINE, "pint": PINT, "crane": CRANE, "clock": (-70, -68), "fountain": (-62, -42), "engine": (12, -78)}


def rounded_ring(corners, radius, every=1.5):
    """A closed way with its corners rounded, a spot about every metre and a half."""
    out = []
    count = len(corners)
    for i in range(count):
        (ax, az), (bx, bz), (cx, cz) = corners[i - 1], corners[i], corners[(i + 1) % count]
        la, lc = math.dist((ax, az), (bx, bz)), math.dist((cx, cz), (bx, bz))
        ux, uz, vx, vz = (ax - bx) / la, (az - bz) / la, (cx - bx) / lc, (cz - bz) / lc
        half = math.acos(max(-1, min(1, ux * vx + uz * vz))) / 2
        cut = radius / math.tan(half)
        p, q = (bx + ux * cut, bz + uz * cut), (bx + vx * cut, bz + vz * cut)
        steps = max(2, round((math.pi - 2 * half) * radius / every))
        # Round the corner, as a curve that touches both sides of it.
        mx, mz = (ux + vx), (uz + vz)
        ml = math.hypot(mx, mz)
        ox, oz = bx + mx / ml * radius / math.sin(half), bz + mz / ml * radius / math.sin(half)
        a0, a1 = math.atan2(p[1] - oz, p[0] - ox), math.atan2(q[1] - oz, q[0] - ox)
        turn = (a1 - a0 + math.pi) % math.tau - math.pi
        out += [(ox + radius * math.cos(a0 + turn * k / steps), oz + radius * math.sin(a0 + turn * k / steps)) for k in range(steps + 1)]
    ring = []
    for a, b in zip(out, out[1:] + out[:1]):
        long = math.dist(a, b)
        n = max(1, round(long / every))
        ring += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(n)]
    return ring


RAILS = rounded_ring([(-41.2, -54), (66.4, -54), (66.4, 72.4), (-62.4, 72.4), (-62.4, 3), (-41.2, -11)], 12)
# A stop: the middle of it on the rails, and the way from there to its platform and its lift.
STOPS = {
    "south": (-40, 72.4, 0, -1),
    "half": (-62.4, 24, 1, 0),
    "up": (14, -54, 0, -1),
    "line": (66.4, -28, -1, 0),
    "pint": (66.4, 16, -1, 0),
}


def legs(clear):
    """Where the legs of the railway stand: about every twelve metres, and none where something else has to be."""
    out, far = [], 0.0
    for i, (x, z) in enumerate(RAILS):
        bx, bz = RAILS[(i + 1) % len(RAILS)]
        far -= math.dist((x, z), (bx, bz))
        if far > 0 or any(abs(x - cx) < w and abs(z - cz) < d for cx, cz, w, d in clear):
            continue
        out.append((x, z, math.degrees(math.atan2(bx - x, bz - z))))
        far = 11.5
    return out


LEGS = legs([(4, 72, 8, 4), (-30, 72, 5, 4), (-62, 36, 3, 3.4), (66, -37, 3, 3.2), (67, 33, 3, 3.2), (-26, -54, 4, 3), (-62, 3, 4, 3)])

WAYS = {
    "landing": [(-30, 74), (-30, 60), (-34, 50), (-38, 34), (-38, 10), (-38, -4), (-34, -16), (-32, -30), (-26, -46)],
    "half": [(-38, 36), (-56, 36), (-72, 36), (-84, 42)],
    "stair": [(-38, 2), (-60, 3), (-72, 3), (-72, -14), (-66, -26)],
    "patience": [(-34, -48), (-20, -48), (14, -48), (40, -48), (51, -40), (56, -37), (74, -37), (86, -37)],
    "row": [(56, -37), (41, -28), (40, -10), (40, 20), (40, 48), (30, 58), (14, 58), (4, 58), (-6, 58), (-30, 58)],
    "pint": [(40, 33), (60, 33), (74, 33), (86, 32)],
    "yard": [(51, -48), (52, -58), (46, -62), (46, -78), (36, -77), (30, -66), (14, -62), (-20, -63), (-38, -64), (-50, -58), (-52, -40), (-60, -26), (-66, -18)],
    "clock": [(-50, -58), (-60, -60), (-62, -52)],
}

if __name__ == "__main__":
    write(
        "burnishaw",
        BOXES,
        {"quay": QUAYS, "up": {"up": UP}},
        levels=LEVELS,
        quays=QUAYS,
        coast=COAST,
        terrace=UP,
        spots=SPOTS,
        stairs=STAIRS,
        gangways=GANGWAYS,
        bridge=BRIDGE,
        crane={"at": CRANE, "berth": BERTH, "cradle": CRADLE, "reach": REACH},
        rails=RAILS,
        legs=LEGS,
        stops=STOPS,
        ways=WAYS,
    )
